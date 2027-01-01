import { test, expect } from '@playwright/test';

const action=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id?`[data-id="${id}"]`:''}`);
const hour=(p,n)=>p.locator(`.j-times [data-slot="${n}"]`);
const day=(p,n)=>p.locator(`.j-day[data-day="${n}"]`);
const cell=(p,d,i)=>p.locator(`.cal-week [data-day="${d}"][data-slot="${i}"]`);
const mode=(p,name)=>p.locator(`.cal-mode [data-view="${name}"]`);

// Reach the first lab decision by playing the real opening. From that point
// the only writes to the save are the player's taps, including on reload.
async function open(page,lang) {
  await page.goto('/');
  await expect(action(page,'start')).toBeVisible();
  await page.evaluate(async lang=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    let s=enterJourney(prepareRun(drawApplicant(1)),'story');
    for(let i=0;i<40;i++) {
      const m=journeyMoment(s);
      if(m.key==='lab1') {
        const {error}=saveRun(localStorage,s,meta);
        if(error) throw Error(error);
        return;
      }
      const next=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
      s=choosePage(s,next.id);
    }
    throw Error('Could not reach lab1');
  },lang);
  await resume(page);
}

async function resume(page) {
  await page.reload();
  await action(page,'start').tap();
  await expect(page.locator('[data-key="lab1"]')).toBeVisible();
}

const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {plans}=await import('/src/data/agenda.js');
  const {run,error}=loadSave(localStorage);
  if(error) throw Error(error);
  const rows=plans(run);
  return {month:run.month,page:run.journey.pages.length,rng:run.rng,
    coursework:run.coursework,career:run.career,money:run.player.stats.money,
    slots:rows.map(a=>[a.week,a.day,a.slot,a.id]),
    results:rows.map(a=>a.result||'pending'),notes:rows.map(a=>a.note??null)};
});

async function checkView(page,name) {
  await expect(mode(page,name)).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.j-planner')).toHaveAttribute('data-view',name);
  const cropped=await page.locator('.j-sheet-body,.j-planner,.cal-mode,.cal-week,.j-times,.j-days,.cal-moving')
    .evaluateAll(rows=>rows.filter(r=>r.scrollWidth>r.clientWidth+1).map(r=>r.className));
  expect(cropped).toEqual([]);
}

async function book(page,slot,id) {
  await hour(page,slot).tap();
  await action(page,'schedule',id).tap();
  await expect(hour(page,slot)).toHaveClass(/cm-own/);
  await expect(page.locator('.j-set')).toContainText(['10:00','14:00','19:00'][slot]);
  await expect(page.locator('.j-picker')).toHaveCount(0);
}

for(const [lang,width,height] of [['zh',390,844],['en',360,740]]) {
  test.describe(`Calendar · ${lang} · ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:true,hasTouch:true});
    const zh=lang==='zh';

    test('add three times, replace one, cancel a conflict, move a different date and settle two months',async({page})=>{
      // This also revisits the first month through three historical views
      // and returns to a still-editable October before the last two choices.
      test.setTimeout(90_000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await open(page,lang);
      const before=await read(page);
      await action(page,'agenda').tap();
      await mode(page,'day').tap();
      await checkView(page,'day');
      await book(page,2,'jobs');
      await book(page,0,'study');
      await book(page,1,'friend');
      await expect(page.locator('.j-times .cm-own')).toHaveCount(3);
      expect((await read(page)).slots).toEqual([[0,1,0,'study'],[0,1,1,'friend'],[0,1,2,'jobs']]);
      await action(page,'revise').tap();
      await expect(page.locator('.j-picker h4')).toContainText(zh?'替换安排':'Replace plan');
      await action(page,'schedule','break').tap();
      const first=[[0,1,0,'study'],[0,1,1,'break'],[0,1,2,'jobs']];
      expect((await read(page)).slots).toEqual(first);
      await action(page,'step').last().tap();
      await book(page,2,'friend');
      const walk=await page.locator('.j-set b').first().textContent();
      expect(walk).toContain(zh?'散步':'Walk with Cosima');
      const four=await read(page);
      expect(four.slots).toEqual([...first,[0,2,2,'friend']]);

      await mode(page,'week').tap();
      await checkView(page,'week');
      await expect(page.locator('.cal-week .cm-own')).toHaveCount(4);
      await cell(page,2,2).tap();
      await action(page,'move').tap();
      await cell(page,1,1).tap();
      await expect(action(page,'move-here')).toBeDisabled();
      await expect(action(page,'move-here')).toContainText(zh?'已被占用':'taken');
      expect(await read(page)).toEqual(four);
      await action(page,'move-cancel').tap();
      await expect(cell(page,2,2)).toHaveClass(/cm-own/);
      await expect(page.locator('.j-set b').first()).toHaveText(walk);
      expect(await read(page)).toEqual(four);

      await action(page,'move').tap();
      await mode(page,'month').tap();
      await checkView(page,'month');
      await expect(day(page,1).locator('.cm-own')).toHaveCount(3);
      await day(page,30).tap();
      await hour(page,1).tap();
      await expect(action(page,'move-here')).toBeEnabled();
      expect(await read(page)).toEqual(four);
      await action(page,'move-here').tap();
      await expect(day(page,2).locator('.cm-own')).toHaveCount(0);
      await expect(day(page,30).locator('.cm-own')).toHaveCount(1);
      expect((await read(page)).slots).toEqual([...first,[3,30,1,'friend']]);
      await day(page,2).tap();
      await book(page,2,'practice');
      await day(page,30).tap();
      await mode(page,'day').tap();
      await action(page,'step').last().tap();
      await expect(page.locator('.j-month h3')).toContainText(zh?'10 月 1 日':'Oct 1');
      await book(page,2,'shift');
      const all=[...first,[0,2,2,'practice'],[3,30,1,'friend'],[4,1,2,'shift']];
      const saved=await read(page);
      expect(saved).toEqual({...before,slots:all,results:Array(6).fill('pending'),notes:Array(6).fill(null)});
      await action(page,'close').tap();
      await resume(page);
      expect(await read(page)).toEqual(saved);
      await action(page,'agenda').tap();
      await expect(page.locator('.j-quick-row')).toHaveCount(5);
      await action(page,'agenda-switch').tap();
      await expect(page.locator('.j-pending')).toHaveCount(6);
      await page.locator('.j-pending[data-month="1"][data-slot="2"]').tap();
      await expect(page.locator('.j-set')).toContainText(zh?'校内打工':'Campus shift');
      await action(page,'close').tap();

      await action(page,'choose','check').tap();
      await expect(page.locator('[data-key="course"]')).toBeVisible();
      const october=await read(page);
      expect(october).toMatchObject({month:1,page:before.page+1,slots:all,coursework:19,career:1,
        results:['done','done','done','done','done','pending']});
      expect(october.notes).toEqual([0,1,2,3,4].map(i=>october.notes[0]+i).concat(null));

      // The digest and every calendar view can reopen the same receipt.
      // Past dates must not borrow this month's recurring classes or meetings.
      await action(page,'agenda').tap();
      await page.locator('.j-digest summary').tap();
      await page.locator('.j-digest .cal-history-link').tap();
      await checkView(page,'day');
      await expect(page.locator('.cal-receipt')).toContainText(zh?'联系亲友':'Catch up');
      await mode(page,'month').tap();
      await checkView(page,'month');
      await expect(day(page,1).locator('.cm-done')).toHaveCount(3);
      await expect(page.locator('.j-days .cm-class,.j-days .cm-fixed')).toHaveCount(0);
      await day(page,6).tap();
      await expect(page.locator('.j-plan-note')).toContainText(zh?'没有个人安排':'No personal plans');
      await day(page,1).tap();
      await hour(page,0).tap();
      await expect(page.locator('.cal-receipt')).toContainText('+4');
      await mode(page,'week').tap();
      await checkView(page,'week');
      await expect(cell(page,1,0)).toHaveClass(/cm-done/);
      await cell(page,1,1).tap();
      await expect(page.locator('.cal-receipt')).toContainText(zh?'休息两小时':'Time off');
      await expect(page.locator('.j-picker,.cal-edit,.j-series,.j-repeat,.j-organizer')).toHaveCount(0);
      await action(page,'preset','back').tap();
      await expect(page.locator('.j-quick-row')).toHaveCount(1);
      await expect(page.locator('.j-quick-row')).toContainText(zh?'校内打工':'Campus shift');
      await action(page,'close').tap();
      expect(await read(page)).toEqual(october);
      await action(page,'choose','class').tap();
      await action(page,'choose','hold').tap();
      await expect.poll(async()=>(await read(page)).results).toEqual(Array(6).fill('done'));
      const finished=await read(page);
      expect(finished.slots).toEqual(all);
      expect(finished.notes.slice(0,5)).toEqual(october.notes.slice(0,5));
      expect(finished.notes[5]).toBeGreaterThan(finished.notes[4]);
      expect(errors).toEqual([]);
    });

    test('a real course opens from the week, with class details and a separate lab reservation',async({page})=>{
      await open(page,lang);
      const before=await read(page);
      await action(page,'agenda').tap();
      const next=page.locator('.cal-next');
      await expect(next).toContainText(zh?'每周 3 节':'3/wk');
      await next.tap();
      await checkView(page,'week');
      const section=page.locator('.cal-week .cm-class[data-day="1"]');
      await expect(section).toHaveAttribute('title',zh?'12:30–13:45 · 习题课 · 计算机楼 112':'12:30–13:45 · Problem Session · CS 112');
      await section.tap();
      await checkView(page,'day');
      const lesson=page.locator('.cal-class[data-course="section"]');
      await expect(lesson.locator('p')).toBeHidden();
      await lesson.locator('summary').tap();
      await expect(lesson.locator('p')).toBeVisible();
      await expect(lesson.locator('p')).toContainText(zh?'助教准备带两道':'The TA is bringing two');
      await expect(page.locator('.cal-rail .cm-free')).toHaveCount(3);
      await mode(page,'week').tap();
      await action(page,'step').last().tap();
      await expect(cell(page,6,0)).toBeDisabled();
      await expect(cell(page,6,0)).toContainText(zh?'组会':'Lab');
      await page.locator('.cal-week .cm-class[data-day="6"]').tap();
      await checkView(page,'day');
      await expect(hour(page,0)).toBeDisabled();
      await expect(hour(page,1)).toBeEnabled();
      await expect(page.locator('.cal-class summary')).toContainText(zh?'高级算法':'Advanced Algorithms');
      await mode(page,'month').tap();
      await checkView(page,'month');
      await expect(day(page,6)).toHaveAttribute('aria-pressed','true');
      await expect(day(page,6).locator('.cm-class')).toHaveCount(1);
      await expect(day(page,6).locator('.cm-fixed')).toHaveCount(1);
      await expect(day(page,6).locator('.cm-own')).toHaveCount(0);
      expect(await read(page)).toEqual(before);
    });
  });
}

