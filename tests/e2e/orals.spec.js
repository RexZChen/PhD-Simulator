import { test,expect } from '@playwright/test';

const action=(p,id)=>p.locator(`[data-action="${id}"]`).first();
const tap=(p,id)=>action(p,id).tap();
const step=(p,mode)=>expect(p.locator('.o-stage')).toHaveAttribute('data-step',mode);
const run=p=>p.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);
const frame=p=>p.locator('.o-projection canvas').evaluate(c=>c.toDataURL());
const readout=p=>p.locator('[role="timer"] b');
const answer=(p,id)=>p.locator(`.o-answer[data-id="${id}"]`).tap();

async function open(page,key,{seed=1,lang='en',pace='story',settings={},policy={},current=false}={}) {
  await page.goto('/');
  await page.evaluate(async({key,seed,lang,pace,settings,policy,current})=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const {enterJourney,newJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false,...settings});
    const applicant=prepareRun(drawApplicant(seed));
    let s=current?newJourney(applicant):enterJourney(applicant,pace);
    for(let i=0;i<148;i++) {
      const m=journeyMoment(s);
      if(m.kind==='exam' && m.key===key || m.kind===key) break;
      const choice=m.options.find(o=>o.id===policy[m.key]) ||
        m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
      if(!choice) throw Error('Could not reach '+key);
      s=choosePage(s,choice.id);
    }
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{key,seed,lang,pace,settings,policy,current});
  await page.reload();
  await tap(page,'journey-start');
  await expect(page.locator('[data-key]')).toHaveAttribute('data-key',key);
}

async function fits(page) {
  const size=await page.locator('.reader').evaluate(e=>{
    const buttons=[...e.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
    return {
      overflow:e.scrollWidth-e.clientWidth,
      small:buttons.some(b=>b.height<43),
      clipped:buttons.some(b=>b.bottom>innerHeight+1 || b.top<0),
    };
  });
  expect(size).toEqual({overflow:0,small:false,clipped:false});
}

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
test('the film never starts the exam clock, each follow-up hears the last answer, and the stamp stays in the journal',async({page})=>{
  await page.clock.install();
  await open(page,'prelim',{lang:'zh'});
  const before=await run(page);
  await step(page,'intro');
  const door=await frame(page);
  await page.clock.fastForward(1700);
  expect(door!==await frame(page)).toBe(true);
  await page.clock.fastForward(60000);
  await step(page,'intro');
  await expect(readout(page)).toHaveCount(0);
  await fits(page);
  await tap(page,'oral-start');
  await step(page,'ask');
  await expect(readout(page)).toHaveText('12');
  await expect(page.locator('#j-title')).toContainText('四个点');
  await fits(page);
  await answer(page,'h');
  await expect(page.locator('#j-title')).toContainText('那你知道什么');
  await expect(page.locator('#j-title')).toBeFocused();
  await answer(page,'b');
  await expect(page.locator('#j-title')).toContainText('下一次');
  expect(await run(page)).toEqual(before);
  await answer(page,'b');
  await expect(page.locator('.o-room')).toHaveCount(0);
  await expect(page.locator('.o-ink')).toContainText('通过');
  const after=await run(page);
  expect(after.journey.pages).toHaveLength(before.journey.pages.length+1);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'exam',choice:'balanced',answers:'hbb',ref:'pass'});
  await page.clock.fastForward(40000);
  expect(await run(page)).toEqual(after);
  await tap(page,'journey-journal');
  const minutes=page.locator('.o-minutes');
  await minutes.locator('summary').tap();
  await expect(minutes).toContainText('漏画了一条');
  await expect(minutes.locator('.o-seal')).toContainText('通过');
  await expect(minutes.locator('blockquote')).toHaveCount(3);
});

test('pause, blur and choosing an untimed room mid-question cannot spend time or create an attempt',async({page})=>{
  await page.clock.install();
  await open(page,'proposal');
  const before=await run(page);
  await tap(page,'oral-start');
  await expect(readout(page)).toHaveText('18');
  await page.clock.runFor(350);
  await page.clock.fastForward(3550);
  const old=Number(await readout(page).textContent());
  expect(old).toBeLessThan(18);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await step(page,'pause');
  await page.clock.fastForward(61000);
  await step(page,'pause');
  await expect(readout(page)).toHaveText(String(old));
  await page.keyboard.press('Escape');
  await step(page,'ask');
  await page.clock.runFor(300);
  await page.clock.fastForward(2000);
  expect(Number(await readout(page).textContent())).toBeLessThan(old);
  await page.keyboard.press('Escape');
  await tap(page,'oral-pace');
  await tap(page,'oral-resume');
  await expect(readout(page)).toHaveCount(0);
  await page.clock.fastForward(61000);
  await step(page,'ask');
  await page.keyboard.press('3');
  await expect(page.locator('#j-title')).toContainText('one machine');
  await tap(page,'oral-pause');
  await tap(page,'oral-brief');
  expect(await run(page)).toEqual(before);
  await tap(page,'oral-open');
  await expect(page.locator('.o-rules')).toContainText('No clock');
  await tap(page,'oral-start');
  await expect(readout(page)).toHaveCount(0);
  await page.reload();
  await tap(page,'journey-start');
  await step(page,'intro');
  await expect(page.locator('.o-rules')).toContainText('No clock');
  expect(await run(page)).toEqual(before);
});

