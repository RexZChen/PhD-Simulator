// Optional silent recording of one real phone run for the release notes.
// npm run build && node scripts/capture-orals.mjs [output.mp4] [--check]
// Requires a local Chrome and ffmpeg with libx264. No recorder ships in the game.
import { chromium,expect } from '@playwright/test';
import { preview } from 'vite';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';

const check=process.argv.includes('--check');
const output=resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'public/room-214.mp4');
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const url=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
const fps=12;
let browser,encoder;
try {
  browser=await chromium.launch(process.env.PHD_CHROMIUM?{executablePath:process.env.PHD_CHROMIUM}:{channel:'chrome'});
  const page=await browser.newPage({locale:'zh-CN',hasTouch:true,isMobile:true,serviceWorkers:'block',
    viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  // Set only the draw date and the real-time playhead. All input goes to
  // public buttons. No seeds, judgments or answers are written to storage.
  const draw=2**32*413+1;
  await page.clock.install({time:new Date(draw-60000)});
  await page.clock.pauseAt(new Date(draw));
  await page.goto(url);
  await expect(page.locator('.j-intro')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  if(!check) encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','png',
    '-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','medium',
    '-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit']});
  const done=encoder && once(encoder,'close');
  let frame=0;
  async function record(n) {
    for(let i=0;i<n;i++) {
      if(encoder) {
        const png=await page.screenshot({type:'png'});
        if(!encoder.stdin.write(png)) await once(encoder.stdin,'drain');
      }
      const now=Math.round(1000*frame/fps);
      await page.clock.runFor(Math.round(1000*++frame/fps)-now);
    }
  }
  async function press(control) {
    await expect(control).toBeEnabled();
    const r=await control.boundingBox();
    await page.mouse.move(r.x+.7*r.width,r.y+r.height/2);
    await page.mouse.down();
    await record(3);
    await page.mouse.up();
    await page.mouse.move(0,0);
  }
  const action=id=>page.locator(`[data-action="${id}"]`).first();
  await action('journey-start').tap();
  // Full mode enters Room 214 for each exam, even with daily playback off.
  await action('journey-pace').tap();
  await action('journey-menu').tap();
  await page.locator('[data-action=journey-clock][data-id="0"]').tap();
  await action('journey-close').tap();
  for(const [key,replies] of [['prelim','hbb'],['proposal','bh'],['defense','bh']]) {
    for(let i=0;i<80 && !await page.locator('.o-room').count();i++) {
      const next=await page.locator('[data-scene=trip]').count()?
        page.locator('[data-action=journey-choose][data-id=learn]'):action('journey-choose');
      const token=await next.getAttribute('data-turn');
      await next.tap();
      // The clock is paused for recording. Give time-sliced decisions a
      // frame, then clear any paper film before touching the next question.
      await page.clock.runFor(90);
      await expect(page.locator(`[data-turn="${token}"]`)).toHaveCount(0);
      const skip=page.locator('.pf-film .pf-skip');
      if(await skip.count()) await skip.tap();
    }
    await expect(page.locator('.o-room')).toHaveAttribute('data-oral',key);
    console.log(`${key} at frame ${frame}`);
    await record(59);
    await press(action('oral-start'));
    for(const id of replies) {
      await expect(page.locator('.o-stage')).toHaveAttribute('data-step','ask');
      await record(30);
      await press(page.locator(`.o-answer[data-id="${id}"]`));
    }
    if(key!=='defense') {
      await expect(page.locator('.o-ink')).toBeVisible();
      await record(17);
    }
  }
  await expect(page.locator('[data-scene=corridor]')).toBeVisible();
  await record(36);
  expect(errors).toEqual([]);
  if(encoder) {
    encoder.stdin.end();
    const [code]=await done;
    if(code) throw Error('Video encoding failed');
  }
  console.log(`${frame} frames · ${(frame/fps).toFixed(1)} seconds · ${check?'check':output}`);
} finally {
  encoder?.stdin.end();
  await browser?.close();
  server.httpServer.closeAllConnections();
  await server.close();
}
