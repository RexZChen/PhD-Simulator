import { test,expect } from '@playwright/test';
import { schoolsZh } from '../../src/i18n/zh/schools.js';

const action=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id?'[data-id="'+id+'"]':''}`);
const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {shortlist}=await import('/src/engine/story.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  const route=s.journey.pages.find(x=>x.kind==='route')?.choice;
  return {pages:s.journey.pages,cash:s.player.stats.money,
    target:shortlist(s,route).map(x=>[x.school.id,x.school.name]),
    filed:s.applications.map(x=>x.schoolId),opened:s.applications.some(x=>x.opened)};
});
const fits=async page=>expect(await page.locator('.reader,.j-folder-list,.j-folder-list li,.j-auto-apply,.j-choices,.j-prose,.j-choice')
  .evaluateAll(items=>items.every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);

for(const [width,height,lang,manual] of [[320,568,'zh',false],[568,320,'en',true],[390,844,'zh',true],[1280,800,'en',false]]) {
  test.describe(`Collect the application file at ${width}px`,()=>{
    test.use({viewport:{width,height},locale:lang==='zh'?'zh-CN':'en-US',isMobile:width<900,hasTouch:true});
    test('four choices precede the fee and the cat, and the six previewed schools actually receive the applications',async({page})=>{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.clock.setFixedTime(new Date(2**32*413+11));
      await page.goto('/');
      await action(page,'start').tap();
      const cat=action(page,'auto-apply');
      const list=page.locator('.j-folder-list');
      const before=await read(page);
      for(const [kind,id,count] of [['motivation','build',0],['temper','demo',0],['temper','user',0],['cv','shipped',0],['statement','specific',1],['writer','rec-0',2],['route','topic',3]]) {
        await expect(page.locator(`[data-scene=${kind}]`)).toBeVisible();
        const note=page.locator('.j-dinner-note');
        if(kind==='motivation') {
          await expect(note).toBeInViewport({ratio:.99});
          await expect(note).toContainText(lang==='zh'?'可能会改变后面的故事':'can shape the story');
        } else await expect(note).toHaveCount(0);
        await expect(cat).toHaveCount(0);
        await expect(list.locator('li.complete')).toHaveCount(count);
        await expect(list.locator('li[aria-current]')).toHaveCount(Number(!['motivation','temper'].includes(kind)));
        if(kind==='cv') {
          await expect(page.locator('.j-trait-card')).toContainText(lang==='zh'?'给同门试用':'prototype');
          await expect(action(page,'choose','proof')).toHaveCount(0);
        }
        await fits(page);
        await action(page,'choose',id).tap();
      }
      await expect(page.locator('[data-scene=filing]')).toBeVisible();
      const ready=await read(page);
      expect(ready.cash).toBe(before.cash);
      expect(ready.filed).toHaveLength(0);
      expect(ready.pages.every(p=>!p.delegated)).toBeTruthy();
      await page.reload();
      await action(page,'start').tap();
      await expect(list.locator('li.complete')).toHaveCount(4);
      await expect(page.locator('[data-scene=filing] .j-prose p')).toHaveText(ready.target.map(([,name])=>lang==='zh'?schoolsZh[name]:name));
      await expect(cat).toBeInViewport({ratio:1});
      await expect(cat).toContainText('$615');
      await expect(action(page,'choose','send')).toBeVisible();
      await fits(page);
      if(manual) {
        await action(page,'choose','send').tap();
        await expect(page.locator('[data-scene=interviewPrep]')).toBeVisible();
        await expect(page.locator('.j-receipt')).toContainText('$615');
        await expect(cat).not.toContainText('$');
      }
      await cat.tap();
      await expect(page.locator('[data-scene=letters]')).toBeVisible();
      const sealed=await read(page);
      expect(sealed.filed).toEqual(ready.target.map(x=>x[0]));
      expect(sealed.opened).toBe(false);
      expect(sealed.cash).toBe(before.cash-615);
      const filedAt=sealed.pages.findIndex(p=>p.kind==='filing');
      expect(filedAt).toBe(7);
      expect(!!sealed.pages[filedAt].delegated).toBe(!manual);
      expect(sealed.pages[filedAt].paid).toBe(615);
      expect(sealed.pages.slice(filedAt+1).every(p=>p.delegated)).toBeTruthy();
      expect(errors).toEqual([]);
    });
  });
}
test('a fresh life changes dinner even at the same table, a reload keeps both replies',async({page})=>{
  await page.clock.setFixedTime(new Date(2**32*413+7));
  await page.goto('/');
  await action(page,'start').click();
  const prose=page.locator('.j-prose');
  const first=await prose.innerText();
  const applicant=await page.locator('#j-title').innerText();
  await action(page,'menu').click();
  await action(page,'new').click();
  await action(page,'confirm').click();
  await expect(page.locator('#j-title')).toHaveText(applicant);
  await expect(prose).not.toHaveText(first);
  await action(page,'choose','build').click();
  await action(page,'choose','demo').click();
  const last=await prose.innerText();
  await page.reload();
  await action(page,'start').click();
  await expect(prose).toHaveText(last);
  expect((await read(page)).pages.map(p=>p.choice)).toEqual(['build','demo']);
  await fits(page);
});
