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
  ffmpeg -nostdin -v error -y -ss $2 -t $L -i "$1" -filter_complex \
   "[0:v]fps=30,crop=$CROP,scale=672:1080:flags=lanczos,setsar=1,split[fg][b];[b]scale=480:-2,crop=480:270,gblur=sigma=12,scale=1920:1080,eq=brightness=-0.16:saturation=0.6[bg];[bg][fg]overlay=(W-w)/2:0,fade=t=in:d=0.3,fade=t=out:st=$(python3 -c "print($L-0.3)"):d=0.3,format=yuv420p[v];[0:a]$AF,afade=t=in:d=0.15,afade=t=out:st=$(python3 -c "print($L-0.2)"):d=0.2[a]" \
   -map '[v]' -map '[a]' "${ENC[@]}" $W/s$n.mov
  echo "file '$W/s$n.mov'" >> $W/list.txt; echo "seg $n $1 $2-$3"
}
card() { # image(1920x1080) duration
  n=$((n+1))
  ffmpeg -nostdin -v error -y -loop 1 -t $2 -i "$1" -f lavfi -t $2 -i anullsrc=r=48000:cl=stereo -filter_complex \
   "[0:v]scale=1920:1080,zoompan=z='1+0.0006*on':d=1:s=1920x1080:fps=30,fade=t=in:d=0.4,fade=t=out:st=$(python3 -c "print($2-0.4)"):d=0.4,format=yuv420p[v]" \
   -map '[v]' -map 1:a "${ENC[@]}" $W/s$n.mov
  echo "file '$W/s$n.mov'" >> $W/list.txt; echo "card $n $1"
}
BG='#15110e'; AMB='#f2b45a'
title() { # out big small
  convert -size 1920x1080 xc:"$BG" -gravity center -font "$FB" -pointsize 150 -fill white -annotate +0-60 "$2" \
    -font "$FR" -pointsize 54 -fill "$AMB" -annotate +0+70 "$3" "$1"
}
C=$IN/cards
textcard() { # out heading file pointsize
  convert -size 1920x1080 xc:"$BG" -font "$FB" -pointsize 30 -fill "$AMB" -annotate +140+120 "BUILT WITH CLAD" \
    -font "$FB" -pointsize 62 -fill white -annotate +140+215 "$2" \
    -font "$FM" -pointsize $4 -fill '#e8e2da' -interline-spacing 14 -annotate +140+330 "$(cat $3)" "$1"
}
title $W/title.png "Earshot" "Every voice, in sight."
title $W/end.png "Earshot" "Every voice, in sight."
textcard $W/m1.png "1  plan-lens  ->  design brief" $C/brief.txt 38
textcard $W/m2.png "2  CLAD builds it through the Lens Studio MCP" $C/mcp.txt 31
convert $W/m2.png -font "$FR" -pointsize 34 -fill "$AMB" -annotate +140+900 "1,160 logged MCP calls: camera moves, pinches, screenshots, recompiles, LEAF runs" $W/m2.png
textcard $W/m3.png "3  LEAF checks it: 18 / 18 scenario runs passed" $C/leaf.txt 40
convert -size 1920x1080 xc:"$BG" -font "$FB" -pointsize 30 -fill "$AMB" -annotate +140+120 "BUILT WITH CLAD" \
  -font "$FB" -pointsize 62 -fill white -annotate +140+215 "4  Before and after the visual pass" \
  \( $C/before-2-leo-caption.png -resize x720 \) -geometry +420+280 -composite \
  \( $C/after-2-leo-caption.png -resize x720 \) -geometry +1050+280 -composite \
  -font "$FR" -pointsize 34 -fill '#bdb4aa' -annotate +420+1050 "before" -fill "$AMB" -annotate +1050+1050 "after" $W/m4.png

seg $TC 104.0 117.5          # 1 hook: Leo speaks off-view, cue over Maya
card $W/title.png 3.5        # 2 title
seg $TC 10.0 58.0            # 3 Earshot in-lens, menu, Leo cue, caption beside Leo, Maya, Missed that?
seg $TC 63.0 79.0            # 4 Maya line 4, Espanol, Leo line 5 off-view
seg $TC 84.5 103.0           # 5 turn to Leo, finale, summary
seg $TG 19.0 60.5            # 6 guide
card $W/m1.png 3.4; card $W/m2.png 3.4; card $W/m3.png 3.4; card $W/m4.png 3.4
card $W/end.png 5.0
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $W/list.txt -c copy $W/pic.mov
TOT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $W/pic.mov); echo "total $TOT"

# music bed
uv run -q --with numpy python $IN/bed.py $W/bed.wav $TOT

# VO: name film_time
VO="f01 0.6
n01 7.0
n02 18.0
f02 28.5
n03 45.3
f03 60.5
n04 73.5
f04 93.5
n05 103.0
n06 120.0
f05 137.5
n08 141.8
n07 155.4"
args=(); g=""; k=0; mix=""
while read -r nm t; do k=$((k+1)); args+=(-i $IN/vo/$nm.mp3); ms=$(python3 -c "print(int($t*1000))")
  g+="[$((k+1)):a]$AF,adelay=$ms|$ms[v$k];"; mix+="[v$k]"; done <<< "$VO"
g+="${mix}amix=inputs=$k:normalize=0:duration=longest,apad,atrim=end=$TOT,loudnorm=I=-16:TP=-2:LRA=7,$AF,asplit=3[vo][sc1][sc2];"
g+="[0:a]$AF,loudnorm=I=-22:TP=-3:LRA=9,$AF[lens0];[lens0][sc1]sidechaincompress=threshold=0.015:ratio=8:attack=40:release=500:makeup=1[lens];"
g+="[1:a]$AF,loudnorm=I=-29:TP=-8:LRA=7,$AF[bed0];[bed0][sc2]sidechaincompress=threshold=0.02:ratio=3:attack=60:release=700[bed];"
g+="[lens][bed][vo]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89,afade=t=out:st=$(python3 -c "print($TOT-1.5)"):d=1.5,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[aout]"
ffmpeg -nostdin -v error -y -i $W/pic.mov -i $W/bed.wav "${args[@]}" -filter_complex "$g" -map 0:v -map '[aout]' \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 -g 60 -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
  -metadata title="Earshot" "$OUT/final.mp4"
cp $W/title.png $W/m1.png $W/m2.png $W/m3.png $W/m4.png "$OUT/"
ffmpeg -nostdin -v error -y -i "$OUT/final.mp4" -vf "fps=1/8,scale=384:-2,tile=5x4" -frames:v 1 "$OUT/sheet.png"
ffmpeg -nostdin -v error -y -i "$OUT/final.mp4" -vn -ac 1 -ar 16000 -b:a 48k "$OUT/mix.mp3"
ffmpeg -nostdin -i "$OUT/final.mp4" -af ebur128 -f null - 2>&1 | grep -A6 "Summary:" || true
ffmpeg -nostdin -i "$OUT/final.mp4" -an -vf "scale=320:-2,freezedetect=n=0.001:d=4" -f null - 2>&1 | grep -oE "freeze_(start|end): [0-9.]+" | paste - - || true
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "$OUT/final.mp4"
bash "$IN/thumb.sh" "$IN/cards" "$OUT" || echo thumb failed
