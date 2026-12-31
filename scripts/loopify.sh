#!/bin/sh
# Seamless loop from a one-way clip.
#
# NOT a palindrome. The old SSR loop was mirrored — clip plus its own reverse — which works
# for a car pulling away but not here: reversed, the train changes direction halfway through,
# which nobody in New York has ever seen. Instead the tail is CROSS-FADED back into the head,
# so the train keeps rolling one way and the wrap is hidden inside the blend.
#
#   sh scripts/loopify.sh <in.mp4> <out.mp4> [fade seconds=0.8] [fps=24] [crf=30]
#
# The output OPENS on the blend, tail into head. That is deliberate: the poster is the clip's
# first frame, so while the <video> fades in over the poster, the clip's own train is fading
# in at the same spot the poster's train occupies.
#
# fps below the source rate is a retime, not a frame drop — pass a clip already slowed with
# setpts to the same rate (the low-angle hero loop is a 24fps render played at 20).
IN="$1"; OUT="$2"; X="${3:-0.8}"; FPS="${4:-24}"; CRF="${5:-30}"
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$IN")
BODY_END=$(awk -v d="$D" -v x="$X" 'BEGIN{printf "%.3f", d-x}')
ffmpeg -y -v error -i "$IN" -filter_complex "\
[0:v]trim=start=0:end=$X,setpts=PTS-STARTPTS[head];\
[0:v]trim=start=$X:end=$BODY_END,setpts=PTS-STARTPTS[body];\
[0:v]trim=start=$BODY_END,setpts=PTS-STARTPTS[tail];\
[tail][head]xfade=transition=fade:duration=$X:offset=0[blend];\
[blend][body]concat=n=2:v=1[v]" \
  -map "[v]" -an -r "$FPS" -c:v libx264 -crf "$CRF" -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,duration -of default=nw=1 "$OUT"
ls -la "$OUT"
