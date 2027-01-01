import { test,expect } from '@playwright/test';
import { schoolName } from '../../src/i18n/companies.js';

const button=(page,action)=>page.locator('[data-action="journey-'+action+'"]');
const saved=page=>page.evaluate(async()=> (await import('/src/engine/save.js')).loadSave(localStorage).run);

// Start with an actual played-through run in local storage. All navigation
// after the reload happens through the same buttons or gestures as on a phone.
async function open(page,{seed=24,lang='en',name,stale=false}={}) {
  await page.goto('/');
  const data=await page.evaluate(async({seed,lang,name,stale})=>{
    const {createRun,drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const {setAppLanguage}=await import('/src/i18n/apply.js');
    const {bookPages}=await import('/src/ui/yearbook-copy.js');
    const {forkIndex}=await import('/src/ui/rewind.js');
    setAppLanguage(lang);
    const form=name && {name,background:'masters',international:false,topic:'nlp',strength:'research'};
    let s=enterJourney(prepareRun(form?createRun(seed,form):drawApplicant(seed)),'story');
    if(form) s.originalForm=form;
    for(let i=0;i<160 && !s.ending;i++) s=choosePage(s,journeyMoment(s).options[0].id);
    if(!s.ending) throw new Error('Unfinished run');
    // A previous simulation version can reach the same question with a
    // different random stream. The save is readable but cannot be replayed.
    const at=forkIndex(s);
    if(stale) s.journey.pages[at].rng=(s.journey.pages[at].rng+1)>>>0;
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false,quiet:true});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw new Error(result.error);
    return {pages:bookPages(s),at};
  },{seed,lang,name,stale});
  await page.reload();
  await button(page,'last').tap();
  await expect(page.locator('[data-sheet=cover]')).toBeVisible();
  return data;
}

async function swipe(page,locator,direction) {
  if(page.context().browser()?.browserType().name()!=='chromium') {
    // WebKit supports touches but has no DevTools input API. Exercise the
    // same handler and verify native tap navigation in both engines below.
    await locator.evaluate((node,direction)=>{
      const start=direction==='left'?216:120;
      const end=direction==='left'?120:216;
      const points=x=>[{clientX:x,clientY:180}];
      node.dispatchEvent(Object.assign(new Event('touchstart',{bubbles:true}),{
        touches:points(start),changedTouches:points(start)}));
      node.dispatchEvent(Object.assign(new Event('touchend',{bubbles:true}),{
        touches:[],changedTouches:points(end)}));
    },direction);
    return;
  }
  const cdp=await page.context().newCDPSession(page);
  const box=await locator.boundingBox();
  const y=Math.round(box.y+box.height*.38);
  const dispatch=(type,fraction)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(box.x+box.width*fraction),y}],
  });

  try {
    const points=[.77,.6,.4,.23];
    if(direction==='right') points.reverse();
    await dispatch('touchStart',points[0]);
    for(const f of points.slice(1)) await dispatch('touchMove',f);
    await dispatch('touchEnd');
  } finally {await cdp.detach();}
}

async function fits(page) {
  const errors=await page.locator('.j-yearbook').evaluate(main=>{
    const bad=[];
    const panel=main.querySelector('.j-sheet')||main;
    for(const e of panel.querySelectorAll('button,.b-type,.b-label,h1,.b-story,.b-dates,.b-stats,.b-review,.j-sheet-body,.b-head b,.b-head small')) {
      if(!e.getClientRects().length) continue;
      const {x,right,height}=e.getBoundingClientRect();
      const id=e.dataset.action||e.className||e.tagName;
      if(x< -1 || right>innerWidth+1 || e.scrollWidth>e.clientWidth+2) bad.push([id,x,right,e.scrollWidth,e.clientWidth]);
      if(e.tagName==='BUTTON' && height<43) bad.push([id,'small',height]);
    }
    if(main.scrollWidth>main.clientWidth+1) bad.push(['overflow',main.scrollWidth,main.clientWidth]);
    return bad;
  });
  expect(errors).toEqual([]);
}