test('a timeout is one silence, never an MS or a chain of unanswered questions',async({page})=>{
  await page.clock.install();
  await open(page,'prelim');
  const before=await run(page);
  await tap(page,'oral-start');
  await page.clock.runFor(300);
  await page.clock.fastForward(13000);
  await step(page,'silence');
  await expect(page.locator('.o-waiting')).toContainText('next voice');
  await expect(page.locator('.o-answer')).toHaveCount(0);
  await page.clock.fastForward(99000);
  expect(await run(page)).toEqual(before);
  await tap(page,'oral-next');
  await expect(page.locator('#j-title')).toContainText('Which part');
  await answer(page,'h');
  await page.clock.runFor(300);
  await page.clock.fastForward(18000);
  await step(page,'silence');
  await expect(action(page,'oral-next')).toContainText('vote');
  expect(await run(page)).toEqual(before);
  await tap(page,'oral-next');
  await expect(page.locator('.o-room')).toHaveCount(0);
  const after=await run(page);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'exam',choice:'balanced',answers:'_h_'});
  expect(after.milestones.prelimAttempts).toBe(1);
});

test('a vote survives reload, opens the door only for a pass and still leads to the interactive photo',async({page})=>{
  await page.clock.install();
  await open(page,'defense');
  const before=await run(page);
  await tap(page,'oral-start');
  await expect(readout(page)).toHaveText('15');
  await expect(page.locator('#j-title')).toContainText('Diet Coke');
  await answer(page,'b');
  await expect(page.locator('#j-title')).toContainText('can hisses');
  await answer(page,'b');
  await expect(page.locator('[data-scene=corridor]')).toBeVisible();
  const waiting=await run(page);
  expect(waiting.rng).toEqual(before.rng);
  expect(waiting.milestones).toEqual(before.milestones);
  expect(waiting.journey.pages.at(-1)).toMatchObject({ref:'waiting',answers:'bb'});
  await tap(page,'journey-journal');
  await page.locator('.o-minutes summary').tap();
  await expect(page.locator('.o-minutes .o-seal')).toHaveCount(0);
  await page.reload();
  await tap(page,'journey-start');
  await expect(page.locator('[data-scene=corridor]')).toBeVisible();
  await tap(page,'journey-choose');
  await expect(page.locator('[data-oral=welcome]')).toBeVisible();
  await expect(page.locator('.o-until')).toBeVisible();
  await expect(page.locator('#j-title')).toBeHidden();
  await page.clock.fastForward(5100);
  await expect(page.locator('#j-title')).toHaveText(`“Congratulations, Dr. ${(await run(page)).player.name.split(' ').at(-1)}.”`);
  const vote=await run(page);
  expect(vote.milestones.defense).toBe('pass');
  await tap(page,'oral-brief');
  await expect(page.locator('[data-paint=photoExit]')).toBeVisible();
  await expect(page.locator('#j-title')).toContainText('Once more');
  await page.locator('[data-paint=photoExit]').tap();
  expect(await run(page)).toEqual(vote);
  await tap(page,'journey-choose');
  await expect(page.locator('[data-scene=photoExit]')).toHaveCount(0);
});

test('speed reading offers the original strategies, the oral can be reopened and the MS stays a deliberate choice',async({page})=>{
  await open(page,'prelim',{pace:'quick'});
  const before=await run(page);
  await expect(page.locator('.o-room')).toHaveCount(0);
  await expect(page.locator('[data-action="journey-choose"][data-id="balanced"]')).toBeVisible();
  await tap(page,'oral-open');
  await step(page,'intro');
  await tap(page,'oral-start');
  await expect(page.locator('.o-answer')).toHaveCount(3);
  await expect(page.locator('[data-id="master"]')).toHaveCount(0);
  await answer(page,'h');
  await tap(page,'oral-pause');
  await tap(page,'oral-brief');
  expect(await run(page)).toEqual(before);
  await tap(page,'journey-choose');
  await expect(page.locator('[data-key="prelim"]')).toHaveCount(0);
  const after=await run(page);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'exam',choice:'balanced'});
  expect(after.journey.pages.at(-1).answers).toBeUndefined();
  expect(after.journey.pace).toBe('quick');
});

