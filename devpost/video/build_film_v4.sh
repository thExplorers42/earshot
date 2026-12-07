#!/usr/bin/env bash
# Earshot final film. bash build.sh IN OUT   (IN holds final-captions.mov, final-guide.mov, vo/, cards/, bed.py)
set -euo pipefail
IN=$1; OUT=$2; W=$(mktemp -d); mkdir -p "$OUT"
TC=$IN/final-captions.mov; TG=$IN/final-guide.mov
FB=$(fc-match -f '%{file}' 'Noto Sans:style=Bold'); FR=$(fc-match -f '%{file}' 'Noto Sans:style=Regular'); FM=$(fc-match -f '%{file}' 'Noto Sans Mono:style=Regular' || fc-match -f '%{file}' monospace)
[ -f "$FM" ] || FM=$(fc-match -f '%{file}' 'DejaVu Sans Mono')
CROP=780:1256:1258:212
AF="aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"
ENC=(-c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p -r 30 -c:a pcm_s16le -ar 48000 -ac 2)
n=0; echo "ffconcat version 1.0" > $W/list.txt
seg() { # src in out
  n=$((n+1)); L=$(python3 -c "print($3-$2)")
  ffmpeg -nostdin -v error -y -ss $2 -t $L -i "$1" -loop 1 -framerate 30 -t $L -i $IN/cards/stage.png -filter_complex \
   "[0:v]fps=30,crop=$CROP,scale=672:1080:flags=lanczos,setsar=1[fg];[1:v]fps=30,format=yuv420p,setsar=1[bg];[bg][fg]overlay=(W-w)/2:0:shortest=1,noise=alls=4:allf=t,fade=t=in:d=0.3,fade=t=out:st=$(python3 -c "print($L-0.3)"):d=0.3,format=yuv420p[v];[0:a]$AF,afade=t=in:d=0.15,afade=t=out:st=$(python3 -c "print($L-0.2)"):d=0.2[a]" \
   -map '[v]' -map '[a]' "${ENC[@]}" $W/s$n.mov
  echo "file '$W/s$n.mov'" >> $W/list.txt; echo "seg $n $1 $2-$3"
}
card() { # image(1920x1080) duration
  n=$((n+1))
  ffmpeg -nostdin -v error -y -loop 1 -t $2 -i "$1" -f lavfi -t $2 -i anullsrc=r=48000:cl=stereo -filter_complex \
   "[0:v]scale=1920:1080,zoompan=z='1+0.0004*on':d=1:s=1920x1080:fps=30,noise=alls=4:allf=t,fade=t=in:d=0.7,fade=t=out:st=$(python3 -c "print($2-0.7)"):d=0.7,format=yuv420p[v]" \
   -map '[v]' -map 1:a "${ENC[@]}" $W/s$n.mov
  echo "file '$W/s$n.mov'" >> $W/list.txt; echo "card $n $1"
}

