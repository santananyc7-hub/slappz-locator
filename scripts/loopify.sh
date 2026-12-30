#!/bin/sh
# Seamless loop from a one-way clip.
#
# NOT a palindrome. The old SSR loop was mirrored — clip plus its own reverse — which works
# for a car pulling away but not here: reversed, the train changes direction halfway through,
# which nobody in New York has ever seen. Instead the tail is CROSS-FADED back into the head,
# so the train keeps rolling one way and the wrap is hidden inside the blend.
IN="$1"; OUT="$2"; X=0.8
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$IN")
BODY_END=$(awk -v d="$D" -v x="$X" 'BEGIN{printf "%.3f", d-x}')
ffmpeg -y -v error -i "$IN" -filter_complex "\
[0:v]trim=start=0:end=$X,setpts=PTS-STARTPTS[head];\
[0:v]trim=start=$X:end=$BODY_END,setpts=PTS-STARTPTS[body];\
[0:v]trim=start=$BODY_END,setpts=PTS-STARTPTS[tail];\
[tail][head]xfade=transition=fade:duration=$X:offset=0[blend];\
[blend][body]concat=n=2:v=1[v]" \
  -map "[v]" -an -r 24 -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,duration -of default=nw=1 "$OUT"
ls -la "$OUT"
