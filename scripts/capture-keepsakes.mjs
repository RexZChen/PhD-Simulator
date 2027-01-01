// Phone footage from one student's actual save points. Film cuts omit
// uneventful months. Pointer rings are for the recording, not game UI.
// npm run build && node scripts/capture-keepsakes.mjs [output.mp4] [--check] [--stills] [--tour|--errands]
import { chromium,expect } from '@playwright/test';
import { preview } from 'vite';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { newJourney } from '../src/engine/journey.js';
import { prepareRun } from '../src/engine/game.js';
import { drawApplicant } from '../src/engine/state.js';
import { emptyMeta,SAVE_KEY,saveRun } from '../src/engine/save.js';
import { pick,scene } from '../tests/reader-helpers.js';
import { trialStorage } from '../src/dev/chapters.js';

const stills=process.argv.includes('--stills');
const check=stills || process.argv.includes('--check');
const errands=process.argv.includes('--errands');
const tour=errands?await import('./campus-errands.mjs'):
  process.argv.includes('--tour') && await import('./campus-tour.mjs');
const out=resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||(errands?'public/campus-errands.mp4':
  tour?'public/campus-local.mp4':'public/campus-air.mp4'));
const seed=tour && !errands?3:10,fps=18;
const marks={};
let s=newJourney(prepareRun(drawApplicant(seed)));
if(tour) Object.assign(marks,tour.chapters(s));
else for(let i=0;i<165;i++) {
  const m=scene(s);
  marks[m.key]??=s;
  marks[m.kind]??=s;
  if(m.kind==='end') break;
  const choice=(m.kind==='holiday' && m.options.find(x=>x.id==='short')) ||
    m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail) || m.options[0];
  s=pick(s,choice.id);
}
expect(tour && !errands?marks.offer:marks.end).toBeTruthy();
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const url=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
const errors=[];
let browser,encoder,page,frame=0;

