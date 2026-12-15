// Case-local finishing pass using the user's detailed SVG. Original masters remain untouched.
import { spawnSync } from 'node:child_process';
import { ffmpegBinary } from '../video-tools/lib/ffmpeg.mjs';
const dir='recordings/third-order-wire-bends';
function run(bin,args) { const r=spawnSync(bin,args,{stdio:'inherit'}); if(r.status!==0) throw new Error(`${bin} failed: ${r.status}`); }
run(process.execPath,['reels/third-order-wire-bends-render-svg.mjs']);
run('python3',['reels/third-order-wire-bends-diagrams.py']);
const panels=[['wire',9,19,0],['grip',19,38,0],['lingual',38,56,40],['labial',64,74,40],['cinch',74,84,40]];
// Start from the silent picture master so the caption layer is burned exactly once.
const args=['-hide_banner','-y','-i',`${dir}/third-order-wire-bends-reel.mp4`,'-i',`${dir}/third-order-wire-bends-final.mp4`];
for(const [name] of panels) args.push('-loop','1','-i',`${dir}/diagrams/${name}.png`);
const filters=panels.map(([,a,b,x],i)=>`[${i===0?'0:v':`v${i}`}][${i+2}:v]overlay=${x}:210:enable='gte(t,${a})*lt(t,${b})'[v${i+1}]`);
// Dedicated diagram shots replace the teeth, including any anatomy below the panel.
filters.push(`[v5]drawbox=x=0:y=1480:w=1080:h=440:color=0x0c1828:t=fill:enable='gte(t,9)*lt(t,38)',ass='${dir}/third-order-wire-bends-reel.ass'[finished]`);
args.push('-filter_complex',filters.join(';'),'-map','[finished]','-map','1:a','-t','92','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',`${dir}/third-order-wire-bends-svg-revised.mp4`);
run(ffmpegBinary(),args);
