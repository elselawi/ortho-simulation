import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { openStudio } from '../video-tools/lib/studio.mjs';
const id='micro-eyelet-incisor-derotation';
const out=`recordings/${id}/qa`; mkdirSync(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--port','5197','--strictPort'],{stdio:'ignore'});
let studio;
try {
 for(let i=0;i<60;i++){try{if((await fetch('http://localhost:5197')).ok)break;}catch{} await new Promise(r=>setTimeout(r,250));}
 studio=await openStudio({baseUrl:'http://localhost:5197',scenarioId:id,width:1080,height:1920});
 const stages=await studio.stageTable();
 const specs=[['problem',0,0,'lowerOcclusal'],['eyelet',1,1,'lowerOcclusal'],['eyelet-front',1,1,'frontal'],['active',2,1,'lowerOcclusal'],['middle',3,3,'lowerOcclusal'],['aligned',3,5.9,'lowerOcclusal'],['passive',4,1.9,'frontal'],['active-quarter',2,0.2,'threeQuarterLeft'],['aligned-quarter',3,5.9,'threeQuarterLeft']];
 for(const [name,stage,at,preset] of specs){
 await studio.setDisplay({forces:false,roots:false,gingiva:100,wisdom:false,brackets:true,wires:true,labels:false,theme:'studio',separation:8});
 await studio.setPreset(preset);
 const t=stages[stage].startTime+at;
 await studio.page.evaluate(t=>window.__ORTHO_SIM__.scenarioEngine.seekTime(t,false),t);
 const cam={preset,focus:['43','42','41','31','32','33'],margin:0.86,centerY:0.46,orbit:[0,0],zoom:[1,1]};
 const f=await studio.framing(cam);const target=f.from.target; const position=target.map((v,i)=>v+f.from.dir[i]*f.from.dist);
 writeFileSync(`${out}/${name}.jpg`,await studio.capture(t,position,target,0.95));console.log(name,t);
 }
}finally{if(studio)await studio.close();server.kill();}
