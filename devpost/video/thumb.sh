set -e
FB=$(fc-match -f '%{file}' 'Noto Sans:style=Bold'); FR=$(fc-match -f '%{file}' 'Noto Sans:style=Regular')
I=$1; O=$2
convert \( $I/02-caption-beside-leo.png -resize 1920x -gravity center -crop 1920x1080+0+0 +repage -blur 0x18 -brightness-contrast -35x0 \) \
  \( $I/02-caption-beside-leo.png -resize x1080 \) -gravity east -geometry +170+0 -composite \
  -gravity west -font "$FB" -pointsize 190 -fill white -annotate +130-80 "Earshot" \
  -font "$FR" -pointsize 66 -fill '#f2b45a' -annotate +140+90 "Every voice, in sight." \
  -font "$FR" -pointsize 36 -fill '#d8d0c6' -annotate +142+190 "A Snap Spectacles Lens" $O/thumbnail.png
