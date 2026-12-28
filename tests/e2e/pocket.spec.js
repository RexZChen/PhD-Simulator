import { test, expect } from '@playwright/test';

const action = (page, name, id) => page.locator(`[data-action="${name}"]${id == null ? '' : `[data-id="${id}"]`}`);
const tap = (page, name, id) => action(page,name,id).click();
const openPocket = page => page.locator('.desk-icon[data-app="pocket"]').click();
async function fits(page) {
  const box = await page.locator('.client').evaluate(el => [el.scrollWidth, el.clientWidth]);
  expect(box[0]).toBeLessThanOrEqual(box[1]+1);
}
async function resume(page) {
  await page.reload();
  await page.locator('.boot').click();
  await tap(page,'wiz-next');
}
async function seed(page, phase, lang = 'en') {
  await page.goto('/?classic=1');
  return page.evaluate(async ({phase,lang}) => {
    const { drawApplicant } = await import('/src/engine/state.js');
    const { dispatch,prepareRun } = await import('/src/engine/game.js');
    const { saveRun,emptyMeta } = await import('/src/engine/save.js');
    const meta = emptyMeta();
    Object.assign(meta.settings,{ lang,tips:false,quiet:true });
    let s = prepareRun(drawApplicant(4242));
    const a = s.advisors[0], b = s.advisors[1];
    if (phase === 'research') {
      s = dispatch(s,{type:'PREP',id:'research',target:b.schoolId});
      s = dispatch(s,{type:'EMAIL',id:'openings',advisorId:b.id});
    }
    s = dispatch(s,{ type:'PREP',id:'letter_ask',target:'rec-0' });
    s = dispatch(s,{ type:'PREP',id:'proceed' });
    if (!['application','research'].includes(phase)) {
      s.phase = 'interviews';
      s.applications = [{ schoolId:a.schoolId, poiId:a.id, status:'under review', effort:'generic', chance:phase.startsWith('reject') ? -1 : 2 }];
      if (phase === 'reject-again') s.flags.secondCycle = true;
      s = dispatch(s,{ type:'DECISIONS' });
    }
    if (phase === 'playing') {
      s = dispatch(s,{ type:'OPEN_DECISION', id:a.schoolId });
      s = dispatch(s,{ type:'ENROLL',id:b.id });
    }
    saveRun(localStorage,s,meta);
    return b;
  },{phase,lang});
}

test('a contact, program notes and a live fee budget carry through to phone applications',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  const b = await seed(page,'research');
  await resume(page);
  await page.locator('#contact-faculty').check();
  await tap(page,'ga-filter','shortlist');
  await expect(page.locator('.program-cards .lv-row')).toHaveCount(1);
  await expect(action(page,'apply',b.schoolId)).toHaveAttribute('data-target',b.id);
  await expect(action(page,'apply',b.schoolId)).toContainText('6 Energy');
  await page.locator('.program-notes summary').click();
  await expect(page.locator('.program-notes .insider li')).toHaveCount(3);
  await fits(page);
  await action(page,'ga-poi',b.schoolId).first().click();
  await expect(action(page,'apply',b.schoolId)).toContainText('4 Energy');
  await expect(page.locator('.program-notes')).toHaveAttribute('open','');
  await page.locator('.program-notes li').last().scrollIntoViewIfNeeded();
  await expect(page.locator('.program-budget')).toBeInViewport();
  await tap(page,'ga-top');
  await expect(page.locator('.topstrip h1')).toBeInViewport();
});

for (const lang of ['en','zh']) test(`Campus Wire leads to the right faculty and application on a phone in ${lang}`,async({page})=>{
  await page.setViewportSize({width:320,height:710});
  await page.goto('/?classic=1');
  await page.locator('.boot').click();
  await tap(page,'language',lang);
  await tap(page,'wiz-choice','random');
  await tap(page,'wiz-next');
  await page.check('#eula');
  await tap(page,'wiz-next');
  await page.locator('.desk-icon[data-app=life]').click();
  await expect(page.locator('.applicant-life')).toBeVisible();
  await fits(page);
  await page.locator('.applicant-life [data-app=browser]').click();
  await action(page,'campus-post').last().click();
  const school = await page.locator('.campus-wire h2').innerText();
  await expect(page.locator('.wire-comment')).toHaveCount(3);
  await fits(page);
  await page.locator('.campus-wire [data-school]').click();
  await expect(page.locator('.faculty-panel')).toContainText(school);
  await page.locator('.desk-icon[data-app=scholar]').click();
  await expect(page.locator('.sch-verified')).toHaveCount(0);
  await seed(page,'application',lang);
  await resume(page);
  await page.locator('.desk-icon[data-app=browser]').click();
  await action(page,'campus-post').first().click();
  const post = page.locator('.campus-wire [data-school]');
  const id = await post.getAttribute('data-school');
  await post.click();
  const row = page.locator(`#program-${id}`);
  await expect(row).toBeFocused();
  await expect(row.locator('.school-cell')).toBeInViewport();
});

