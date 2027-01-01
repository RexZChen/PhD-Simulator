import { test, expect } from '@playwright/test';
import { openFeed } from './feed-helper.js';

const action=(p,a,id)=>p.locator(`[data-action="${a}"]${id==null?'':`[data-id="${id}"]`}`);
const button=(p,a,id)=>action(p,'journey-'+a,id);
const type=p=>p.locator('[data-scene]').getAttribute('data-scene');
async function pull(locator,dy) {
  // Dispatch a single finger gesture in both Chromium and WebKit. TouchList
  // constructors and native swipe APIs differ between the two browsers.
  await locator.evaluate((node,dy)=>{
    for (const [event,points] of [['touchstart',[{clientX:120,clientY:100}]],['touchend',[]]]) {
      const e=new Event(event,{bubbles:true});
      Object.assign(e,{touches:points,changedTouches:[{clientX:120,clientY:100+dy}]});
      node.dispatchEvent(e);
    }
  },dy);
}
async function fileAndInterview(page) {
  if(await type(page)==='filing') await button(page,'choose','send').tap();
  else {
    await expect(page.locator('[data-scene=statement]')).toBeVisible();
    await button(page,'choose','specific').tap();
    await expect(page.locator('[data-scene=writer]')).toBeVisible();
    await button(page,'choose','rec-0').tap();
  }
  for(let turn=0;turn<48 && ['interviewPrep','interview','reuse'].includes(await type(page));turn++) {
    await button(page,'choose').first().tap();
  }
  await expect(page.locator('[data-scene=letters]')).toBeVisible();
}
const run=p=>p.evaluate(async()=> (await import('/src/engine/save.js')).loadSave(localStorage).run);
async function open(page,{seed=1,locale='en',legacy=false,pace='story',until=null}={}) {
  await page.goto('/');
  await page.evaluate(async({seed,locale,legacy,pace,until})=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const settings=emptyMeta();
    Object.assign(settings.settings,{lang:locale,sound:false,quiet:true});
    let s=prepareRun(drawApplicant(seed));
    if(!legacy) enterJourney(s,pace);
    if(until) {
      for(let i=0;i<144;i++) {
        const sc=journeyMoment(s);
        if(sc.kind===until || sc.key===until) break;
        if(!sc.options.length) throw Error(`Seed ${seed} ended before ${until}`);
        s=choosePage(s,(sc.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||sc.options[0]).id);
      }
    }
    const result=saveRun(localStorage,s,settings);
    if(result.error) throw new Error(result.error);
  },{seed,locale,legacy,pace,until});
  await page.reload();
  await button(page,'start').click();
}
const expectNoDesktop=async p=>expect(p.locator('.boot,.desktop,.taskbar,.wizard-page,.story-tools,.modal,.balloon,.j-alert')).toHaveCount(0);
async function fits(page) {
  const size=await page.locator('.reader').evaluate(e=>{
    const buttons=Array.from(e.querySelectorAll('button')).filter(b=>b.getClientRects().length);
    return {extra:e.scrollWidth-e.clientWidth,small:buttons.filter(b=>b.getBoundingClientRect().height<43).map(b=>b.dataset.action)};
  });
  expect(size.extra).toBeLessThanOrEqual(1);
  expect(size.small).toEqual([]);
}

