// Capture the built game through its public buttons, without importing game
// state or patching localStorage. Fix only the clock used to draw an applicant.
import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { preview } from 'vite';

const out=resolve(process.argv[2]||'docs/screens');
const cover=process.argv[2]?resolve(out,'preview.png'):resolve('public','preview.png');
await mkdir(out,{recursive:true});
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const baseURL=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
const errors=[];
const captured=new Set();
let browser;

async function start(seed,locale,poster=false) {
  const page=await browser.newPage({
    baseURL,locale,serviceWorkers:'block',reducedMotion:'reduce',
    hasTouch:!poster,isMobile:!poster,deviceScaleFactor:poster?1:2,
    viewport:poster?{width:1200,height:630}:{width:390,height:844},
  });
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',response=>{if(response.status()>=400) errors.push(response.url());});
  page.setDefaultTimeout(20000);
  await page.clock.setFixedTime(new Date(2**32*413+seed));
  await page.goto('./');
  await expect(page.locator('.j-intro')).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  return page;
}

async function shot(page,id) {
  if(captured.has(id)) return;
  await expect(page.locator('.j-alert')).toHaveCount(0);
  await page.screenshot({path:resolve(out,'journey-'+id+'.png'),animations:'disabled'});
  captured.add(id);
}

async function play(seed,locale,stops,spreads) {
  const page=await start(seed,locale);
  const control=id=>page.locator(`[data-action="journey-${id}"]`).first();
  if(locale==='en-US') await shot(page,'cover');
  await control('start').tap();
  // Keep the story stills on the same choices at any playback speed.
  await control('menu').tap();
  await page.locator('[data-action="journey-clock"][data-id="0"]').tap();
  await control('close').tap();
  for(let i=0;i<220;i++) {
    const key=await page.locator('[data-scene]').getAttribute('data-key');
    if(key==='end') break;
    if(stops[key]) await shot(page,stops[key]);
    if(stops.trip && key==='trip') {
      for(const [id,kind,frame] of [['enter','sighting','guest'],['photo','mixer'],['dataset','podium','podium']]) {
        await page.locator(`[data-action=journey-choose][data-id="${id}"]`).tap();
        await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene',kind);
        if(frame) await shot(page,frame);
      }
      await page.close();
      return;
    }
    const film=page.locator('.o-room');
    if(key==='prelim' && locale==='zh-CN' && !captured.has('question') && !await film.count()) {
      // Quick play leaves committee questions optional. Enter Room 214
      // for a still, then return to the same decision to keep this route.
      await page.locator('[data-action=oral-open]').tap();
      await film.locator('[data-action=oral-start]').tap();
      await shot(page,'question');
      await film.locator('[data-action=oral-pause]').tap();
      await film.locator('[data-action=oral-brief]').tap();
      await expect(film).toHaveCount(0);
    }
    if(await film.count()) {
      const kind=await film.getAttribute('data-oral');
      if(kind==='welcome') {
        await film.locator('[data-action=oral-brief]').tap();
      } else {
        const token=await film.locator('[data-turn]').getAttribute('data-turn');
        await film.locator('[data-action=oral-start]').tap();
        if(kind==='prelim' && locale==='zh-CN') await shot(page,'question');
        for(let q=0;q<(kind==='prelim'?3:2);q++)
          await film.locator(`.o-answer[data-index="${q+1}"]`).first().tap();
        await expect(page.locator(`[data-turn="${token}"]`)).toHaveCount(0);
        continue;
      }
    }
    if(key==='lab1' && locale==='zh-CN' && !stops.trip) {
      await control('agenda').tap();
      await control('today').tap();
      await page.locator('.j-day[data-day="6"]').tap();
      await expect(page.locator('.j-times button').first()).toBeDisabled();
      await shot(page,'calendar');
      await control('close').tap();
      await control('wallet').tap();
      await expect(page.locator('.j-pocket')).toBeVisible();
      await shot(page,'wallet');
      await control('close').tap();
    }
    if(key==='target' && locale==='zh-CN') {
      await control('inbox').tap();
      await page.locator('.j-app-fan [data-action=journey-feed]').tap();
      await expect(page.locator('.j-feed-card')).toHaveCount(5);
      await shot(page,'phone');
      await control('close').tap();
    }
    const next=key==='trip'?page.locator('[data-action=journey-choose][data-id=learn]'):control('choose');
    const token=await next.getAttribute('data-turn');
    await next.tap();
    await expect(page.locator(`[data-turn="${token}"]`)).toHaveCount(0);
  }
  await expect(page.locator('.j-yearbook')).toBeVisible();
  for(let i=0;i<12;i++) {
    const kind=await page.locator('.j-yearbook').getAttribute('data-sheet');
    if(spreads[kind]) await shot(page,spreads[kind]);
    if(kind==='market' && locale==='zh-CN') {
      await control('letters').tap();
      await expect(page.locator('.b-ranks')).toBeVisible();
      await shot(page,'references');
      await control('close').tap();
    }
    if(kind==='final') break;
    await page.locator('.b-next').tap();
  }
  for(const name of [...Object.values(stops),...Object.values(spreads)]) expect(captured.has(name),name).toBe(true);
  await page.close();
}

try {
  browser=await chromium.launch(process.env.PHD_CHROMIUM?{executablePath:process.env.PHD_CHROMIUM}:{channel:'chrome'});
  const title=await start(1,'en-US',true);
  // A social link preview has no live controls. Use the same scene, text and
  // typefaces as the landing page, leaving the buttons out of this image.
  await title.screenshot({path:cover,animations:'disabled',style:`
    .j-home .j-bar,.j-home .j-go,.j-home .j-byline {display:none!important}
    .j-home .j-content {padding:0 40px 0 14px}
    .j-home .j-intro .j-tagline {font-size:21px;margin:22px 0 0}
    .j-home .j-tagline .j-terms {font-size:17px;margin-top:17px}
    .j-home .j-intro h1 {font-size:65px}
    .j-home .j-kicker {font-size:16px}
  `});
  await title.close();
  await play(83,'en-US',{letters:'letters',friday0:'friday',lab1:'lab',zoom:'interview',proposal:'qual',photoExit:'welcome'},{work:'papers',time:'time'});
  await play(1,'zh-CN',{loop:'bus',shop:'rice',prelim:'prelim',defense:'defense'},{market:'market',life:'life'});
  await play(28,'zh-CN',{trip:'conference'},{});
  for(const name of ['phone','references','calendar','wallet','question','guest','podium']) expect(captured.has(name),name).toBe(true);
  expect(errors).toEqual([]);
  console.log(`Captured ${captured.size} screens and the link preview.`);
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await server.close();
}
