# usage: render.sh <project> <props.json> <out.mp4>   renders in resumable pieces, then joins them with the mixed audio
B=$(node -e "try{console.log(require('playwright').chromium.executablePath())}catch(e){}" 2>/dev/null); BA=${B:+--browser-executable=$B}; n=$1; p=projects/$n/$2; o=$3; d=out/parts_$(basename $o .mp4); mkdir -p $d
FF=$(.venv/bin/python -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"); T=$(python3 -c "import json;print(sum(s['frames'] for s in json.load(open('$p'))['shots']['shots']))")
: > $d/list.txt
for ((a=0;a<T;a+=200)); do z=$((a+199<T-1?a+199:T-1)); f=$d/$(printf %05d $a).mp4
  for k in 1 2 3; do [ -f $f ] && break; npx remotion render src/index.ts Final $d/tmp.mp4 --props=$p --gl=angle --crf=16 --muted --concurrency=2 --timeout=180000 --frames=$a-$z $BA > $d/log.txt 2>&1 && mv $d/tmp.mp4 $f; done
  [ -f $f ] || { echo "FAILED $a"; tail -5 $d/log.txt; exit 1; }
  echo "file '$(basename $f)'" >> $d/list.txt; echo "$n $((z+1))/$T $(date +%T)"
done
$FF -v error -y -f concat -safe 0 -i $d/list.txt -i public/audio/$n.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 192k -t $(python3 -c "print($T/30)") -movflags +faststart $o && ls -la $o