for(const [width,height,locale] of [[320,568,'zh-CN'],[390,844,'en-US'],[1440,900,'en-US']]) {
  test.describe(`${width}×${height} · ${locale}`,()=>{
    test.use({viewport:{width,height},locale,isMobile:width<600,hasTouch:true});
    test('one tap draws a life, then the same surface handles filing, choices, and resume',async({page})=>{
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto('/');
      await expectNoDesktop(page);
      await expect(button(page,'start')).toBeInViewport({ratio:1});
      await expect(page.locator('.j-intro button')).toHaveCount(1);
      await expect(page.locator('.j-picture canvas').first()).toBeVisible();
      await button(page,'start').tap();
      await expect(page.locator('[data-scene=motivation]')).toBeVisible();
      const name=await page.locator('#j-title').innerText();
      for(const id of ['question','skip','record','specific','rec-0']) await button(page,'choose',id).tap();
      await expect(page.locator('[data-scene=route]')).toBeVisible();
      await expect(button(page,'choose')).toHaveCount(2);
      await expect(button(page,'choose','rent')).toBeInViewport({ratio:1});
      await fits(page);
      await button(page,'choose','rent').tap();
      await fileAndInterview(page);
      const sealed=await run(page);
      expect(sealed.story.route).toBe('rent');
      expect(sealed.applications).toHaveLength(6);
      expect(sealed.applications.every(a=>!a.opened)).toBe(true);
      await button(page,'choose','one').tap();
      const read=await run(page);
      expect(read.applications.filter(a=>a.opened)).toHaveLength(1);
      // Reading picks one reaction line. The decision itself is already set.
      expect(read.applications.map(a=>[a.schoolId,a.status,a.funding])).toEqual(sealed.applications.map(a=>[a.schoolId,a.status,a.funding]));
      await page.reload();
      await expect(page.locator('.j-intro')).toContainText(name);
      await button(page,'start').tap();
      expect((await run(page)).journey.pages).toEqual(read.journey.pages);
      await expect(page.locator('[data-scene=letters]')).toBeVisible();
      await expectNoDesktop(page);
      await fits(page);
      expect(errors).toEqual([]);
    });
  });
}

