// Optional real-time phone recording. npm run build && node scripts/capture-fieldwork.mjs [output.mp4]
// Requires local Chrome and ffmpeg with libx264. Replay draw 1 to badge pickup,
// then record taps in the built app, capturing only the game’s audio.
import {chromium,expect} from '@playwright/test';
import {writeFile,mkdtemp,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {preview} from 'vite';
import {readUntil} from '../tests/reader-helpers.js';
import {emptyMeta,saveRun} from '../src/engine/save.js';
const output=resolve(process.argv[2]||'public/poster-tube.mp4');
const directory=await mkdtemp(join(tmpdir(),'phdsim-record-'));
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const baseURL='http://127.0.0.1:'+server.httpServer.address().port+'/PhD-Simulator/';
let browser;
try {
  browser=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling']});
  const page=await browser.newPage({
    baseURL,locale:'zh-CN',hasTouch:true,isMobile:true,
    viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',
  });
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(5800);
  let value;
  const store={getItem:()=>null,setItem:(key,v)=>{value=[key,v]}};
  const s=readUntil(1,'trip'),meta=emptyMeta();
  Object.assign(meta.settings,{lang:'zh',sound:true});
  expect(saveRun(store,s,meta).error).toBeFalsy();
  await page.addInitScript(entry=>{
    localStorage.setItem(...entry);
    // Mirror only the game's Web Audio output. No camera, microphone or OS audio.
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args){
      if(destination===this.context.destination) {
        if(!window.tapeline) {
          const bus=this.context.createMediaStreamDestination(), list=[];
          const rec=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:128000});
          rec.ondataavailable=ev=>list.push(ev.data);
          const file=new Promise(resolve=>{
            rec.onstop=()=>{
              const r=new FileReader();
              r.onload=()=>resolve(r.result.split(',')[1]);
              r.readAsDataURL(new Blob(list));
            };
          });
          window.tapeline={rec,bus,file,start:performance.now()};
          rec.start();
        }
        connect.call(this,window.tapeline.bus,...args);
      }
      return connect.call(this,destination,...args);
    };
  },value);
  await page.goto('./');
  const tap=(name,id)=>page.locator('[data-action="journey-'+name+'"]'+(id?'[data-id="'+id+'"]':'')).first().tap();
  const choose=id=>tap('choose',id);
  const scene=kind=>expect(page.locator('[data-scene]')).toHaveAttribute('data-scene',kind);
  await expect(page.locator('.j-intro')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const cdp=await page.context().newCDPSession(page);
  const timeline=[];
  const frame=async()=>{
    const [ts,data]=await Promise.all([
      length(),
      cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false}),
    ]);
    const f='f'+String(timeline.length).padStart(4,'0')+'.png';
    await writeFile(directory+'/'+f,Buffer.from(data.data,'base64'));
    timeline.push([f,ts]);
  };
  const length=()=>page.evaluate(()=>performance.now()-window.tapeline.start);
  const hold=async (seconds,kind)=>{
    if(kind) await scene(kind);
    console.log(((await length())/1000).toFixed(2),timeline.length,await page.locator('#j-title').textContent());
    while(true) {
      await frame();
      const last=timeline.at(-1)[1];
      if(last>=seconds*1000) break;
      const wait=Math.floor(1000/12-((await length())-last));
      if(wait>0) await delay(wait);
    }
  };
  await tap('start');
  await hold(3.75,'trip');
  await choose('enter');
  await hold(7.5,'sighting');
  await choose('photo');
  await hold(11.25,'mixer');
  await page.locator('.conf-pass').tap();
  await page.locator('.conf-snap').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
  await hold(14.5);
  await tap('close');
  await hold(17.2,'mixer');
  await choose('dataset');
  await hold(21.3,'podium');
  await choose('demo');
  await hold(25.3,'floor');
  await choose('credit');
  await hold(28.7,'term');
  await choose('workshop');
  await hold(32.4,'groceries');
  await choose('listen');
  await hold(37.1,'byline');
  await choose('yes');
  await hold(40.4,'pushback');
  const raw=await page.evaluate(async()=>{window.tapeline.rec.stop();return await window.tapeline.file});
  await writeFile(directory+'/audio.webm',Buffer.from(raw,'base64'));
  expect(errors).toEqual([]);
  const manifest=timeline.map(([f,ts],i)=>'file '+f+'\nduration '+((timeline[i+1]?.[1]??ts+85)-(i===0?0:ts))/1000);
  await writeFile(directory+'/frames.txt',manifest.join('\n')+'\n');
  execFileSync('ffmpeg',[
    '-v','error','-f','concat','-safe','0','-i','frames.txt','-i','audio.webm','-t','40.4',
    '-vf','fps=24,format=yuv420p,fade=t=in:st=0:d=0.15,fade=t=out:st=39.85:d=0.55',
    '-af','highpass=f=45,volume=12dB,alimiter=limit=0.85,afade=t=out:st=39.75:d=0.65',
    '-c:v','libx264','-preset','medium','-crf','20','-c:a','aac','-b:a','112k',
    '-movflags','+faststart','-y',output,
  ],{cwd:directory,stdio:'inherit'});
  console.log(timeline.length+' frames · 40.4 seconds · '+output);
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await server.close();
  await rm(directory,{force:true,recursive:true});
}
