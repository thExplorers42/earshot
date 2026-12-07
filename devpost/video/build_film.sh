#!/usr/bin/env bash
# Across the Table: render the demo film from the two raw Preview takes + narration.
#
#   bash build_film.sh <IN_DIR> <OUT_DIR>
#
# IN_DIR is searched recursively for: take-guide.mov, take-captions.mov, beats.env, vo_01.mp3 … vo_09.mp3
# Output: OUT_DIR/across-the-table-film.mp4 (1920x1080, 30 fps, H.264 + AAC), plus
#         film-plan.txt (segment and VO table), film-vo-only.m4a (narration stem), film-sheet.png.
#
# Heavy: run it on a burst VM, not the Mac (see edit-list.md for the exact command).
# Needs ffmpeg with drawtext/libfreetype (stock Ubuntu ffmpeg on burst has it), python3, fc-match.
set -euo pipefail

IN=${1:?usage: build_film.sh IN_DIR OUT_DIR}
OUT=${2:?usage: build_film.sh IN_DIR OUT_DIR}
mkdir -p "$OUT"
find_one() { find "$IN" -name "$1" ! -name '._*' -print -quit; }

TG=$(find_one take-guide.mov);   [ -n "$TG" ] || { echo "missing take-guide.mov"; exit 1; }
TC=$(find_one take-captions.mov); [ -n "$TC" ] || { echo "missing take-captions.mov"; exit 1; }
BE=$(find_one beats.env);        [ -n "$BE" ] || { echo "missing beats.env"; exit 1; }
VO1=$(find_one vo_01.mp3);       [ -n "$VO1" ] || { echo "missing narration vo_01.mp3"; exit 1; }
NAR=$(dirname "$VO1")

FONT=$(fc-match -f '%{file}' 'Noto Sans:style=SemiBold' 2>/dev/null || true)
[ -f "$FONT" ] || FONT=$(fc-match -f '%{file}' 'sans' 2>/dev/null || true)
[ -f "$FONT" ] || FONT=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf

HAS_DRAWTEXT=0
ffmpeg -hide_banner -filters 2>/dev/null | grep -q ' drawtext ' && HAS_DRAWTEXT=1
if [ "$HAS_DRAWTEXT" = 0 ] && [ "${FAST:-0}" != 1 ]; then echo "ffmpeg lacks drawtext (libfreetype): cannot draw the lower third"; exit 1; fi
WORK=$(mktemp -d)
printf '%s' "Across the Table · Your senses, bridged." > "$WORK/lowerthird.txt"

# Plan the edit (segments, VO times, ducking) and write the filter graph.
python3 -I - "$BE" "$NAR" "$WORK" "$FONT" "$TG" "$TC" "$HAS_DRAWTEXT" > "$OUT/film-plan.txt" <<'PY'
import sys, subprocess, re
be, nar, work, font, tg, tc, has_dt = sys.argv[1:8]
B = {}
for ln in open(be):
    m = re.match(r'\s*([A-Z0-9_]+)=([^\s#]+)', ln)
    if m: B[m.group(1)] = m.group(2)
f = lambda k: float(B[k])

def dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode())
TAKE_LEN = {0: dur(tg), 1: dur(tc)}

# ---- Segments: (source 0=guide 1=captions, in, out, note). Anchored to beats, never to absolute times.
G_P, G_CH, G_AR = f("G_P"), f("G_CHAIR"), f("G_ARR")
L1, L2, L3, RC, L4, L5 = f("C_L1"), f("C_L2"), f("C_L3"), f("C_RECAP"), f("C_L4"), f("C_L5")
SEG = [
  (0, G_P - 0.30, G_AR + 11.75, "G2-G5 guide: café slides away, intro, seat callout, turn, walk, chair, arrival, 'You're seated.' menu"),
  (1, L1 - 7.95,  RC + 8.00,     "C1-C5 captions: title/menu, pinch Show me speech, Leo cue + chime, turn, Maya, recap, back to live"),
  (1, L4 - 2.50,  L4 + 7.50,    "C6 turn back to Maya, line 4, Show in Español, back to English"),
  (1, L4 + 8.00,  L4 + 11.00,   "C7a turn to Leo"),
  (1, L5 - 1.00,  min(L5 + 18.50, TAKE_LEN[1] - 0.05), "C7b Leo line 5, finale bursts, summary, close"),
]
# ---- Narration: (file, source, anchor time in that take)
VO = [
  ("vo_01.mp3", 0, G_P + 9.75,  "after 'Your seat, eleven o'clock, three steps.'"),
  ("vo_02.mp3", 0, G_CH - 5.10, "ends ~0.9 s before the chair callout"),
  ("vo_03.mp3", 0, G_AR + 7.20, "after 'Leo's chair is on your right.'"),
  ("vo_04.mp3", 1, L1 - 7.60,   "over title/menu, ends before the Leo chime"),
  ("vo_05.mp3", 1, L1 + 3.60,   "after Leo's voice, over the cue (re-record: hold the cue before turning)"),
  ("vo_06.mp3", 1, L2 + 5.30,   "after Maya's line 2 and the turn back"),
  ("vo_07.mp3", 1, RC + 0.30,   "over the recap panel"),
  ("vo_08.mp3", 1, L4 + 4.10,   "after Maya's line 4, Spanish on screen"),
  ("vo_09.mp3", 1, L5 + 9.00,   "after the summary appears"),
]
DIP = {0}          # dip to black after segment 0 (guide -> captions handoff)
FPS, VW, VH, PW = 30, 1920, 1080, 672