test.describe('A phone yearbook',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

  test('an incomplete packet shows declines without inventing a rank or a score',async({page})=>{
    const {pages}=await open(page,{seed:117,lang:'zh'});
    const end=await saved(page);
    for(let i=0;i<pages.findIndex(p=>p.kind==='market');i++) await page.locator('.b-next').tap();
    await expect(page.locator('.b-number')).toHaveText('3/4');
    await expect(page.locator('.b-stats')).toHaveCount(0);
    await button(page,'letters').tap();
    const dialog=page.getByRole('dialog');
    await expect(dialog.locator('h3')).toContainText('未集齐');
    await expect(dialog).toContainText('没有进入模拟排位');
    await expect(dialog).not.toContainText('%');
    const declined=end.letters.asked.filter(w=>w.status==='no');
    expect(declined.length).toBeGreaterThan(0);
    for(const writer of declined) {
      const row=dialog.locator('li').filter({hasText:writer.person||writer.name});
      await expect(row).toContainText('婉拒');
      await expect(row).not.toContainText('/100');
    }
    await dialog.locator('.j-note').scrollIntoViewIfNeeded();
    await expect(dialog.locator('.j-note')).toBeInViewport();
    await button(page,'close').tap();
    await expect(page.locator('[data-sheet=market]')).toBeVisible();
  });

  test('swipes turn exactly one page, with no background turns in a letter',async({page})=>{
    await open(page);
    const card=page.locator('.b-card');
    await swipe(page,card,'left');
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','mail');
    await swipe(page,card,'right');
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','cover');
    const art=page.locator('.b-art canvas');
    const box=await art.boundingBox();
    await art.tap({position:{x:box.width*.7,y:box.height*.5}});
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','mail');
    await art.tap({position:{x:box.width*.2,y:box.height*.5}});
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','cover');
    for(let i=0;i<4;i++) await page.locator('.b-next').tap();
    await button(page,'letters').tap();
    await swipe(page,page.locator('.j-sheet-body'),'left');
    await expect(page.locator('#j-panel-letters')).toBeVisible();
    await button(page,'close').tap();
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','market');
  });

  for(const [lang,width,height] of [['en',320,568],['zh',390,844]]) {
    test(lang+' · market rank and opened letters match the submitted file on every spread',async({page})=>{
      await page.setViewportSize({width,height});
      const {pages}=await open(page,{lang});
      const s=await saved(page);
      expect(pages.map(c=>c.kind)).toEqual(['cover','mail','work','time','market','life','atlas','timeline','reply','final']);
      for(const [index,card] of pages.entries()) {
        const main=page.locator('.j-yearbook');
        await expect(main).toHaveAttribute('data-sheet',card.kind);
        await expect(main.locator('.b-stage')).toHaveAttribute('data-year-page',String(index));
        await expect(main.locator('h1')).toContainText(card.title.trim());
        if(card.body) await expect(main.locator('.b-story')).toHaveText(card.body);
        if(height>800) await expect(main.locator('.b-next')).toBeInViewport({ratio:1});
        await fits(page);
        if(card.kind==='atlas') {
          const label=lang==='zh'?'北美洲':'North America';
          await expect(main.locator('.b-stats div')).toHaveCount(3);
          await button(page,'atlas').tap();
          const log=main.locator('.xa-atlas[open]');
          await expect(log).toContainText(label);
          await expect(log.locator('.xa-counts b')).toHaveText(card.stats.map(row=>String(row[1])));
          await expect(log.locator('canvas')).toBeInViewport();
          await expect(main.locator('.xa-ticket')).toHaveCount(s.journey.trips?.length||0);
          await button(page,'phone-back').tap();
          await expect(main).toHaveAttribute('data-sheet','atlas');
          await expect(button(page,'atlas')).toBeFocused();
          expect(await saved(page)).toEqual(s);
        }
        if(card.kind==='market') {
          const f=s.jobs.faculty;
          const number=main.locator('.b-number');
          await expect(number).toHaveText('#'+f.pool.rank);
          expect(await number.evaluate(n=>{
            const range=document.createRange();
            range.selectNodeContents(n.nextSibling);
            return range.getBoundingClientRect().top<n.getBoundingClientRect().bottom;
          })).toBe(true);
          await button(page,'letters').tap();
          const dialog=page.getByRole('dialog');
          const school=schoolName(f.org,lang);
          if(lang==='zh') expect(school).not.toBe(f.org);
          await expect(dialog).toContainText(school);
          await expect(dialog).toContainText(f.pool.letterPercentile+'%');
          await expect(dialog.locator('h3')).toContainText(f.packet.score+'/100');
          for(const w of s.letters.asked.filter(w=>f.packet.ids.includes(w.id))) {
            const row=dialog.locator('li').filter({hasText:w.person||w.name});
            await expect(row).toContainText(Math.round(w.quality)+'/100');
          }
          await fits(page);
          await button(page,'close').tap();
          await expect(main).toHaveAttribute('data-sheet','market');
        } else await expect(button(page,'letters')).toHaveCount(0);
        if(card.kind!=='final') await main.locator('.b-next').tap();
      }
      expect((await saved(page)).journey).toEqual(s.journey);
    });
  }

  for(const [seed,lang] of [[2,'en'],[131,'zh']]) {
    test(lang+' · cancel keeps the ending, confirm returns to one real choice',async({page})=>{
      const {at}=await open(page,{seed,lang});
      const end=await saved(page);
      expect(at).toBeGreaterThan(0);
      const old=end.journey.pages[at];
      await page.locator('.b-skip').tap();
      const ask=button(page,'rewind');
      await ask.tap();
      const dialog=page.getByRole('dialog');
      await expect(dialog.locator('blockquote')).not.toBeEmpty();
      await expect(dialog).toContainText(lang==='zh'?'覆盖自动存档':'replaces your autosave');
      await button(page,'close').tap();
      await expect(page.locator('[data-sheet=final]')).toBeVisible();
      expect(await saved(page)).toEqual(end);
      await ask.tap();
      await button(page,'confirm').tap();
      // Reconstruct the save through the chosen year before checking the
      // question. A long run can take several seconds on mobile WebKit.
      await expect(dialog).toHaveCount(0,{timeout:25000});
      await expect(page.locator('[data-scene]')).toHaveAttribute('data-key',old.key);
      const before=await saved(page);
      expect(before.journey.pages).toEqual(end.journey.pages.slice(0,at));
      expect(before.journey.prior).toEqual({at,choice:old.choice});
      const options=button(page,'choose');
      await expect(options.locator('span').filter({hasText:lang==='zh'?'上一次':'Last time'})).toHaveCount(1);
      const alternative=options.filter({visible:true}).nth(1);
      const choice=await alternative.getAttribute('data-id');
      expect(choice).not.toBe(old.choice);
      await alternative.tap();
      await expect.poll(async()=> (await saved(page)).journey.pages[at]?.choice).toBe(choice);
      const after=await saved(page);
      expect(after.seed).toBe(end.seed);
      expect(after.journey.prior).toBeFalsy();
      await page.reload();
      await button(page,'start').tap();
      expect((await saved(page)).journey.pages).toEqual(after.journey.pages);
    });
  }

  test('a replay mismatch leaves the ending and its autosave untouched',async({page})=>{
    await open(page,{seed:131,stale:true});
    const end=await saved(page);
    await page.locator('.b-skip').tap();
    await button(page,'rewind').tap();
    await button(page,'confirm').tap();
    await expect(page.locator('.j-alert')).toContainText('Your ending is safe');
    await expect(page.locator('[data-sheet=final]')).toBeVisible();
    expect(await saved(page)).toEqual(end);
    await page.reload();
    await button(page,'last').tap();
    await expect(page.locator('[data-sheet=cover]')).toBeVisible();
  });

  test('a questionnaire name survives replay but stays out of all the prints',async({page})=>{
    await page.setViewportSize({width:320,height:568});
    const name='AlistairBigLongFictionalNameForE2EOnly';
    await open(page,{seed:1,name});
    await expect(page.locator('.b-label')).toContainText(name);
    await fits(page);
    const same=await page.evaluate(async()=>{
      const {loadSave}=await import('/src/engine/save.js');
      const {bookPages}=await import('/src/ui/yearbook-copy.js');
      const {yearbookCanvas}=await import('/src/ui/yearbook-poster.js');
      const s=loadSave(localStorage).run;
      const other=structuredClone(s);
      other.originalForm.name=other.player.name='A different private name';
      return bookPages(s).every((_,i)=>yearbookCanvas(s,i).toDataURL()===yearbookCanvas(other,i).toDataURL());
    });
    expect(same).toBe(true);
    const end=await saved(page);
    await button(page,'replay').tap();
    await button(page,'close').tap();
    expect(await saved(page)).toEqual(end);
    await button(page,'replay').tap();
    await button(page,'confirm').tap();
    await expect(page.locator('[data-scene=motivation]')).toBeVisible();
    const restart=await saved(page);
    expect(restart.originalForm).toEqual(end.originalForm);
    expect(restart.player.name).toBe(name);
    expect(restart.seed).toBe(end.seed);
    expect(restart.journey.pages).toHaveLength(0);
    expect(restart.story.echo).toBeTruthy();
  });
});