test.describe('One screen on a phone',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  test('a previous release save enters without a time jump, and advanced play can return to it',async({page})=>{
    await open(page,{legacy:true});
    const old=await run(page);
    expect(old.journey.pages).toHaveLength(0);
    await button(page,'choose','topic').tap();
    await fileAndInterview(page);
    const before=await run(page);
    await button(page,'menu').tap();
    await button(page,'classic').tap();
    await expect(page.locator('.desktop')).toBeVisible();
    await expect(page).toHaveURL(/classic=1/);
    await action(page,'menu','file').tap();
    await button(page,'reader').tap();
    await expect(page.locator('[data-scene=letters]')).toBeVisible();
    const after=await run(page);
    expect(after.rng).toBe(before.rng);
    expect(after.journey.pages).toEqual(before.journey.pages);
    expect(after.applications.every(a=>!a.opened)).toBe(true);
  });

  test('an unavailable optional desktop leaves the reader usable and the autosave intact',async({page})=>{
    await page.route('**/src/ui/desktop.js*',route=>route.abort('failed'));
    await open(page,{until:'letters'});
    const sealed=await run(page);
    await button(page,'menu').tap();
    await button(page,'classic').tap();
    await expect(page.locator('.j-alert')).toContainText('desktop could not load');
    await expect(page).not.toHaveURL(/classic=1/);
    expect((await run(page)).journey).toEqual(sealed.journey);
    await button(page,'choose','one').tap();
    expect((await run(page)).applications.filter(a=>a.opened)).toHaveLength(1);
    await expectNoDesktop(page);
  });

  test('faster reading, language switching, past decisions and slots never select the next option',async({page})=>{
    await open(page,{until:'friday'});
    const before=await run(page);
    await button(page,'pace').tap();
    await expect(button(page,'pace')).toHaveAttribute('aria-pressed','true');
    await button(page,'menu').tap();
    await action(page,'language','zh').tap();
    await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
    await action(page,'saves').tap();
    await action(page,'slot-save','1').tap();
    await action(page,'saves-close').first().tap();
    await button(page,'close').tap();
    expect((await run(page)).rng).toBe(before.rng);
    await button(page,'choose','0').tap();
    expect((await run(page)).journey.pace).toBe('quick');
    const now=await run(page);
    expect(now.story.choices).toEqual([0]);
    await page.locator('.j-receipt').tap();
    await expect(page.locator('.j-journal')).toContainText('例会');
    await button(page,'close').tap();
    expect((await run(page)).rng).toBe(now.rng);
    await button(page,'menu').tap();
    await action(page,'saves').tap();
    await action(page,'slot-load','1').tap();
    await expect(page.locator('[data-scene=friday]')).toBeVisible();
    expect((await run(page)).story.choices).toHaveLength(0);
    await fits(page);
  });

  test('an invitation uses this Friday, persists on the page and never contacts a server',async({page,context})=>{
    await open(page,{until:'friday',locale:'zh'});
    const requests=[];
    page.on('request',req=>requests.push(req.url()));
    await context.setOffline(true);
    await button(page,'choose','1').tap();
    await expect(page.locator('[data-scene=buddy]')).toBeVisible();
    const text=await page.locator('.j-prose').innerText();
    expect(text).toMatch(/[一-鿿]/);
    expect(requests.filter(u=>/^https?:/.test(u))).toEqual([]);
    await context.setOffline(false);
    await page.reload();
    await button(page,'start').tap();
    await expect(page.locator('.j-prose')).toHaveText(text);
    expect((await run(page)).chatMessages.findLast(m=>m.buddy).buddy.topic).toBe('missed');
    await button(page,'choose','yes').tap();
    await expectNoDesktop(page);
  });

  test('playing with the mail and pulling down the phone leave the paper sealed',async({page})=>{
    await open(page,{until:'paper'});
    const before=await run(page);
    const picture=page.locator('.j-picture');
    const layer=picture.locator('canvas').last();
    const pixels=()=>layer.evaluate(c=>c.toDataURL());
    const original=await pixels();
    await picture.focus();
    await picture.press('Enter');
    await expect.poll(pixels).not.toBe(original);
    await picture.tap();
    expect(await type(page)).toBe('paper');
    await pull(picture,30);
    await expect(page.locator('.j-shade')).toHaveCount(0);
    await pull(picture,90);
    const shade=page.locator('.j-shade');
    await expect(shade).toBeVisible();
    await expect(shade.locator('.j-feed-card')).toHaveCount(1);
    await expect(shade).not.toContainText(/rejected|accepted|Gaggle Scholar/i);
    const pray=button(page,'respond','pray');
    await expect(pray).toHaveCount(0);
    await shade.locator('.j-feed-card').tap();
    await expect(page.locator('.pa-sealed')).toBeVisible();
    await pray.tap();
    await expect(pray).toHaveCount(0);
    await expect(page.locator('.j-phone-app .j-feed-receipt')).toContainText('breath');
    await button(page,'phone-back').tap();
    await pull(shade.locator('header'),-29);
    await expect(shade).toHaveCount(0);
    const after=await run(page);
    expect(after.rng).toEqual(before.rng);
    expect(after.projects).toEqual(before.projects);
    expect(after.journey.pages).toEqual(before.journey.pages);
    expect(after.journey.phone.actions.at(-1)).toMatchObject({service:'openreview',id:'pray'});
    await page.reload();
    await button(page,'start').tap();
    expect(await type(page)).toBe('paper');
    await openFeed(page);
    await expect(pray).toHaveCount(0);
    await pull(button(page,'fold'),-75);
    await expect(shade).toHaveCount(0);
    await button(page,'choose','open').tap();
    await expect(page.locator('[data-scene=paper]')).toHaveCount(0);
    await expectNoDesktop(page);
  });

  test('the optional file remembers the committee but does not open the letters early',async({page})=>{
    await open(page,{until:'target'});
    const before=await run(page);
    await page.locator('.j-show-goal').tap();
    const names=await page.locator('.j-roster b').allTextContents();
    expect(names).toEqual(before.committee);
    await expect(button(page,'letters')).toHaveCount(0);
    await button(page,'close').tap();
    await openFeed(page);
    const cards=page.locator('.j-feed-card');
    await expect(cards).toHaveCount(5);
    const lab=cards.filter({hasText:'LabChat'});
    await lab.tap();
    const chat=page.locator('.j-phone-app[data-service=slack]');
    await chat.locator('.j-feed-ask').tap();
    await expect(chat.locator('.j-feed-reply')).toBeVisible();
    await expect(page.locator('.j-feed-ask')).toHaveCount(0);
    await button(page,'close').tap();
    expect(await type(page)).toBe('target');
    const after=await run(page);
    expect(after.journey.phone.threads).toHaveLength(1);
    expect(after.rng).toBe(before.rng);
    expect(after.journey.pages).toEqual(before.journey.pages);
    expect(after.history).toEqual(before.history);
  });

  test('the corridor outside the defense survives a pace switch and the classic URL',async({page})=>{
    await open(page,{until:'corridor'});
    const before=await run(page);
    await button(page,'pace').tap();
    expect(await type(page)).toBe('corridor');
    await button(page,'menu').tap();
    await expect(button(page,'classic')).toHaveCount(0);
    await expect(page.locator('.j-sheet-body')).toContainText('Finish this part');
    await page.goto('/?classic=1');
    await action(page,'wiz-next').tap();
    await expect(page.locator('[data-scene=corridor]')).toBeVisible();
    await expectNoDesktop(page);
    expect((await run(page)).journey.pages).toEqual(before.journey.pages);
    await button(page,'choose','wait').tap();
    await expect(page.locator('[data-scene=photoExit]')).toBeVisible();
    expect((await run(page)).milestones.defense).toBe('pass');
  });

  test('the whole degree and later career can be played from the choices alone',async({page})=>{
    test.setTimeout(80000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await open(page,{seed:83});
    const applicant=await page.locator('#j-title').innerText();
    const keys=[];
    for(let i=0;i<144;i++) {
      const current=await type(page);
      await expectNoDesktop(page);
      await fits(page);
      if(await page.locator('.o-room').count()) {
        await action(page,'oral-brief').tap();
        await expect(page.locator('.o-room')).toHaveCount(0);
        expect(await type(page)).toBe(current);
      }
      await expect(page.locator('.j-copy')).not.toContainText(/undefined|NaN|\{\w+\}/);
      if(current==='end') break;
      keys.push(await page.locator('[data-key]').getAttribute('data-key'));
      // Keep the conference strategy on this particular faculty route.
      // Leading the tour now opens an independent, playable conference.
      const next=current==='trip'?button(page,'choose','learn'):button(page,'choose').first();
      await expect(next).toBeVisible();
      await expect(next).toBeInViewport({ratio:.95});
      const token=await next.getAttribute('data-turn');
      await next.tap();
      await expect(page.locator(`[data-turn="${token}"]`)).toHaveCount(0);
    }
    await expect(page.locator('[data-scene=end]')).toBeVisible();
    for(const k of ['friday0','friday4','prelim','committee','proposal','target','zoom','visit','defense','job','student_email'])
      expect(keys).toContain(k);
    const ending=await run(page);
    expect(ending.phase).toBe('ending');
    expect(ending.jobs.chosen).toBe('tenure_track');
    expect(ending.journey.pages.length).toBe(keys.length);
    await button(page,'journal').last().tap();
    await expect(page.locator('.j-last')).toContainText(ending.ending.title);
    await page.locator('.j-last summary').filter({hasText:'My statement of purpose'}).tap();
    const download=page.waitForEvent('download');
    await action(page,'keep-statement').tap();
    expect((await download).suggestedFilename()).toContain(String(ending.seed));
    await button(page,'close').tap();
    await button(page,'replay').tap();
    expect((await run(page)).phase).toBe('ending');
    await button(page,'confirm').tap();
    await expect(page.locator('#j-title')).toHaveText(applicant);
    await expect(page.locator('.j-copy')).toContainText('Last time');
    expect(errors).toEqual([]);
  });
});

test('keyboard navigation, large type and cancelling a restart preserve the current question',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await open(page,{locale:'zh'});
  const before=await run(page);
  await page.keyboard.press('Escape');
  await page.locator('.j-options summary').click();
  for(let i=0;i<3;i++) await action(page,'text-size','up').click();
  await expect(page.locator('html')).toHaveCSS('font-size','22px');
  await button(page,'new').click();
  await page.keyboard.press('Escape');
  expect((await run(page)).rng).toBe(before.rng);
  await fits(page);
  await page.keyboard.press('1');
  await expect(page.locator('[data-scene=statement]')).toBeVisible();
  expect((await run(page)).journey.pages).toHaveLength(1);
});