test.describe('Regular terms, 320px',()=>{
  test.use({viewport:{width:320,height:680},isMobile:true,hasTouch:true});
  for(const lang of ['en','zh']) test('repeat a week, change one afternoon, then change the rest · '+lang,async({page})=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await open(page,lang);
    const before=await read(page);
    await action(page,'agenda').tap();
    await mode(page,'week').tap();
    await book(page,1,'study');
    await book(page,2,'paper');
    await page.locator('.term-bar [data-id="week"]').tap();
    await expect(page.locator('.term-list>div')).toHaveCount(2);
    await page.locator('.term-misses summary').tap();
    await expect(page.locator('.term-misses')).toContainText(lang==='zh'?'导师例会':'One-on-one');
    const slots=(await read(page)).slots;
    expect(slots.filter(a=>a[3]==='study').map(a=>a[1])).toEqual([1,8,15,29,6,13,20]);
    expect(slots.find(a=>a[1]===22 && a[2]===1)).toBeUndefined();
    await checkView(page,'week');
    await resume(page);
    await action(page,'agenda').tap();
    await mode(page,'month').tap();
    await day(page,8).tap();
    await hour(page,1).tap();
    await expect(action(page,'scope','one')).toHaveAttribute('aria-pressed','true');
    await action(page,'schedule','clear').tap();
    expect((await read(page)).slots).toEqual(slots.filter(a=>a[1]!==8 || a[2]!==1));
    await day(page,15).tap();
    await hour(page,1).tap();
    await action(page,'scope','future').tap();
    await action(page,'revise').tap();
    await action(page,'schedule','break').tap();
    const after=await read(page);
    expect(after.rng).toEqual(before.rng);
    expect(after.slots.filter(a=>a[2]===1)).toEqual([[0,1,1,'study'],[2,15,1,'break'],[3,29,1,'break'],
      [4,6,1,'break'],[5,13,1,'break'],[6,20,1,'break']]);
    await action(page,'routine-list').tap();
    await action(page,'routine-stop','1').tap();
    await checkView(page,'month');
    expect((await read(page)).slots.filter(a=>a[2]===2)).toEqual([[0,1,2,'paper']]);
    await day(page,2).tap();
    await book(page,0,'friend');
    await page.locator('.term-bar [data-id="month"]').tap();
    await expect(page.locator('.term-bar')).toContainText(lang==='zh'?'每月 2 日':'Day 2 monthly');
    await mode(page,'day').tap();
    await checkView(page,'day');
    await book(page,1,'jobs');
    await page.locator('.term-bar [data-id="day"]').tap();
    expect((await read(page)).slots.filter(a=>a[3]==='jobs').length).toBeGreaterThan(30);
    expect(errors).toEqual([]);
  });
});

