#!/bin/bash
# Sizzle, "ting", at boses (kung meron) -> audio.m4a
set -e
get() { node -e "const fs=require('fs');const s=JSON.parse(fs.readFileSync('timing.js','utf8').match(/STORY=(.*);window/)[1]);console.log($1)"; }
DUR=$(get "s.at(-1).start+s.at(-1).dur")
SIZ=$(get "s.find(x=>x.id==='soggy').start")
VOL=0.5; [ "$MODE" = generic ] && VOL=0
TING=$(get "Math.round(s.find(x=>x.id==='cat').start*1000)")
VOICE=(-f lavfi -i anullsrc=r=48000:cl=mono); [ -f voice.wav ] && VOICE=(-i voice.wav)
node music.mjs $DUR
ffmpeg -y -loglevel error "${VOICE[@]}" \
  -f lavfi -i "anoisesrc=r=48000:a=0.12:d=$SIZ" \
  -f lavfi -i "sine=f=1760:r=48000:d=1.2" -i music.wav \
  -filter_complex "[1]highpass=f=3000,tremolo=f=17:d=0.8,volume=$VOL[s];[2]afade=t=out:st=0.05:d=1.1,volume=1.5,adelay=$TING[t];[3]volume=0.22[m];[0][s][t][m]amix=inputs=4:duration=longest:normalize=0,apad" \
  -t $DUR -c:a aac audio.m4a
