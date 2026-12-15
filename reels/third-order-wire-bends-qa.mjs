import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ffmpegBinary } from '../video-tools/lib/ffmpeg.mjs';
import { wavDuration } from '../video-tools/lib/wav.mjs';
const dir='recordings/third-order-wire-bends';
const timeline=JSON.parse(readFileSync(`${dir}/third-order-wire-bends-reel.timeline.json`,'utf8'));
const cues=timeline.shots.flatMap(s=>s.lines.map(l=>({start:s.videoStart+l.at,text:l.text})));
const report=cues.map((c,i)=>{const duration=wavDuration(`${dir}/voice/cue-${String(i+1).padStart(2,'0')}.wav`); const window=(cues[i+1]?.start??timeline.duration)-c.start; return {cue:i+1,start:c.start,duration,window,headroom:window-duration,text:c.text};});
if(report.some(r=>r.headroom<0)) throw new Error('Narration overrun detected');
mkdirSync(`${dir}/qa-svg`,{recursive:true});
writeFileSync(`${dir}/qa-svg/cue-timing.json`,JSON.stringify(report,null,2));
const ff=ffmpegBinary();
for(const time of [3,13,23,33,42,51,59,68,79,87]) {
 const r=spawnSync(ff,['-hide_banner','-loglevel','error','-y','-ss',String(time),'-i',`${dir}/third-order-wire-bends-svg-revised.mp4`,'-frames:v','1',`${dir}/qa-svg/frame-${time}.jpg`],{stdio:'inherit'});
 if(r.status!==0)throw new Error('Frame extraction failed');
}
const audio=spawnSync(ff,['-hide_banner','-i',`${dir}/third-order-wire-bends-svg-revised.mp4`,'-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8'});
writeFileSync(`${dir}/qa-svg/audio-analysis.log`,audio.stderr);
if(audio.status!==0)throw new Error('Audio analysis failed');
console.log(JSON.stringify({duration:timeline.duration,words:cues.reduce((n,c)=>n+c.text.split(/\s+/).length,0),minCueHeadroom:Math.min(...report.map(r=>r.headroom)),overruns:0},null,2));
console.log(audio.stderr.slice(-500));
