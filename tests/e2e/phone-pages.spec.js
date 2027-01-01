import { test,expect } from '@playwright/test';
import { readUntil } from '../reader-helpers.js';
import { myProfile } from '../../src/engine/scholar.js';
import { openFeed } from './feed-helper.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:320,height:568}});
const act=(page,key)=>page.locator(`[data-action="journey-${key}"]`);
const launch=(page,id)=>page.locator(`.j-app-dock [data-service="${id}"]`);
const run=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);

async function open(page,s,lang='zh') {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:false,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await act(page,'start').tap();
  await openFeed(page);
}

test('app icons open full pages, restore focus and sort real papers without moving the story',async({page})=>{
  test.setTimeout(60_000);
  const s=readUntil(1,'target');
  await open(page,s);
  const before=await run(page);
  const dialog=page.locator('.j-phone-app [role=dialog]');
  for(const id of ['outlook','slack','openreview','linkedin','scholar']) {
    await expect(launch(page,id)).toBeInViewport({ratio:1});
    await launch(page,id).tap();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS('animation-name','j-app-open');
    await expect(page.locator('.j-shade')).toHaveCount(0);
    expect(await dialog.boundingBox()).toEqual({x:0,y:0,width:320,height:568});
    expect(await dialog.evaluate(el=>[el,el.querySelector('.pa-scroll')].every(e=>e.scrollWidth<=e.clientWidth))).toBe(true);
    if(id==='scholar') {
      const me=myProfile(s);
      await expect(dialog.locator('.pa-metrics b').first()).toHaveText(String(me.total));
      await expect(dialog.locator('.pa-paper:not(.pa-head)')).toHaveCount(me.papers.length);
      await dialog.locator('[data-id=year]').tap();
      await expect(dialog).toHaveCSS('animation-name','none');
      await expect(dialog.locator('.pa-paper:not(.pa-head)>span:last-child').first())
        .toHaveText(String(Math.max(...me.papers.map(p=>p.year))));
      await dialog.locator('.pa-article summary').first().tap();
      await expect(dialog.locator('.pa-article[open]')).toContainText('我的投稿记录');
      await page.setViewportSize({width:1024,height:690});
      expect(await dialog.boundingBox()).toEqual({x:0,y:0,width:1024,height:690});
    } else {
      const thread=dialog.locator('.pa-group').first();
      const opened=await thread.evaluate(el=>el.open);
      await thread.locator(':scope>summary').tap();
      await expect(thread).toHaveJSProperty('open',!opened);
    }
    await page.keyboard.press('Escape');
    await expect(launch(page,id)).toBeFocused();
  }
  expect(await run(page)).toEqual(before);
});

test('sealed decisions stay private and responding inside the app is a single saved choice',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const s=readUntil(1,'paper');
  await open(page,s,'en');
  await expect(act(page,'phone')).toHaveCount(1);
  await launch(page,'openreview').tap();
  const dialog=page.locator('.j-phone-app [role=dialog]');
  await expect(dialog).toHaveCSS('animation-name','none');
  await expect(dialog).not.toContainText(/Accepted|Rejected|Reviewer \d|Scholar/i);
  const wish=dialog.locator('[data-id=pray]');
  await wish.tap();
  await expect(wish).toHaveCount(0);
  await expect(dialog.locator('.j-feed-response')).toBeFocused();
  await expect(page.locator('.j-feed-receipt')).toContainText('breath');
  await act(page,'phone-back').tap();
  await expect(page.locator('.j-feed-receipt')).toHaveCount(0);
  await expect(page.locator('.j-feed-card')).toContainText('Unopened');
  await act(page,'close').tap();
  await expect(page.locator('[data-scene=paper]')).toBeVisible();
  const after=await run(page);
  expect(after.journey.phone.actions.at(-1)).toMatchObject({service:'openreview',id:'pray'});
  expect(after.journey.pages).toEqual(s.journey.pages);
  expect(after.projects).toEqual(s.projects);
});