test.describe('A local grocery run',()=>{
  test.use({viewport:{width:320,height:680},isMobile:true,hasTouch:true});
  for(const lang of ['zh','en']) test('checkout, book and keep a weekly store after reload · '+lang,async({page})=>{
    await open(page,lang);
    const before=await read(page);
    await action(page,'wallet').first().tap();
    const list=page.locator('.grocery-list');
    await list.locator('summary').tap();
    await expect(list).toContainText('Trader Jokes');
    await expect(list).toContainText(lang==='zh'?'陈皮鸡':'Orange chicken');
    await action(page,'market','basket-trader').tap();
    await expect(page.locator('.j-pocket-ticket')).toContainText('Trader Jokes');
    await expect(page.locator('.j-pocket-ticket')).toContainText('−$19');
    await expect(action(page,'market')).toHaveCount(0);
    await resume(page);
    await action(page,'agenda').first().tap();
    await mode(page,'week').tap();
    await hour(page,1).tap();
    await action(page,'category','life').tap();
    await list.locator('summary').tap();
    await list.locator('[data-store="costco"]').tap();
    await expect(page.locator('.j-set')).toContainText('Costly Co');
    await expect(page.locator('.j-set')).toContainText('$36');
    await page.locator('.term-bar [data-id="week"]').tap();
    await expect(page.locator('.term-list')).toContainText('Costly Co');
    await resume(page);
    const after=await read(page);
    expect(after.rng).toEqual(before.rng);
    expect(after.money).toEqual(before.money-19);
    expect(after.slots.length).toBeGreaterThan(3);
    await action(page,'agenda').first().tap();
    await page.locator('.term-toggle').tap();
    await expect(page.locator('.term-list')).toContainText('Costly Co');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