try {
  browser=await chromium.launch(process.env.PHD_CHROMIUM?{executablePath:process.env.PHD_CHROMIUM}:{channel:'chrome'});
  if(!check) encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','png',
    '-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast',
    '-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']});
  const done=encoder && once(encoder,'close');
  const control=(name,id)=>page.locator(`[data-action="journey-${name}"]`+
    (id==null?'':`[data-id="${id}"]`)).first();
  const chapter=async key=>{
    if(page) await page.close();
    const meta=emptyMeta(),store=trialStorage();
    Object.assign(meta.settings,{lang:'zh',sound:false,daySpeed:1});
    if(key) {
      expect(marks[key]?.journey?.pages).toBeDefined();
      expect(saveRun(store,marks[key],meta).error).toBeFalsy();
    }
    const opts={locale:'zh-CN',hasTouch:true,isMobile:true,serviceWorkers:'block',
      viewport:{width:390,height:844},deviceScaleFactor:check?1:2,reducedMotion:'no-preference'};
    page=await browser.newPage(opts);
    // Seed this chapter in the same document the game reads. In particular,
    // a fresh applicant and a late save can share a seed, so check the page
    // count below as well as the seed before capturing any frames.
    if(key) await page.addInitScript(({name,value})=>{
      if(window===window.top) localStorage.setItem(name,value);
    },{name:SAVE_KEY,value:store.getItem(SAVE_KEY)});
    page.on('pageerror',err=>errors.push(err.message));
    const when=2**32*413+seed;
    await page.clock.install({time:new Date(when-60000)});
    await page.clock.pauseAt(new Date(when));
    await page.goto(url);
    await control(key==='end'?'last':'start').tap();
    await page.evaluate(()=>document.fonts.ready);
    const loaded=await page.evaluate(k=>{
      const run=JSON.parse(localStorage.getItem(k)).run;
      return [run.seed,run.journey.pages.length];
    },SAVE_KEY);
    expect(loaded).toEqual([seed,key?marks[key].journey.pages.length:0]);
    console.log((frame/fps).toFixed(2),key||'opening');
  };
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
  async function still(name) {
    if(!stills) return;
    await page.evaluate(()=>document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).forEach(a=>a.finish()));
    await page.screenshot({path:resolve('docs/screens/'+name+'.png')});
  }
  async function ring(point) {
    await page.evaluate(pt=>{
      const pulse=document.getElementById('tap-ring')||document.createElement('i');
      if(!pt) {pulse.remove();return;}
      pulse.id='tap-ring';
      pulse.style.cssText=`position:fixed;pointer-events:none;z-index:2147483647;
        border:3px solid white;border-radius:50%;box-shadow:0 0 0 2px #122541a8;
        width:30px;height:30px;background:#a0ffe92b;left:${pt.x-15}px;top:${pt.y-15}px`;
      const parent=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
      parent.append(pulse);
      const b=pulse.getBoundingClientRect();
      pulse.style.translate=`${pt.x-b.x-b.width/2}px ${pt.y-b.y-b.height/2}px`;
    },point);
  }
  const tap=(name,id,hold)=>touch(control(name,id),hold);
  async function touch(node,hold) {
    await expect(node).toBeEnabled();
    await node.scrollIntoViewIfNeeded();
    const box=await node.boundingBox();
    const x=Math.round(box.x+box.width*.53),y=Math.round(box.y+box.height*.52);
    await ring({x,y});await shoot(4);await ring(null);
    await page.touchscreen.tap(x,y);
    await shoot(hold);
  }

  if(tour) await tour.record({chapter,shoot,still,tap,ring,touch,get page(){return page;}});
  else await keepsakes();

  async function keepsakes() {
    await chapter();
    await expect(page.locator('dialog.reel-photo')).toBeVisible();
    await shoot(133);
    await still('booth');
    await shoot(40);
    await expect(control('bio')).toBeVisible();
    await chapter('cv');
    await shoot(14);
    await tap('choose','record',30);
    await expect(page.locator('[data-scene=statement]')).toBeVisible();

    await chapter('lab1');
    await control('choose','check').tap();
    await expect(page.locator('.v-camera')).toBeVisible();
    await shoot(12);
    await tap('wallet',null,12);
    await tap('buy','bowl',12);
    await control('close').tap();
    await expect(page.locator('[data-activity=bowl]')).toBeVisible();
    await shoot(48);

    await chapter('submit');
    await shoot(14);
    await tap('choose','chill',18);
    // Selecting CHIll leaves Labor Day unresolved. The upload is still pending.
    await expect(page.locator('[data-scene=deadline]')).toBeVisible();
    await tap('choose','work',9);
    await expect(page.locator('.cut-in[data-cut=submit]')).toBeAttached();
    await shoot(23);

    await chapter('paper');
    const face=page.locator('.sc-face');
    await expect(face).toBeVisible();
    await shoot(19);
    const foil=await face.boundingBox();
    for(let i=0;i<24;i++) {
      const x=foil.x+foil.width*(.12+i*.034);
      const y=foil.y+foil.height*(.5+.09*Math.sin(i/2));
      await ring({x,y});
      await page.mouse.move(x,y);
      if(!i) await page.mouse.down();
      await shoot(1);
      if(i===9) await still('foil');
    }
    await ring(null);await page.mouse.up();
    await expect(page.locator('.sc-done')).toHaveAttribute('data-hit','yes');
    await shoot(49);

    for(const [key,id,kind] of [['boarding','fly','trip'],['holiday','short','home']]) {
      await chapter(key);
      await shoot(19);
      await tap('choose',id,6);
      await expect(page.locator('dialog.reel-flight')).toHaveAttribute('data-route',kind);
      if(kind==='trip') {
        await shoot(10);
        const airport=page.locator('.air-code[data-reel=departure]');
        await airport.tap();
        await expect(page.locator('.air-detail')).toContainText('佩恩');
        await shoot(34);
        await airport.tap();
        await shoot(76);
      } else await shoot(86);
      if(kind==='home') await still('air-home');
      await shoot(21);
      await expect(page.locator('dialog.reel-flight')).toHaveCount(0);
    }

    await chapter('end');
    for(let i=0;i<12 && !await page.locator('[data-sheet=atlas]').count();i++) await page.locator('.b-next').tap();
    await expect(page.locator('.b-flight')).toBeVisible();
    await shoot(146);
    await still('campus-atlas');
    await tap('atlas',null,18);
    await expect(page.locator('.xa-atlas')).toContainText('探亲');
    await still('campus-passport');
    await shoot(35);
  }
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
