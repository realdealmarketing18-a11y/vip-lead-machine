#!/usr/bin/env bash
# Builds INT-001-guest-room.mp4: clip1 (8s) + clip2 (11s) + clip3 (9s) + end card,
# exact captions burned in, narration over room ambience.
# Needs: assets/clip1.mp4 clip2.mp4 clip3.mp4 end-card.mp4, optional assets/narration.mp3
# Font: set FONT to an Inter .otf/.ttf if the default path is missing.
set -euo pipefail
cd "$(dirname "$0")/assets"
FONT="${FONT:-/usr/share/fonts/opentype/inter/Inter-SemiBold.otf}"
for f in clip1.mp4 clip2.mp4 clip3.mp4 end-card.mp4; do [ -f "$f" ] || { echo "missing assets/$f"; exit 1; }; done

# 1. Normalise each clip to 720x1280, 30fps, fixed length, with an audio track.
norm() { ffmpeg -y -loglevel error -i "$1" -f lavfi -i anullsrc=r=48000:cl=stereo \
  -filter_complex "[0:v]scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30,setsar=1[v]" \
  -map "[v]" -map "0:a?" -map 1:a -t "$2" -c:v libx264 -pix_fmt yuv420p -c:a aac -ar 48000 -ac 2 -shortest "$3"; }
norm clip1.mp4 8  n1.mp4
norm clip2.mp4 11 n2.mp4
norm clip3.mp4 9  n3.mp4
cp end-card.mp4 n4.mp4
printf "file '%s'\n" n1.mp4 n2.mp4 n3.mp4 n4.mp4 > list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c:v libx264 -pix_fmt yuv420p -c:a aac joined.mp4

# 2. Captions — exact script words, bottom of frame, dark backing.
#    Each caption is a text file so the line break is a real line break.
cap() { printf '%s\n%s' "$2" "$3" > "cap$1.txt"
  echo "drawtext=fontfile=$FONT:textfile=cap$1.txt:text_align=C:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.62:boxborderw=18:line_spacing=10:x=(w-tw)/2:y=h-th-170:enable='between(t,$4,$5)'"; }
C1=$(cap 1 "Do you want to host your family" "with your walls messed up?" 0 4)
C2=$(cap 2 "A wrong color costs the whole job twice." "See it first." 4 8)
C3=$(cap 3 "Send one photo. In 30 minutes, see up to" "20 custom color schemes —" 8 13.5)
C4=$(cap 4 "10+ visualizations with exact" "Sherwin-Williams colors —" 13.5 16.5)
C5=$(cap 5 "then get an" "itemized estimate." 16.5 19)
C6=$(cap 6 "1 coat to refresh the same color." "2 coats for a new color." 19 28)

# 3. Narration on top of quiet ambience (ambience ducked to 25%).
if [ -f narration.mp3 ]; then
  AUD="-i narration.mp3 -filter_complex [0:a]volume=0.25[amb];[1:a]adelay=200|200[vo];[amb][vo]amix=inputs=2:duration=first:normalize=0[a] -map [a]"
else
  echo "note: no narration.mp3 — building with ambience only"; AUD="-map 0:a"
fi
ffmpeg -y -loglevel error -i joined.mp4 $AUD -map 0:v -vf "$C1,$C2,$C3,$C4,$C5,$C6" \
  -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 160k ../INT-001-guest-room.mp4
rm -f n1.mp4 n2.mp4 n3.mp4 n4.mp4 list.txt joined.mp4 cap?.txt
echo "built: $(cd .. && pwd)/INT-001-guest-room.mp4"
