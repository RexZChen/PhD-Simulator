import { test, expect } from '@playwright/test';
import { readUntil } from '../reader-helpers.js';
import { openFeed } from './feed-helper.js';

test.use({isMobile:true,hasTouch:true});
const button=(page,key,id)=>page.locator(`[data-action="journey-${key}"]${id?'[data-id="'+id+'"]':''}`);
const read=page=>page.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);
async function open(page,s,lang) {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await button(page,'start').tap();
  await openFeed(page,button(page,'inbox'));
}

test('only the mail app shows the email, cost and reply on a short screen',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const s=readUntil(1,'course');
  await open(page,s,'en');
  const banner=page.locator('.j-feed-card').first();
  await expect(banner).toHaveAttribute('data-service','outlook');
  await expect(banner).toContainText('Email');
  await expect(page.locator('.j-feed')).not.toContainText(/piano|phishing|Stress −3/i);
  const report=button(page,'respond','piano');
  await expect(report).toHaveCount(0);
  await banner.tap();
  const lead=page.locator('.j-phone-app[data-service=outlook]');
  await expect(lead).toContainText(/piano/i);
  await expect(report).toBeInViewport({ratio:1});
  await expect(report).toContainText('Stress −3');
  await report.tap();
  await expect(lead.locator('.j-feed-response')).toBeFocused();
  await expect(lead.locator('.j-feed-receipt')).toBeInViewport();
  await expect(report).toHaveCount(0);
  await button(page,'close').tap();
  await expect(button(page,'inbox')).toContainText('All caught up');
  const next=await read(page);
  expect(next.player.hidden.stress).toBe(Math.max(0,s.player.hidden.stress-3));
  expect(next.journey.pages).toEqual(s.journey.pages);
  expect(next.rng).toEqual(s.rng);
});

test('one DM leads back to the same person in the planner, with no automatic booking',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const s=readUntil(1,'friday');
  await open(page,s,'zh');
  const banner=page.locator('.j-feed-card').first();
  await expect(banner).toHaveAttribute('data-service','slack');
  await expect(banner).toContainText('群聊消息');
  await banner.tap();
  const lead=page.locator('.j-phone-app[data-service=slack]');
  const message=lead.locator('.j-feed-ask');
  await expect(message).toBeInViewport({ratio:1});
  const question=await message.locator('small').innerText();
  await message.tap();
  await expect(page.locator('.j-feed-ask')).toHaveCount(0);
  await expect(lead.locator('.j-feed-reply p').first()).toHaveText(question);
  const peer=(await read(page)).journey.phone.threads.at(-1).peer;
  await button(page,'close').tap();
  await expect(button(page,'inbox')).toContainText('Overlook · 邮件');
  await expect(button(page,'inbox')).not.toContainText('钢琴');
  await openFeed(page,button(page,'inbox'));
  await expect(banner).toHaveAttribute('data-service','outlook');
  await expect(button(page,'respond','piano')).toHaveCount(0);
  await page.locator('.j-feed-card[data-service=slack]').tap();
  await expect(lead).toBeVisible();
  await lead.locator('.j-feed-coffee').tap();
  const task=button(page,'schedule','coffee');
  await expect(task).toHaveAttribute('data-ref',peer);
  const draft=await read(page);
  expect(draft.journey.agenda||[]).toEqual([]);
  expect(draft.rng).toBe(s.rng);
  await task.tap();
  expect((await read(page)).journey.agenda.at(-1)).toMatchObject({id:'coffee',ref:peer});
});

test('the fan banner opens the message, All lists only metadata, and the next unread app keeps its dot',async({page})=>{
  test.setTimeout(60_000);
  await page.setViewportSize({width:393,height:710});
  await open(page,readUntil(1,'friday'),'zh');
  const before=await read(page);
  await button(page,'close').tap();
  const dock=button(page,'inbox');
  await expect(dock).toContainText('LabChat · 群聊');
  await expect(dock.locator('b')).toHaveText('2');
  await dock.tap();
  const banner=page.locator('.f-notice');
  await expect(banner).toHaveAttribute('data-service','slack');
  await expect(banner).not.toContainText(/你被拉进了群|组会|钢琴/);
  await banner.tap();
  await expect(page.locator('.j-phone-app[data-service=slack] .pa-thread')).toBeVisible();
  await button(page,'phone-back').tap();
  await expect(page.locator('.f-launch[data-service=slack] i')).toHaveCount(0);
  await expect(page.locator('.f-launch[data-service=outlook] i')).toHaveCount(1);
  await expect(banner).toHaveAttribute('data-service','outlook');
  await button(page,'feed').tap();
  await expect(page.locator('.j-feed-card[data-unread]')).toHaveCount(1);
  await expect(page.locator('.j-feed')).not.toContainText(/钢琴|#general/);
  await page.locator('.j-feed-card[data-service=outlook]').tap();
  await expect(page.locator('.pa-mail .pa-note')).toContainText('钢琴');
  await button(page,'close').tap();
  await expect(dock).toContainText('暂无新消息');
  expect(await read(page)).toEqual(before);
});

test('notifications open the active thread, reviewer console or citation alert, with no automatic reply',async({page})=>{
  test.setTimeout(60_000);
  await page.setViewportSize({width:375,height:667});
  await open(page,readUntil(1,'target'),'en');
  const before=await read(page);
  const items=page.locator('.j-notices');
  await expect(items.locator('button')).toHaveCount(5);
  for(const [service,type,section,content] of [
    ['slack','Follow-up','.pa-callback','.pa-callback .j-feed-do'],
    ['openreview','Review invitation','.pa-tabs [data-id=reviewer][aria-pressed=true]','.pa-review [data-id=review]'],
    ['scholar','Citation alert','.pa-tabs [data-id=alerts][aria-pressed=true]','.pa-citation [data-id=share]'],
    ['linkedin','Network update','.pa-tabs [data-id=feed][aria-pressed=true]','.pa-post'],
    ['outlook','Email','.pa-tabs [data-id=inbox][aria-pressed=true]','.pa-mail .pa-note'],
  ]) {
    const row=items.locator('[data-service="'+service+'"]');
    await expect(row).toContainText(type);
    await expect(items.locator('.j-feed-do,.j-feed-receipt,.pa-thread,.j-feed-line')).toHaveCount(0);
    await row.tap();
    const app=page.locator('.j-phone-app[data-service="'+service+'"]');
    await expect(app.locator(section).first()).toBeVisible();
    await expect(app.locator(content).first()).toBeVisible();
    await button(page,'phone-back').tap();
    await expect(row).toBeFocused();
    await expect(row).not.toHaveAttribute('data-unread','');
  }
  expect(await read(page)).toEqual(before);
});
