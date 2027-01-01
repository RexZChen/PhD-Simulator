// A silent phone playthrough for the release notes. The starting bookmark
// is earned through the real application. All schedule edits are public taps.
// npm run build && node scripts/capture-campus.mjs [output.mp4] [--check]
import { chromium,expect } from '@playwright/test';
import { preview } from 'vite';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { emptyMeta,SAVE_KEY,saveRun } from '../src/engine/save.js';
import { readUntil } from '../tests/reader-helpers.js';
import { trialStorage } from '../src/dev/chapters.js';

const check=process.argv.includes('--check');
const out=resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'public/campus-days.mp4');
const s=readUntil(newJourney(prepareRun(drawApplicant(1))),'lab1');
const meta=emptyMeta(),store=trialStorage();
Object.assign(meta.settings,{lang:'zh',sound:false,daySpeed:2});
expect(saveRun(store,s,meta).error).toBeFalsy();
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const url=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
const fps=12;
let browser,encoder;
try {
  browser=await chromium.launch(process.env.PHD_CHROMIUM?{executablePath:process.env.PHD_CHROMIUM}:{channel:'chrome'});
  const page=await browser.newPage({locale:'zh-CN',hasTouch:true,isMobile:true,serviceWorkers:'block',
    viewport:{width:390,height:844},deviceScaleFactor:check?1:2,reducedMotion:'no-preference',
    storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:SAVE_KEY,value:store.getItem(SAVE_KEY)}]}]}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const when=Date.UTC(2028,8,1,8);
  await page.clock.install({time:new Date(when-60000)});
  await page.clock.pauseAt(new Date(when));
  await page.goto(url);
  const control=(name,id)=>page.locator(`[data-action="journey-${name}"]`+
    (id==null?'':`[data-id="${id}"]`)).first();
  await control('start').tap();
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('[data-key="lab1"]')).toBeVisible();

  if(!check) encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','png',
    '-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast',
    '-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
  const done=encoder && once(encoder,'close');
  let frame=0;
  async function shoot(count) {
    for(let i=0;i<count;i++) {
      if(encoder) {
        const png=await page.screenshot({type:'png'});
        if(!encoder.stdin.write(png)) await once(encoder.stdin,'drain');
      }
      const now=Math.round(1000*frame/fps);
      await page.clock.runFor(Math.round(1000*++frame/fps)-now);
    }
  }
  async function touch(node,hold=9) {
    await expect(node).toBeEnabled();
    await node.scrollIntoViewIfNeeded();
    const box=await node.boundingBox();
    const x=Math.round(box.x+box.width*.53),y=Math.round(box.y+box.height*.52);
    // Display the contact point in the recording. It has no input handlers.
    await page.evaluate(({x,y})=>{
      const pulse=document.createElement('i');
      pulse.id='touch-dot';
      pulse.style.cssText=`position:fixed;pointer-events:none;z-index:2147483647;
        border:3px solid white;border-radius:50%;box-shadow:0 0 0 2px #122541a8;
        width:30px;height:30px;background:#a0ffe92b;left:${x-15}px;top:${y-15}px`;
      document.body.append(pulse);
    },{x,y});
    await shoot(3);
    await page.evaluate(()=>document.getElementById('touch-dot').remove());
    await page.touchscreen.tap(x,y);
    await shoot(hold);
  }

  await shoot(19);
  await touch(control('choose','check'),19);
  const camera=page.locator('.v-camera canvas');
  await expect(camera).toHaveAttribute('data-movie','study');
  await touch(control('agenda'));
  await touch(page.locator('.cal-mode [data-view=day]'));
  for(const [slot,id] of [[0,'shift'],[1,'paper'],[2,'friend']]) {
    const time=page.locator(`.j-times button[data-slot="${slot}"]`);
    if(!await control('schedule',id).isVisible() || await time.getAttribute('aria-pressed')!=='true')
      await touch(time);
    await touch(control('schedule',id));
    await expect(page.locator('.j-set')).toBeVisible();
  }
  await touch(page.locator('.cal-mode [data-view=week]'),21);
  await touch(control('tool','wallet'),17);
  await touch(control('buy','bowl'),14);
  await touch(control('close'),1);

  const scenes=new Set();
  for(let i=0;i<fps*26 && await camera.count();i++) {
    const {activity,sequence,movie}=await camera.evaluate(c=>({...c.dataset}));
    const key=[sequence,activity||movie].join('/');
    if(!scenes.has(key)) console.log((frame/fps).toFixed(2),key);
    scenes.add(key);
    if(key==='result/friend') break;
    await shoot(1);
  }
  for(const id of ['purchase/bowl','plan/shift','plan/paper','plan/friend']) expect(scenes.has(id),id).toBe(true);
  await shoot(9);
  await touch(control('inbox'),21);
  await touch(page.locator('.f-launch[data-service=slack]'),21);
  await touch(control('phone-back'),16);
  await touch(control('inbox'),6);
  await touch(control('skip'),15);
  await expect(page.locator('[data-key=course]')).toBeVisible();
  await touch(control('timeline'),30);
  await expect(page.locator('.d-sheet li[data-kind=prelim]')).toBeVisible();
  await touch(control('close'),20);
  expect(errors).toEqual([]);
  if(encoder) {
    encoder.stdin.end();
    expect((await done)[0]).toBe(0);
  }
  console.log(`${frame} frames, ${(frame/fps).toFixed(2)} seconds`);
} finally {
  if(encoder && !encoder.stdin.writableEnded) encoder.stdin.end();
  await browser?.close();
  await server.close();
}