test('moments survive the final admission decision and the archive only has accessible apps',async({page})=>{
  const errors = [];
  page.on('pageerror',err=>errors.push(err.message));
  await page.setViewportSize({width:320,height:680});
  await seed(page,'reject-again');
  await resume(page);
  await openPocket(page);
  await tap(page,'pocket-tab','record');
  const note = page.locator('.file-year .pocket-log').first();
  const line = await note.locator('div').innerText();
  await note.locator('button').click();
  await expect(note.locator('button')).toHaveAttribute('aria-pressed','true');
  await fits(page);
  await resume(page);
  await tap(page,'decision-open');
  await action(page,'decision-close').first().click();
  await tap(page,'close-cycle');
  await expect(page.locator('.transcript .pocket-log div')).toHaveText(line,{useInnerText:true});
  await fits(page);
  await expect(page.locator('.desk-icon[data-app=chat], .desk-icon[data-app=status], .desk-icon[data-app=portal]')).toHaveCount(0);
  for (const app of ['mail','browser','life','scholar','dashboard']) {
    const icon = page.locator(`.desk-icon[data-app="${app}"]`);
    await icon.click();
    await expect(icon).toBeInViewport();
    await expect(icon).toHaveAttribute('aria-current','page');
  }
  await page.locator('.transcript .pocket-pins button').click();
  await page.locator('.pocket-pins summary').click();
  await page.locator('.pocket-pins [data-action=pin-moment]').click();
  await expect(page.locator('.pocket-pins')).toContainText('0/3');
  expect(errors).toEqual([]);
});

