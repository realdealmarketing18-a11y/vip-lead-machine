#!/usr/bin/env bash
# Builds vip-lead-ad-9x16.mp4 from source/ + overlays/. Run render-overlays.js first.
set -euo pipefail
cd "$(dirname "$0")"
FPS=30; X=0.4   # crossfade length
GRADE="eq=contrast=1.06:saturation=1.08:gamma=0.98,colorbalance=rh=0.03:bh=-0.03:bs=0.02,vignette=PI/6"
ENC="-c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r $FPS -an"

clip() { # id source start dur
  ffmpeg -v error -y -ss "$3" -t "$4" -i "source/$2" -loop 1 -t "$4" -i "overlays/$1.png" -filter_complex \
  "[0:v]scale=1080:1920:flags=lanczos,setsar=1,$GRADE,fps=$FPS[v];[1:v]format=rgba,fade=in:st=0.25:d=0.5:alpha=1[o];[v][o]overlay=0:0:shortest=1" \
  $ENC "segments/$1.mp4"
}
still() { # id image cropX(center, fraction of width) dur zoomFrom zoomTo
  local n; n=$(python3 -c "print(int($4*$FPS))")
  ffmpeg -v error -y -loop 1 -t "$4" -i "source/$2" -loop 1 -t "$4" -i "overlays/$1.png" -filter_complex \
  "[0:v]crop=ih*9/16:ih:iw*$3-ih*9/32:0,scale=2160:3840:flags=lanczos,zoompan=z='$5+($6-$5)*on/$n':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=$FPS,setsar=1,$GRADE[v];[1:v]format=rgba,fade=in:st=0.35:d=0.6:alpha=1[o];[v][o]overlay=0:0:shortest=1" \
  $ENC "segments/$1.mp4"
}
mkdir -p segments
clip  s1 IMG_4762.mp4 3.5  3.2
clip  s2 IMG_4753.mp4 12.5 2.8
clip  s3 IMG_4761.mp4 11   3.6
still s4 fabian.png 0.5 5.2 1.00 1.07
clip  s5 IMG_4750.mp4 1    2.8
clip  s6 IMG_4754.mp4 9.5  3.0
clip  s7 IMG_4751.mp4 16   2.9
still s8 three-ladders.jpg 0.5 3.6 1.06 1.00
# end card: gentle settle-in
ffmpeg -v error -y -loop 1 -t 5 -i overlays/end.png -filter_complex \
 "[0:v]scale=2160:3840,zoompan=z='1.04-0.04*on/150':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=$FPS,setsar=1,fade=out:st=4.6:d=0.4" $ENC segments/end.mp4

# chain crossfades
segs=(s1 s2 s3 s4 s5 s6 s7 s8 end); inputs=""; for s in "${segs[@]}"; do inputs+=" -i segments/$s.mp4"; done
fc=""; prev="[0:v]"; off=0
for i in $(seq 1 $((${#segs[@]}-1))); do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "segments/${segs[$((i-1))]}.mp4")
  off=$(python3 -c "print(round($off+$d-$X,3))")
  fc+="${prev}[$i:v]xfade=transition=fade:duration=$X:offset=$off[x$i];"; prev="[x$i]"
done
fc+="${prev}format=yuv420p[out]"
# silent track so every platform accepts the file; add licensed music in Ads Manager
ffmpeg -v error -y $inputs -f lavfi -i anullsrc=r=48000:cl=stereo -filter_complex "$fc" -map "[out]" -map ${#segs[@]}:a \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r $FPS -c:a aac -shortest -movflags +faststart vip-lead-ad-9x16.mp4
ffprobe -v error -show_entries format=duration:stream=width,height -of csv=p=0 vip-lead-ad-9x16.mp4
