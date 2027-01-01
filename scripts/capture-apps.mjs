// The same seven unlocks a player can earn. No save edits or synthetic receipts.
// npm run build && node scripts/capture-apps.mjs [output directory]
import { chromium,expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { emptyMeta,SAVE_KEY,saveRun } from '../src/engine/save.js';
import { trialStorage } from '../src/dev/chapters.js';
import { readUntil } from '../tests/reader-helpers.js';
import { sevenApps } from '../tests/app-shelf-helpers.js';

const out=resolve(process.argv[2]||'docs/screens');
await mkdir(out,{recursive:true});
const run=sevenApps(),store=trialStorage(),meta=emptyMeta();
Object.assign(meta.settings,{lang:'zh',sound:false});
expect(saveRun(store,run,meta).error).toBeFalsy();
const server=await preview({logLevel:'error',preview:{host:'127.0.0.1',port:0}});
const url=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
let browser;
try {
  browser=await chromium.launch({executablePath:process.env.PHD_CHROMIUM||undefined});
  const launch=()=>browser.newPage({locale:'zh-CN',hasTouch:true,isMobile:true,serviceWorkers:'block',
    viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce',
    storageState:{cookies:[],origins:[{origin:new URL(url).origin,
      localStorage:[{name:SAVE_KEY,value:store.getItem(SAVE_KEY)}]}]}});
  let page=await launch();
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const shot=async id=>{
    await expect(page.locator('.j-alert')).toHaveCount(0);
    await page.screenshot({path:resolve(out,'campus-'+id+'.png'),animations:'disabled'});
  };
  await page.goto(url);
  await page.locator('[data-action=journey-start]').tap();
  await page.locator('[data-dock-anchor]').tap();
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.f-launch')).toHaveCount(12);
  await shot('apps');
  for(const key of ['car','pet','life','trip','bin','dash','patent']) {
    await page.locator(`.f-launch[data-service=${key}]`).tap();
    await expect(page.locator(`.j-extra-app[data-service=${key}]`)).toBeVisible();
    if(key==='pet') await page.locator('[data-touch=draft]').tap();
    await shot(key);
    await page.locator('[data-action=journey-phone-back]').tap();
  }
  await page.close();
  expect(saveRun(store,readUntil(run,'end'),meta).error).toBeFalsy();
  page=await launch();
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(url);
  await page.locator('[data-action=journey-last]').tap();
  await page.evaluate(()=>document.fonts.ready);
  for(let i=0;i<12;i++) {
    if(await page.locator('[data-sheet=atlas]').count()) break;
    await page.locator('.b-next').tap();
  }
  await expect(page.locator('[data-sheet=atlas]')).toBeVisible();
  await shot('atlas');
  await page.locator('[data-action=journey-atlas]').tap();
  await expect(page.locator('.xa-atlas[open]')).toBeVisible();
  await shot('passport');
  expect(errors).toEqual([]);
  console.log('Captured the launcher, seven unlocked apps and the end-of-run travel log.');
} finally {
  await browser?.close();
  server.httpServer.closeAllConnections();
  await server.close();
}
