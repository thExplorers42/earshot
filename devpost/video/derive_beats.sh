#!/usr/bin/env bash
# Re-derive beat anchors for build_film.sh from fresh takes (same scripted timing, same filenames).
#
#   bash derive_beats.sh take-guide.mov take-captions.mov > beats.env      (report goes to stderr)
#
# Light enough for the Mac (audio extract, 1 low-res scene pass per take, one STT call per take):
#   - crop: the 1-px black border around the Preview viewport, read from one frame
#   - G_P: first burst of scene changes after the title = the café sliding away after the pinch
#   - voice lines: Azure Foundry gpt-4o-transcribe-diarize segments, matched by phrase (onset = segment start - 0.35 s)
#   - C_RECAP: scene-change burst 0.5-6 s after Leo's line 3, else line 3 + 3.0 s (fallback, check by eye)
#   - freeze check: warns if the Preview picture stops changing for > 3 s (Lens Studio stopped rendering)
# Anchors marked "fallback" or "MISSING" in the report must be checked by eye (ffmpeg -ss T -frames:v 1).
set -euo pipefail
TG=${1:?take-guide.mov}; TC=${2:?take-captions.mov}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
source ~/.config/azure-burst/foundry.env   # provides AZURE_FOUNDRY_RESOURCE / AZURE_FOUNDRY_KEY (never printed)

for k in g c; do
  src=$TG; [ $k = c ] && src=$TC
  nice -n 15 ffmpeg -nostdin -v error -threads 2 -i "$src" -vn -ac 1 -ar 16000 -b:a 48k -y "$T/$k.mp3"
  curl -s "https://${AZURE_FOUNDRY_RESOURCE}.openai.azure.com/openai/deployments/gpt-4o-transcribe-diarize/audio/transcriptions?api-version=2025-04-01-preview" \
    -H "api-key: $AZURE_FOUNDRY_KEY" -F file=@"$T/$k.mp3" --form-string response_format=diarized_json \
    --form-string chunking_strategy=auto -o "$T/$k.json"
  # scene changes and frozen spans on a small copy of the right-hand Preview area
  nice -n 15 ffmpeg -nostdin -threads 2 -i "$src" -an \
    -vf "crop=iw*0.38:ih*0.80:iw*0.615:ih*0.14,fps=20,scale=160:-2,select='gt(scene,0.02)',showinfo" -f null - 2>&1 \
    | grep -oE "pts_time:[0-9.]+" | cut -d: -f2 > "$T/$k.scenes" || true
  nice -n 15 ffmpeg -nostdin -threads 2 -i "$src" -an \
    -vf "crop=iw*0.38:ih*0.80:iw*0.615:ih*0.14,fps=10,scale=160:-2,freezedetect=n=0.002:d=3" -f null - 2>&1 \
    | grep -oE "freeze_(start|end): [0-9.]+" > "$T/$k.freeze" || true
  nice -n 15 ffmpeg -nostdin -v error -ss 3 -i "$src" -frames:v 1 -pix_fmt gray -f rawvideo -y "$T/$k.gray"
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$src" > "$T/$k.size"
done

python3 -I - "$T" <<'PY'
import json, re, sys
T = sys.argv[1]; err = lambda *a: print(*a, file=sys.stderr)