for (const [width,lang] of [[320,'zh'],[390,'en'],[1280,'en']]) {
  test(`blind draw, text, draft and callback at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/?classic=1');
    await page.locator('.boot').click();
    await tap(page,'language',lang);
    await tap(page,'wiz-choice','random');
    await tap(page,'wiz-next');
    await page.check('#eula');
    await tap(page,'wiz-next');
    await expect(page.locator('.pocket-id h2')).not.toBeEmpty();
    await page.locator('.file-notes summary').click();
    await expect(page.locator('.file-notes dd')).toHaveCount(4);
    await fits(page);
    await page.locator('.night-incoming').click();
    await fits(page);
    await tap(page,'night-reply',0);
    const first = await page.locator('.night-mine').innerText();
    await expect(page.locator('.night-wait')).toBeVisible();
    await tap(page,'pocket-tab','today');
    await tap(page,'prep','sop_draft');
    await page.locator('.night-incoming').click();
    await tap(page,'night-reply',1);
    await fits(page);
    await page.locator('.night-thread summary').click();
    await expect(page.locator('.night-mine').last()).toHaveText(first);
    await resume(page);
    if (await page.locator('[data-action="close-dialog"]').count()) await tap(page,'close-dialog');
    await openPocket(page);
    await tap(page,'pocket-tab','night');
    await expect(page.locator('.night-head')).toContainText('2/8');
    await expect(page.locator('.night-new')).toHaveCount(0);
    await page.locator('.night-thread summary').click();
    await expect(page.locator('.night-mine').last()).toHaveText(first);
    await tap(page,'start-menu');
    await tap(page,'language',lang==='en'?'zh':'en');
    await page.locator('.night-thread summary').click();
    await expect(page.locator('.night-mine').last()).not.toHaveText(first);
    await page.locator('.pocket-link').click();
    await expect(page.locator('.prep-journey')).toBeVisible();
  });
}

test('phone offers retain the advisor whose card was tapped through confirmation and resume', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  const advisor = await seed(page,'admit');
  await resume(page);
  await openPocket(page);
  await tap(page,'decision-open',advisor.schoolId);
  await action(page,'decision-close').first().click();
  await page.locator('.pocket [data-app="gradapply"]').click();
  await page.locator('[data-action="offer-open"]').nth(1).click();
  await expect(page.locator('.pt-form')).toContainText(advisor.name.split(' ').at(-1));
  await tap(page,'offer-submit');
  await tap(page,'offer-begin');
  await resume(page);
  const id = await page.evaluate(async()=> (await import('/src/engine/save.js')).loadSave(localStorage).run.advisor.id);
  expect(id).toBe(advisor.id);
});

test('all denials stay sealed, open individually, and can be reread in the next cycle',async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await seed(page,'reject');
  await resume(page);
  await fits(page);
  await expect(action(page,'close-cycle')).toHaveCount(0);
  await expect(action(page,'decisions')).toHaveCount(0);
  await tap(page,'decision-open');
  const body = await page.locator('.pt-letter').innerText();
  await action(page,'decision-close').first().click();
  await tap(page,'close-cycle');
  await expect(page.locator('.prep-desk')).toContainText('Second application cycle');
  await page.locator('.desk-icon[data-app="mail"]').click();
  await page.locator('.mail-row').filter({hasText:/update on your application/}).first().click();
  await tap(page,'decision-read');
  await expect(page.locator('.pt-letter')).toHaveText(body,{useInnerText:true});
});

for (const lang of ['en','zh']) test(`phone programs, plans and first month fit at 320px in ${lang}`,async({page})=>{
  await page.setViewportSize({width:320,height:700});
  await seed(page,'application',lang);
  await resume(page);
  await fits(page);
  const apply = action(page,'apply').first();
  await apply.scrollIntoViewIfNeeded();
  const bounds = await apply.boundingBox();
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  await seed(page,'playing',lang);
  await resume(page);
  await openPocket(page);
  await fits(page);
  await tap(page,'start-project');
  await tap(page,'plan','research');
  await fits(page);
  await expect(action(page,'continue')).toBeEnabled();
  await tap(page,'continue');
  await expect(page.locator('.modal').last()).toBeVisible();
});

test('the transcript can pass one signed keepsake to the next applicant', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await seed(page,'playing');
  const from = await page.evaluate(async () => {
    const { loadSave,saveRun } = await import('/src/engine/save.js');
    const { finish } = await import('/src/engine/state.js');
    const { run,meta } = loadSave(localStorage);
    finish(run,'master','Mastered Out','Done');
    saveRun(localStorage,run,meta);
    return run.player.name;
  });
  await page.reload();
  await page.locator('.boot').click();
  await tap(page,'wiz-choice','continue');
  await tap(page,'wiz-next');
  await tap(page,'leave-note',1);
  await expect(page.locator('.next-note [role=status]')).toContainText(from);
  await page.locator('.ending-actions [data-action=new]').click();
  await tap(page,'wiz-choice','random');
  await tap(page,'wiz-next');
  await page.check('#eula');
  await tap(page,'wiz-next');
  await expect(page.locator('.inherited-note')).toContainText(from);
  const energy = Number(await page.locator('.em-val').first().textContent());
  await tap(page,'keep-note');
  await expect(page.locator('.em-val').first()).toHaveText(String(energy+3));
  await resume(page);
  await openPocket(page);
  await tap(page,'pocket-tab','record');
  await expect(page.locator('.inherited-note')).toContainText(from);
  await expect(action(page,'keep-note')).toHaveCount(0);
});

test('exchanging names brings the same Night Line caller into LabChat', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await seed(page,'playing');
  await page.evaluate(async()=>{
    const { loadSave,saveRun } = await import('/src/engine/save.js');
    const { dispatch } = await import('/src/engine/game.js');
    let { run,meta } = loadSave(localStorage);
    for (let index=0; index<4; index++) {
      if (index===3) run.month = 2;
      run = dispatch(run,{type:'NIGHT_REPLY', index, answer:0});
    }
    run.month = 12;
    saveRun(localStorage,run,meta);
  });
  await resume(page);
  await page.locator('.night-incoming').click();
  await tap(page,'night-reply',1);
  const caller = page.locator('.night-thread [data-app=chat]');
  const name = await caller.locator('span b').innerText();
  await caller.click();
  await expect(page.locator('.net-panel')).toContainText(name);
  await expect(page.locator('.net-panel')).toContainText('through Night Line');
  await tap(page,'net-talk');
  await expect(action(page,'net-talk')).toBeDisabled();
});