test('reduced motion is a complete still and the keyboard can play at the reader’s own pace',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.install();
  await open(page,'prelim',{settings:{selfPaced:true}});
  const picture=await frame(page);
  await page.clock.fastForward(7500);
  expect(await frame(page)===picture).toBe(true);
  await page.keyboard.press('Enter');
  await step(page,'ask');
  await expect(page.locator('.o-free')).toBeVisible();
  await page.clock.fastForward(80000);
  await expect(page.locator('#j-title')).toContainText('Four vertices');
  await page.keyboard.press('2');
  await expect(page.locator('#j-title')).toBeFocused();
  await expect(page.locator('#j-title')).toContainText('one thing you know for sure');
  await page.keyboard.press('Escape');
  await step(page,'pause');
  await page.keyboard.press('Enter');
  await step(page,'ask');
  await expect(action(page,'oral-answer')).toBeEnabled();
  await page.keyboard.press('3');
  await expect(page.locator('#j-title')).toContainText('abstract');
  await expect(action(page,'oral-answer')).toBeEnabled();
  await page.keyboard.press('1');
  await expect(page.locator('.o-room')).toHaveCount(0);
  expect((await run(page)).journey.pages.at(-1).answers).toBe('hrb');
});

for(const [width,height,lang,key] of [[320,568,'en','proposal'],[375,667,'zh','prelim'],[568,320,'en','defense'],[1440,900,'en','prelim']]) {
  test(`${width}×${height} · ${lang} · the timer and every answer fit during the ${key}`,async({page})=>{
    await page.setViewportSize({width,height});
    await open(page,key,{lang});
    await fits(page);
    await tap(page,'oral-start');
    await expect(readout(page)).toBeVisible();
    await fits(page);
    await answer(page,'h');
    await expect(readout(page)).toBeVisible();
    await fits(page);
    await tap(page,'oral-pause');
    await fits(page);
    await tap(page,'oral-resume');
    await fits(page);
  });
}

test('oversize type never puts an unseen option on a clock and still permits all three replies',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await open(page,'proposal',{settings:{textSize:4,quiet:true}});
  await expect(page.locator('html')).toHaveCSS('font-size','22px');
  await tap(page,'oral-start');
  await expect(page.locator('.o-free')).toBeVisible();
  await expect(page.locator('.o-answer')).toHaveCount(3);
  expect(await page.locator('.reader').evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
  await answer(page,'r');
  await expect(page.locator('#j-title')).toContainText('one machine');
  await answer(page,'b');
  await expect(page.locator('.o-room')).toHaveCount(0);
  expect((await run(page)).journey.pages.at(-1).answers).toBe('rb');
});

test('major revisions can cut straight to another sitting without an early congratulations',async({page})=>{
  await open(page,'defense',{seed:167,settings:{quiet:true}});
  await tap(page,'oral-start');
  await answer(page,'b');
  await answer(page,'r');
  await tap(page,'journey-choose');
  await expect(page.locator('[data-oral=defense]')).toBeVisible();
  await expect(page.locator('.o-retry')).toHaveText('Major revisions · 3 months later');
  await expect(page.locator('.o-kicker')).toContainText('Attempt 2');
  await expect(page.locator('.o-room')).not.toContainText('Congratulations');
  await tap(page,'oral-start');
  await expect(page.locator('#j-title')).toContainText('paragraph');
  await answer(page,'h');
  await answer(page,'b');
  await tap(page,'journey-choose');
  await expect(page.locator('[data-oral=welcome]')).toBeVisible();
  const after=await run(page);
  expect(after.journey.pages.filter(p=>p.kind==='exam' && p.key==='defense').map(p=>p.answers)).toEqual(['br','hb']);
  expect(after.journey.pages.filter(p=>p.kind==='corridor').map(p=>p.ref)).toEqual(['revisions','pass']);
  expect(after.milestones.defenseAttempts).toBe(2);
});

test('immediately skipping the door still delivers the name and the verdict exactly once',async({page})=>{
  await open(page,'photoExit');
  await expect(page.locator('.o-until')).toBeVisible();
  await expect(action(page,'oral-brief')).toHaveAccessibleName('Open the door');
  await tap(page,'oral-brief');
  await expect(page.locator('#j-title')).toHaveText(`“Congratulations, Dr. ${(await run(page)).player.name.split(' ').at(-1)}.”`);
  await expect(page.locator('.j-choice')).toHaveCount(3);
});