def crop(k):
    # the Preview viewport has a 1-px black border; find full black lines (dark scene pixels are not lines)
    W, H = map(int, open(f"{T}/{k}.size").read().strip().split(","))
    d = open(f"{T}/{k}.gray", "rb").read(); px = lambda x, y: d[y * W + x]
    rows = [int(H * f) for f in (0.3, 0.45, 0.6, 0.75)]
    cols = [x for x in range(W // 3, W) if all(px(x, y) <= 2 for y in rows)]
    best = max(((b - a, a, b) for a, b in zip(cols, cols[1:])), default=None)
    if not best or best[0] < W * 0.2: return None
    _, x0, x1 = best
    xs = list(range(x0 + 4, x1 - 3, 6))   # dense: a border line is black across the whole width
    lines = [y for y in range(H) if all(px(x, y) <= 2 for x in xs)]
    runs = []   # thin (<= 3 px) black runs are borders; thick ones are dark scene bands
    for y in lines:
        if runs and y == runs[-1][1] + 1: runs[-1][1] = y
        else: runs.append([y, y])
    runs = [r for r in runs if r[1] - r[0] <= 2]
    gy = max(((b[0] - a[1], a[1], b[0]) for a, b in zip(runs, runs[1:])), default=None)
    if not gy or gy[0] < H * 0.3: return None
    _, ya, yb = gy
    w, h = (x1 - x0 - 1) & ~1, (yb - ya - 1) & ~1
    return f"{w}:{h}:{x0+1}:{ya+1}"

def segs(k):
    j = json.load(open(f"{T}/{k}.json"))
    return [(s["start"], s["end"], s["text"]) for s in j.get("segments", [])]

def find(ss, pat, after=0.0):
    for a, b, t in ss:
        if a >= after - 0.5 and re.search(pat, t, re.I): return a
    return None

def burst(k, lo, hi, need=3, win=1.5):
    ts = [float(x) for x in open(f"{T}/{k}.scenes").read().split()]
    for t in ts:
        if lo <= t <= hi and sum(1 for u in ts if t <= u <= t + win) >= need: return t
    return None

out, notes = {}, []
def put(k, v, how):
    if v is None: notes.append(f"{k}: MISSING ({how})"); out[k] = "MISSING"
    else: out[k] = f"{v:.2f}"; notes.append(f"{k}={v:.2f}  {how}")

for k, name in (("g", "CROP_G"), ("c", "CROP_C")):
    c = crop(k); out[name] = c or "780:1256:1258:212"
    notes.append(f"{name}={out[name]}  {'border detect' if c else 'fallback (default)'}")

G = segs("g"); C = segs("c")
gp = burst("g", 3.0, 60.0)
put("G_P", gp, "scene-change burst (café slides away)")
ch = find(G, r"chair", (gp or 0) + 8)
put("G_CHAIR", ch - 0.35 if ch else None, "STT 'chair'")
ar = find(G, r"at your seat|you'?re at", (ch or 0) + 1)
if ar is None:
    m = find(G, r"across the table", (ch or 0) + 1); ar = m - 2.4 if m else None
    put("G_ARR", ar, "fallback: 'Maya is across the table' - 2.4 s")
else:
    put("G_ARR", ar - 0.35, "STT 'you're at your seat'")
l1 = find(C, r"\bsorry\b|\blate\b|seat free")
hi_ = find(C, r"^\W*hi\b", (l1 or 0) - 1.5) if l1 else None
if hi_ is not None and l1 is not None and hi_ <= l1: l1 = hi_
put("C_L1", l1 - 0.35 if l1 else None, "STT Leo line 1")
l2 = find(C, r"yours|window", (l1 or 0) + 2); put("C_L2", l2 - 0.35 if l2 else None, "STT Maya line 2")
l3 = find(C, r"perfect|ordered", (l2 or 0) + 2); put("C_L3", l3 - 0.35 if l3 else None, "STT Leo line 3")
rc = burst("c", (l3 or 0) + 0.5, (l3 or 0) + 6) if l3 else None
if rc is None and l3: put("C_RECAP", l3 + 3.0, "fallback: line 3 + 3.0 s (CHECK BY EYE)")
else: put("C_RECAP", rc, "scene-change burst (recap panel)")
l4 = find(C, r"soup|not yet|sold out", (l3 or l2 or 0) + 2); put("C_L4", l4 - 0.35 if l4 else None, "STT Maya line 4")
l5 = find(C, r"pasta for me|treat", (l4 or 0) + 2); put("C_L5", l5 - 0.35 if l5 else None, "STT Leo line 5")

foreign = [t for _, _, t in G + C if re.search(r"instructor|breastbone|chest|hands", t, re.I)]
for k in ("g", "c"):
    fr = open(f"{T}/{k}.freeze").read().split("\n")
    starts = [l for l in fr if "freeze_start" in l]
    if starts: err(f"WARNING {k}: Preview picture frozen > 3 s: {' '.join(l.split()[-1] for l in starts)} (and maybe to the end)")
if foreign: err("WARNING: foreign audio from another Lens is in the takes: " + " | ".join(foreign[:3]))
err("\n".join(notes))
err("\n-- guide transcript"); [err(f"{a:7.2f} {t}") for a, b, t in G]
err("-- captions transcript"); [err(f"{a:7.2f} {t}") for a, b, t in C]
print("# generated by derive_beats.sh; see the report for how each anchor was found")
for k in ("CROP_G", "CROP_C", "G_P", "G_CHAIR", "G_ARR", "C_L1", "C_L2", "C_L3", "C_RECAP", "C_L4", "C_L5"):
    print(f"{k}={out[k]}")
PY
