import { test,expect } from '@playwright/test';

const button=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id?'[data-id="'+id+'"]':''}`);
const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {seed:s.seed,cash:s.player.stats.money,pace:s.journey.pace,pages:s.journey.pages,
    applications:s.applications.map(a=>[a.schoolId,a.status,a.funding]),opened:s.applications.filter(a=>a.opened).length};
});

async function begin(page,seed) {
  await page.goto('/');
  // Existing bookmarks still begin with the old priority question, and
  // still allow delegating the statement and recommendation together.
  await page.evaluate(async seed=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const s=enterJourney(prepareRun(drawApplicant(seed)),'quick');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:navigator.language.startsWith('zh')?'zh':'en',sound:false,quiet:true});
    const saved=saveRun(localStorage,s,meta);
    if(saved.error) throw Error(saved.error);
  },seed);
  await page.reload();
  await button(page,'start').tap();
  await expect(page.locator('[data-scene=route]')).toBeVisible();
  await expect(button(page,'auto-apply')).toHaveCount(0);
  await button(page,'choose','topic').tap();
  await expect(page.locator('[data-scene=statement]')).toBeVisible();
}

for(const [width,height,locale] of [[320,568,'en-US'],[390,844,'zh-CN'],[568,320,'zh-CN'],[1440,900,'en-US']]) {
  test.describe(`Delegating admissions at ${width}×${height}`,()=>{
    test.use({viewport:{width,height},locale,isMobile:width<900,hasTouch:true});
    test('one tap files and interviews, then the same sealed mail is waiting after a reload',async({page})=>{
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await begin(page,11);
      const before=await read(page);
      expect(before.seed).toBe(11);
      expect(before.pace).toBe('quick');
      const pass=button(page,'auto-apply');
      await expect(pass).toBeInViewport({ratio:1});
      await expect(pass).toContainText(locale==='zh-CN'?'费用最多 $615':'Up to $615');
      await expect(button(page,'choose')).toHaveCount(3);
      expect(await pass.evaluate(e=>e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      expect(await page.locator('.reader,.j-application,.j-auto-apply').evaluateAll(elements=>
        elements.every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);
      await pass.tap();
      await expect(page.locator('[data-scene=letters]')).toBeVisible();
      await expect(pass).toHaveCount(0);
      const sealed=await read(page);
      expect(sealed.opened).toBe(0);
      expect(sealed.applications).toHaveLength(6);
      expect(sealed.pages[0].delegated).toBeUndefined();
      expect(sealed.pages.slice(1).every(p=>p.delegated)).toBe(true);
      expect(before.cash-sealed.cash).toBe(615);
      const receipt=page.locator('.j-receipt');
      await expect(receipt).toContainText('$615');
      await expect(receipt).toContainText(locale==='zh-CN'?'猫猫汇报':'Cat report');
      const note=await receipt.innerText();
      await page.reload();
      await button(page,'start').tap();
      await expect(receipt).toHaveText(note);
      expect(await read(page)).toEqual(sealed);
      await button(page,'choose','one').tap();
      await expect(receipt).not.toContainText('$615');
      const opened=await read(page);
      expect(opened.opened).toBe(1);
      expect(opened.applications).toEqual(sealed.applications);
      expect(errors).toEqual([]);
    });
  });
}

test.describe('Keep playing manually',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'en-US'});
  test('take the first interview, then hand off repeated questions without paying twice',async({page})=>{
    await begin(page,13);
    await button(page,'pace').tap();
    await button(page,'choose','specific').tap();
    await expect(button(page,'auto-apply')).toContainText('Up to $615');
    await button(page,'choose','rec-0').tap();
    for(let i=0;i<4;i++) {
      await expect(page.locator('[data-scene=interview]')).toBeVisible();
      await expect(button(page,'auto-apply')).not.toContainText('$');
      await button(page,'choose').first().tap();
    }
    await expect(page.locator('[data-scene=reuse]')).toBeVisible();
    const before=await read(page);
    expect(before.pace).toBe('story');
    await button(page,'auto-apply').tap();
    await expect(page.locator('[data-scene=letters]')).toBeVisible();
    const after=await read(page);
    expect(after.pages.slice(0,before.pages.length)).toEqual(before.pages);
    expect(after.pages[before.pages.length]).toMatchObject({kind:'reuse',choice:'same',delegated:true});
    expect(after.cash).toBe(before.cash);
    expect(after.opened).toBe(0);
    await expect(page.locator('.j-receipt')).toContainText('1 interview');
  });
});