still() { # image duration [overlay] : slow push-in, temporal grain, vignette
  n=$((n+1)); OV=${3:-}
  if [ -n "$OV" ]; then IN2=(-loop 1 -t $2 -i "$OV"); OVF="[g][2:v]overlay=0:0:format=auto[o]"; else IN2=(); OVF="[g]null[o]"; fi
  ffmpeg -nostdin -v error -y -loop 1 -t $2 -i "$1" -f lavfi -t $2 -i anullsrc=r=48000:cl=stereo "${IN2[@]}" -filter_complex \
   "[0:v]scale=3840:-2,crop=3840:2160,zoompan=z='1.0+0.0009*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1920x1080:fps=30,eq=brightness=0.02:contrast=0.95:saturation=0.9,noise=alls=7:allf=t,vignette=PI/5[g];$OVF;[o]fade=t=in:d=0.8,fade=t=out:st=$(python3 -c "print($2-0.6)"):d=0.6,format=yuv420p[v]" \
   -map '[v]' -map 1:a "${ENC[@]}" $W/s$n.mov
  echo "file '$W/s$n.mov'" >> $W/list.txt; echo "still $n $1"
}
C=$IN/cards; V=$IN/vo
d() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
for x in o1 o2 v1; do ffmpeg -nostdin -v error -y -i $V/$x.mp3 -af atempo=1.05 $V/${x}f.mp3; done
T=0; VO=""
at() { VO+="$1 $(python3 -c "print(round($T+$2,3))")"$'\n'; }   # vo name, offset in current item
adv() { T=$(python3 -c "print($T+$1)"); }
D() { python3 -c "print(round($1,3))"; }
L=$(D "$(d $V/o1f.mp3)+1.8"); at o1f 0.8; still $IN/opening/wide.png 9.4 $C/p1_overlay.png; still $IN/opening/close.png $(D "$L-9.4"); adv $L
L=$(D "$(d $V/o2f.mp3)+1.0"); at o2f 0.5; card $C/p2.png $L; adv $L
at o3 0.3; card $C/title.png 3.8; adv 3.8
at f02 7.5; at n03 24.3; at f03 39.5; seg $TC 14.0 58.0; adv 44
at n04 8.5; seg $TC 63.0 74.5; adv 11.5
at f04 6.0; seg $TC 91.0 103.0; adv 12
at n05 3.5; at n06 11.0; seg $TG 19.0 38.0; adv 19
at f05 14.5; seg $TG 42.5 60.5; adv 18
L=$(D "$(d $V/v1f.mp3)+1.3"); at v1f 0.5; card $C/vision.png $L; adv $L
at c1 0.4; for m in m1 m2 m3 m4; do card $C/$m.png 2.9; done; adv 11.6
L=$(D "$(d $V/e1.mp3)+1.8"); at e1 0.4; card $C/end.png $L; adv $L
VO=${VO%$'\n'}; echo "$VO"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $W/list.txt -c copy $W/pic.mov
TOT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/pic.mov); echo "total $TOT"

# music bed
uv run -q --with numpy python $IN/bed.py $W/bed.wav $TOT

args=(); g=""; k=0; mix=""
while read -r nm t; do k=$((k+1)); args+=(-i $V/$nm.mp3); ms=$(python3 -c "print(int($t*1000))")
  g+="[$((k+1)):a]$AF,adelay=$ms|$ms[v$k];"; mix+="[v$k]"; done <<< "$VO"
g+="${mix}amix=inputs=$k:normalize=0:duration=longest,apad,atrim=end=$TOT,loudnorm=I=-16:TP=-2:LRA=7,$AF,asplit=3[vo][sc1][sc2];"
g+="[0:a]$AF,loudnorm=I=-22:TP=-3:LRA=9,$AF[lens0];[lens0][sc1]sidechaincompress=threshold=0.015:ratio=8:attack=40:release=500:makeup=1[lens];"
g+="[1:a]$AF,loudnorm=I=-29:TP=-8:LRA=7,$AF[bed0];[bed0][sc2]sidechaincompress=threshold=0.02:ratio=3:attack=60:release=700[bed];"
g+="[lens][bed][vo]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89,afade=t=out:st=$(python3 -c "print($TOT-1.5)"):d=1.5,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[aout]"
ffmpeg -nostdin -v error -y -i $W/pic.mov -i $W/bed.wav "${args[@]}" -filter_complex "$g" -map 0:v -map '[aout]' \
  -c:v libx264 -preset slow -b:v 4300k -maxrate 6500k -bufsize 9000k -pix_fmt yuv420p -r 30 -g 60 -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
  -metadata title="Earshot" "$OUT/final.mp4"
cp $W/list.txt "$OUT/"
ffmpeg -nostdin -v error -y -i "$OUT/final.mp4" -vf "fps=1/8,scale=384:-2,tile=5x4" -frames:v 1 "$OUT/sheet.png"
ffmpeg -nostdin -v error -y -i "$OUT/final.mp4" -vn -ac 1 -ar 16000 -b:a 48k "$OUT/mix.mp3"
ffmpeg -nostdin -i "$OUT/final.mp4" -af ebur128 -f null - 2>&1 | grep -A6 "Summary:" || true
ffmpeg -nostdin -i "$OUT/final.mp4" -an -vf "scale=320:-2,freezedetect=n=0.001:d=4" -f null - 2>&1 | grep -oE "freeze_(start|end): [0-9.]+" | paste - - || true
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$OUT/final.mp4"