for s, a, b, _ in SEG:
    assert 0 <= a < b <= TAKE_LEN[s] + 0.01, f"segment {a:.2f}-{b:.2f} outside take {s} ({TAKE_LEN[s]:.2f} s)"
offs, t = [], 0.0
for s, a, b, _ in SEG:
    offs.append(t); t += b - a
TOTAL = t

def film_time(src, x):
    for (s, a, b, _), o in zip(SEG, offs):
        if s == src and a <= x < b: return o + x - a
    raise SystemExit(f"VO anchor {x:.2f} (take {src}) is not inside any kept segment: fix beats.env or SEG")

vo = []
for fn, s, x, note in VO:
    st = film_time(s, x); d = dur(f"{nar}/{fn}")
    vo.append((fn, st, d, note))
for i in range(1, len(vo)):
    if vo[i][1] < vo[i-1][1] + vo[i-1][2] + 0.3:
        print(f"WARNING: {vo[i][0]} starts before {vo[i-1][0]} has finished")
# lower third after the last line, to the end
LT0 = vo[-1][1] + vo[-1][2] + 0.4
LT1 = TOTAL

print(f"Film length {TOTAL:.2f} s ({int(TOTAL//60)}:{TOTAL%60:05.2f})\n")
print("Segments (film in-out  <-  take in-out):")
for (s, a, b, n), o in zip(SEG, offs):
    print(f"  {o:7.2f}-{o+b-a:7.2f}  <- {'guide   ' if s==0 else 'captions'} {a:7.2f}-{b:7.2f}  {n}")
print("\nNarration:")
for fn, st, d, n in vo:
    print(f"  {st:7.2f}-{st+d:7.2f}  {fn} ({d:.2f} s)  {n}")
print(f"\nLower third 'Across the Table · Your senses, bridged.' {LT0:.2f}-{LT1:.2f}")

# ---- Filter graph
g = []
for i, ((s, a, b, _), o) in enumerate(zip(SEG, offs)):
    L = b - a
    crop = B["CROP_G"] if s == 0 else B["CROP_C"]
    # one input per segment, opened with -ss/-t (fast seek), so no raw frames are buffered between segments
    v = (f"[{i}:v]trim=duration={L:.3f},setpts=PTS-STARTPTS,fps={FPS},crop={crop},"
         f"scale={PW}:{VH}:flags=lanczos,setsar=1")
    au = (f"[{i}:a]atrim=duration={L:.3f},asetpts=PTS-STARTPTS,aresample=48000,"
          f"aformat=sample_fmts=fltp:channel_layouts=stereo,afade=t=in:d=0.04,afade=t=out:st={L-0.06:.3f}:d=0.06")
    if i in DIP:
        v += f",fade=t=out:st={L-0.35:.3f}:d=0.35"; au = au.replace("d=0.06", "d=0.35").replace(f"st={L-0.06:.3f}", f"st={L-0.35:.3f}")
    if i - 1 in DIP:
        v += ",fade=t=in:st=0:d=0.35"; au = au.replace("afade=t=in:d=0.04", "afade=t=in:d=0.35")
    if i == 0:
        v += ",fade=t=in:st=0:d=0.6"
    g.append(v + f"[v{i}]"); g.append(au + f"[a{i}]")
n = len(SEG)
g.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
# portrait preview centred over a blurred, darkened copy of itself
g.append("[vc]split=2[fg][bgsrc]")
g.append(f"[bgsrc]scale=480:-2,crop=480:270,gblur=sigma=9,scale={VW}:{VH},eq=brightness=-0.10:saturation=0.75[bg]")
g.append(f"[bg][fg]overlay=x=({VW}-w)/2:y=0,format=yuv420p[vo1]")
alpha = f"if(lt(t,{LT0+0.6:.2f}),(t-{LT0:.2f})/0.6,1)"
lt = "" if has_dt == "1" else "WARNING: no drawtext here, lower third skipped (check render only)"
if lt: print(lt)
if has_dt != "1":
    g.append(f"[vo1]fade=t=out:st={TOTAL-1.2:.2f}:d=1.2[vout]")
