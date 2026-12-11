import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { openStudio } from '../../../video-tools/lib/studio.mjs';
import plan from '../../resin-pad-torque-finishing.reel.mjs';
const root = process.cwd();
const out = resolve(root, 'recordings/resin-pad-torque-finishing/probes');
mkdirSync(out, { recursive: true });
const port = await new Promise(r => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { stdio: 'ignore', env: { ...process.env, REEL_DISABLE_HMR: '1' } });
let studio;
try {
  const url = `http://localhost:${port}`;
  for (let n=0;n<100;n++) { try { if ((await fetch(url)).ok) break; } catch {} await new Promise(r => setTimeout(r,100)); }
  studio = await openStudio({baseUrl:url,scenarioId:plan.scenario,width:1080,height:1920});
  const stages = await studio.stageTable();
  let seed=0;
  for (const shot of plan.shots) {
    await studio.setDisplay({forces:false,roots:false,gingiva:100,wisdom:false,brackets:true,wires:true,labels:false,theme:'studio',...shot.display});
    await studio.setPreset(shot.camera.preset);
    await studio.page.evaluate(t => window.__ORTHO_SIM__.scenarioEngine.seekTime(t,false),seed);
    const c={...shot.camera,focus:Array.isArray(shot.camera.fit)?shot.camera.fit:['13','12','11','21','22','23'],orbit:[0,0],zoom:[1,1]};
    const f=await studio.framing(c);
    const {target,dir,dist}=f.from;
    const pos=target.map((v,i)=>v+dir[i]*dist);
    const t=stages[shot.stage].startTime+(shot.at??0);
    writeFileSync(resolve(out,`${shot.id}.jpg`),await studio.capture(t,pos,target,.95));
    seed=shot.motion==='morph'?stages[shot.stage].startTime+stages[shot.stage].duration-.001:t;
    if(shot.motion==='morph') writeFileSync(resolve(out,`${shot.id}-end.jpg`),await studio.capture(seed,pos,target,.95));
    console.log('Probed',shot.id);
  }
} finally { if(studio)await studio.close(); server.kill('SIGTERM'); }