test('a pointer double tap cannot answer a second question or commit the room twice',async({page})=>{
  await open(page,'prelim');
  const before=await run(page);
  await tap(page,'oral-start');
  await expect(action(page,'oral-answer')).toBeEnabled();
  await page.evaluate(()=>{
    document.querySelector('.o-answer').click();
    document.querySelector('.o-answer').click();
  });
  await expect(action(page,'oral-answer')).toHaveAttribute('data-index','2');
  expect(await run(page)).toEqual(before);
  await answer(page,'h');
  await expect(action(page,'oral-answer')).toBeEnabled();
  await page.evaluate(()=>{
    const button=document.querySelector('.o-answer');
    button.click();
    button.click();
  });
  await expect(page.locator('.o-room')).toHaveCount(0);
  const after=await run(page);
  expect(after.journey.pages).toHaveLength(before.journey.pages.length+1);
  expect(after.journey.pages.at(-1).answers).toBe('bhb');
});

for(const [key,film,lang,width,height] of [
  ['prelim','prelim','zh',320,568], ['proposal','proposal','en',568,320],
  ['defense','defense','zh',390,844], ['photoExit','welcome','en',1366,800],
]) {
  test(`quick ${key} · an automatic short film, replay and skip cost no answer or time`,async({page})=>{
    await page.setViewportSize({width,height});
    // Reading the save and canvas can take longer than the 1.4 seconds
    // left in the film after the jump. Only the test advances the projector.
    await page.clock.install({time:new Date('2030-01-01T00:00:00Z')});
    await page.clock.pauseAt(new Date('2030-01-01T00:01:00Z'));
    await open(page,key,{current:true,policy:{deal:'cut'},lang});
    await page.clock.runFor(100); // afterPaper starts on the next animation frame.
    const before=await run(page);
    const filmPage=page.locator(`[data-exam-film="${film}"]`);
    await expect(filmPage).toBeVisible();
    const shot=await frame(page);
    const firstLine=await filmPage.locator('p').textContent();
    await page.keyboard.press('1');
    await page.clock.fastForward(3400);
    expect(await frame(page)!==shot).toBe(true);
    await expect(filmPage.locator('p')).not.toHaveText(firstLine);
    await expect(readout(page)).toHaveCount(0);
    expect(await filmPage.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])).toEqual([0,0]);
    if(key==='prelim') await page.clock.fastForward(3000);
    else await page.keyboard.press('Escape');
    await expect(filmPage).toHaveCount(0);
    await expect(page.locator('#j-title')).toBeFocused();
    expect(await run(page)).toEqual(before);
    await page.reload();
    await tap(page,'journey-start');
    await page.clock.runFor(250);
    await expect(filmPage).toHaveCount(0);
    await tap(page,'oral-replay');
    await expect(filmPage).toBeVisible();
    await filmPage.locator('button').tap();
    await expect(filmPage).toHaveCount(0);
    await expect(action(page,'journey-choose')).toBeVisible();
    expect(await run(page)).toEqual(before);
  });
}

test('reduced motion can still visit a static past exam straight from its journal entry',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.install();
  await open(page,'prelim',{pace:'quick',lang:'zh'});
  await expect(page.locator('[data-exam-film]')).toHaveCount(0);
  await tap(page,'journey-choose');
  const before=await run(page);
  await tap(page,'journey-journal');
  const replay=page.locator('.j-journal [data-action=oral-replay]').first();
  await replay.tap();
  await expect(page.locator('[data-exam-film=prelim]')).toBeVisible();
  const picture=await frame(page);
  await page.clock.fastForward(7500);
  expect(await frame(page)===picture).toBe(true);
  await page.keyboard.press('Escape');
  await expect(replay).toBeFocused();
  await expect(page.locator('.j-journal')).toBeVisible();
  expect(await run(page)).toEqual(before);
});

test('a same-turn letter finishes before Room 214, and a replay does not start the exam clock',async({page})=>{
  await page.addInitScript(()=>{
    const observer=new MutationObserver(()=>{
      const room=document.querySelector('[data-oral=prelim]');
      if(!room) return;
      observer.disconnect();
      const letter=document.createElement('div');
      letter.dataset.paperFilm='1';
      room.append(letter);
    });
    observer.observe(document,{subtree:true,childList:true});
  });
  await page.clock.install();
  await open(page,'prelim');
  const before=await run(page);
  await page.clock.fastForward(5100);
  await expect(page.locator('.o-stage')).not.toHaveClass(/o-done/);
  await page.locator('[data-paper-film]').evaluate(el=>el.remove());
  await page.clock.runFor(250);
  const door=await frame(page);
  await tap(page,'oral-screen');
  await expect(page.locator('.o-stage')).toHaveClass(/o-done/);
  expect(await frame(page)!==door).toBe(true);
  await tap(page,'oral-screen');
  await expect(page.locator('.o-stage')).not.toHaveClass(/o-done/);
  await page.clock.fastForward(6000);
  await expect(readout(page)).toHaveCount(0);
  expect(await run(page)).toEqual(before);
});