else:
  g.append(f"[vo1]drawtext=fontfile='{font}':textfile='{work}/lowerthird.txt':fontsize=44:fontcolor=white:"
         f"box=1:boxcolor=black@0.45:boxborderw=22:x=(w-text_w)/2:y=h-170:"
         f"alpha='{alpha}':enable='between(t,{LT0:.2f},{LT1:.2f})',"
         f"fade=t=out:st={TOTAL-1.2:.2f}:d=1.2[vout]")
# narration: delay each line to its slot
for k, (fn, st, d, _) in enumerate(vo):
    ms = int(round(st * 1000))
    g.append(f"[{len(SEG)+k}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay={ms}|{ms}[n{k}]")
g.append("".join(f"[n{k}]" for k in range(len(vo))) +
         f"amix=inputs={len(vo)}:normalize=0:duration=longest,apad,atrim=end={TOTAL:.3f},loudnorm=I=-17:TP=-2:LRA=7,aresample=48000[narr]")
g.append("[narr]asplit=2[narr1][narr2]")
# Lens audio: level it, then duck ~8 dB (x0.398) under every narration line with 0.3 s / 0.5 s ramps
terms = [f"clip(min((t-{st-0.3:.2f})/0.3,({st+d+0.5:.2f}-t)/0.5),0,1)" for _, st, d, _ in vo]
duck = terms[0]
for tm in terms[1:]: duck = f"max({duck},{tm})"
g.append(f"[ac]loudnorm=I=-21:TP=-3:LRA=9,aresample=48000,volume=eval=frame:volume='1-0.602*{duck}'[lens]")
g.append(f"[lens][narr1]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89,"
         f"afade=t=out:st={TOTAL-1.2:.2f}:d=1.2,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[aout]")
open(f"{work}/graph.txt", "w").write(";\n".join(g))
args = []
for s_, a, b, _ in SEG:
    args += ["-ss", f"{a:.3f}", "-t", f"{b-a+0.5:.3f}", "-i", tg if s_ == 0 else tc]
for fn, _, _, _ in vo:
    args += ["-i", f"{nar}/{fn}"]
open(f"{work}/inputs.txt", "w").write("\n".join(args) + "\n")
open(f"{work}/total.txt", "w").write(f"{TOTAL:.3f}")
PY

cat "$OUT/film-plan.txt"

# FAST=1: quick 640x360 graph check (ultrafast, no quality); default is the full 1920x1080 render.
ENC=(-c:v libx264 -preset slow -crf 18)
[ "${FAST:-0}" = 1 ] && ENC=(-s 640x360 -c:v libx264 -preset ultrafast -crf 32 -threads 2)
IN_ARGS=()
while IFS= read -r a; do IN_ARGS+=("$a"); done < "$WORK/inputs.txt"

ffmpeg -nostdin -hide_banner -y "${IN_ARGS[@]}" \
  -filter_complex "$(cat "$WORK/graph.txt")" \
  -map '[vout]' -map '[aout]' -map '[narr2]' \
  "${ENC[@]}" -pix_fmt yuv420p -r 30 -g 60 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
  -map_metadata -1 -metadata title="Across the Table" \
  "$WORK/both.mp4"
# film (video + final mix) and the narration-only stem
ffmpeg -nostdin -v error -y -i "$WORK/both.mp4" -map 0:v -map 0:a:0 -c copy -movflags +faststart "$OUT/across-the-table-film.mp4"
ffmpeg -nostdin -v error -y -i "$WORK/both.mp4" -map 0:a:1 -c copy "$OUT/film-vo-only.m4a"

if [ "${FAST:-0}" = 1 ]; then
  rm -rf "$WORK"; echo "FAST check render done"; exit 0
fi
# checks: contact sheet every 5 s, loudness, frozen picture
ffmpeg -nostdin -v error -y -i "$OUT/across-the-table-film.mp4" -vf "fps=1/5,scale=480:-2,tile=6x5" -frames:v 1 "$OUT/film-sheet.png"
{
  echo; echo "== loudness (target about -16 LUFS)"
  ffmpeg -nostdin -i "$OUT/across-the-table-film.mp4" -af ebur128 -f null - 2>&1 | grep -A6 "Summary:" || true
  echo; echo "== frozen picture spans over 2 s (preview stopped rendering?)"
  ffmpeg -nostdin -i "$OUT/across-the-table-film.mp4" -an -vf "crop=672:1080:624:0,scale=224:-2,freezedetect=n=0.002:d=2" -f null - 2>&1 \
    | grep -oE "freeze_(start|end): [0-9.]+" | paste - - || echo "none"
} | tee -a "$OUT/film-plan.txt"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$OUT/across-the-table-film.mp4"
rm -rf "$WORK"
