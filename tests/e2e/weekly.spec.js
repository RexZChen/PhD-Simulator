import { test, expect } from '@playwright/test';

const action=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id==null?'':`[data-id="${id}"]`}`);
const day=(p,n)=>p.locator(`[data-action="journey-day"][data-day="${n}"]`);
const hour=(p,n)=>p.locator(`[data-action="journey-hour"][data-slot="${n}"]`);
const manual=p=>p.getByRole('dialog').locator('[data-comfort=handsOn]');

// Use the real opening choices to reach each bookmark. After that, all
// calendar edits go through the UI and assertions read the persisted save.
async function open(page,key,lang='en',seed=1) {
  await page.goto('/');
  await page.evaluate(async({key,lang,seed})=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    let run=enterJourney(prepareRun(drawApplicant(seed)),'story');
    for(let i=0;i<50;i++) {
      const m=journeyMoment(run);
      if(m.key===key) {
        const {error}=saveRun(localStorage,run,meta);
        if(error) throw Error(error);
        return;
      }
      const option=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0];
      if(!option) break;
      run=choosePage(run,option.id);
    }
    throw Error('Could not reach '+key);
  },{key,lang,seed});
  await resume(page);
}

async function resume(page) {
  await page.reload();
  await action(page,'start').tap();
  await action(page,'agenda').tap();
  await expect(page.getByRole('dialog')).toBeVisible();
  await action(page,'today').tap();
}

const read=page=>page.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {plans}=await import('/src/data/agenda.js');
  const {run,meta,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {rng:run.rng,month:run.month,page:run.journey.pages.length,plans:plans(run),
    manual:!!meta.settings.handsOn,asked:!!run.journey.pages.at(-1)?.handsOn};
});

const noOverflow=async page=>{
  const clipped=await page.getByRole('dialog').evaluate(el=>
    [el,...el.querySelectorAll('.j-sheet-body,.j-planner,.j-series,.j-projection,.j-venue-day,.j-venues,.j-categories button,.j-task')]
      .filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className));
  expect(clipped).toEqual([]);
};

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

for(const [width,height,lang,seed] of [[320,568,'zh',8],[390,844,'en',10]]) {
  test.describe(`Activity categories at ${width}px`,()=>{
    test.use({viewport:{width,height}});
    test('family and campus activities follow the applicant and keep the original shortcuts',async({page})=>{
      await open(page,'lab1',lang,seed);
      const before=await read(page);
      const category=id=>action(page,'category',id);
      const task=id=>action(page,'schedule',id);
      await expect(category('common')).toHaveAttribute('aria-pressed','true');
      await expect(category()).toHaveCount(8);
      await expect(task()).toHaveCount(8);
      await expect(task('shift')).toBeVisible();
      await category('campus').tap();
      await expect(task('international')).toBeVisible();
      await expect(task('firstgen')).toHaveCount(seed===8?1:0);
      await expect(task('international')).toBeInViewport();
      await noOverflow(page);
      await category('home').tap();
      await expect(task('storytime')).toHaveCount(seed===10?1:0);
      await expect(task('parentcall')).toHaveCount(seed===8?1:0);
      await hour(page,2).tap();
      await expect(category('home')).toHaveAttribute('aria-pressed','true');
      await noOverflow(page);
      await category('people').tap();
      await expect(task('coffee')).toContainText(seed===8?'欧达莉':'Ludovic');
      await expect(task('coffee')).toContainText('$5');
      expect(await read(page)).toEqual(before);
      await task('coffee').tap();
      await expect(page.locator('.j-projection')).toContainText('↓ $5');
      await expect(action(page,'fill')).toContainText('$35');
      await noOverflow(page);
      const source=await read(page);
      await action(page,'fill').tap();
      const batch=await read(page);
      expect(batch.plans).toHaveLength(8);
      expect(batch.plans.every(a=>a.ref && a.ref===source.plans[0].ref)).toBe(true);
      await action(page,'revise').tap();
      await category('common').tap();
      await action(page,'revise').tap();
      await action(page,'unfill').tap();
      await action(page,'revise').tap();
      expect(await read(page)).toEqual(source);
      await expect(task('shift')).toBeVisible();
      await noOverflow(page);
    });
  });
}

test('apply to free Fridays, undo only the copies, reload and add to a single copied week',async({page})=>{
  await open(page,'lab1');
  const first=await read(page);
  await expect(action(page,'schedule','crunch')).toBeDisabled();
  await hour(page,1).tap();
  await action(page,'schedule','study').tap();
  const original=await read(page);
  const fill=action(page,'fill');
  await expect(fill).toContainText('Sep 8, 15, 29 · Oct 6, 13, 20');
  await fill.tap();
  await expect(action(page,'unfill')).toContainText('Undo');
  await expect(day(page,29)).toHaveClass(/own/);
  await expect(day(page,22)).not.toHaveClass(/own/);
  await noOverflow(page);
  await action(page,'unfill').tap();
  expect(await read(page)).toEqual(original);
  await fill.tap();
  await manual(page).check();
  await expect(manual(page)).toBeChecked();
  const saved=await read(page);
  expect(saved).toMatchObject({rng:first.rng,month:first.month,page:first.page,manual:true});
  expect(saved.plans.map(a=>[a.week,a.day])).toEqual([[0,1],[1,8],[2,15],[3,29],[4,6],[5,13],[6,20]]);
  await resume(page);
  expect(await read(page)).toEqual(saved);
  await expect(manual(page)).toBeChecked();
  await expect(action(page,'unfill')).toHaveCount(0);
  await action(page,'month').last().tap();
  await day(page,13).tap();
  await expect(page.locator('.j-set')).toContainText('Study');
  await hour(page,2).tap();
  await action(page,'schedule','friend').tap();
  const edited=await read(page);
  expect(edited.plans[5]).toEqual(saved.plans[5]);
  expect(edited.plans[6]).toMatchObject({week:5,day:13,slot:2,id:'friend'});
  expect(edited.plans.filter(a=>a.week!==5)).toEqual(saved.plans.filter(a=>a.week!==5));
  await action(page,'agenda-switch').tap();
  await expect(page.locator('.j-pending')).toHaveCount(8);
  await action(page,'close').tap();
  await action(page,'choose','check').tap();
  await expect(page.locator('[data-key=span0]')).toBeVisible();
  expect((await read(page)).asked).toBe(true);
});

test('a family tradition is an option only in its week and cannot fill unrelated weeks',async({page})=>{
  await open(page,'lab1','zh',2);
  const culture=action(page,'category','culture');
  await culture.tap();
  await expect(action(page,'schedule','moon')).toHaveCount(0);
  await action(page,'month').last().tap();
  await expect(culture).toHaveAttribute('aria-label',/本周.*月饼/);
  await expect(culture).toHaveAttribute('aria-pressed','true');
  const moon=action(page,'schedule','moon');
  await expect(moon).toContainText('中秋');
  await expect(moon).toBeInViewport();
  await moon.tap();
  await expect(action(page,'repeat')).toHaveCount(0);
  await expect(action(page,'fill')).toHaveCount(0);
  await day(page,8).tap();
  await expect(culture).toHaveAttribute('aria-pressed','true');
  await expect(moon).toHaveCount(0);
  await action(page,'category','common').tap();
  await day(page,1).tap();
  await action(page,'revise').tap();
  await expect(moon).toHaveAttribute('aria-pressed','true');
  expect((await read(page)).plans).toMatchObject([{week:4,id:'moon'}]);
});

test('crunch previews costs, skips adjacent weeks, and one copied night can become time off',async({page})=>{
  await open(page,'course','zh');
  await hour(page,2).tap();
  await action(page,'schedule','crunch').tap();
  const quote=page.locator('.j-projection');
  await expect(quote).toContainText(/实验↑.*写稿↑.*健康↓.*精力↓.*希望→.*导师→/);
  await action(page,'fill').tap();
  const before=await read(page);
  expect(before.plans.map(a=>a.week)).toEqual([4,6,8,10]);
  expect(before.plans.every(a=>a.project==='project-1')).toBe(true);
  await day(page,8).tap();
  await expect(action(page,'schedule','crunch')).toBeDisabled();
  await expect(action(page,'schedule','crunch')).toContainText('至少隔一周');
  await action(page,'month').last().tap();
  await day(page,5).tap();
  await action(page,'revise').tap();
  await expect(action(page,'schedule','crunch')).toHaveAttribute('aria-pressed','true');
  await action(page,'schedule','break').tap();
  await expect(quote).toContainText(/健康↑.*精力↑.*希望↑/);
  expect((await read(page)).plans.map(a=>a.id)).toEqual(['crunch','crunch','break','crunch']);
  await noOverflow(page);
});

test('a summons locks its original appointment and cannot itself be copied or removed',async({page})=>{
  await open(page,'friday1');
  await action(page,'month').last().tap();
  await day(page,7).tap();
  await expect(hour(page,0)).toBeDisabled();
  await hour(page,2).tap();
  await action(page,'schedule','break').tap();
  await expect(action(page,'fill')).toBeVisible();
  await action(page,'close').tap();
  await action(page,'choose','0').tap();
  await action(page,'choose','reading').tap();
  await expect(page.locator('[data-key="spare"],[data-scene="meeting"]')).toBeVisible();
  if(await page.locator('[data-key="spare"]').isVisible()) await action(page,'choose','boxes').tap();
  await expect(page.locator('[data-scene=meeting]')).toBeVisible();
  await action(page,'agenda').tap();
  await expect(day(page,7)).toHaveAttribute('aria-pressed','true');
  await expect(hour(page,2)).toBeDisabled();
  for(const name of ['fill','unfill','repeat','schedule']) await expect(action(page,name)).toHaveCount(0);
  await expect(page.locator('.j-projection')).toHaveCount(0);
  expect((await read(page)).plans).toMatchObject([{week:20,day:7,slot:2,id:'break'}]);
});

test.describe('narrow calendar',()=>{
  test.use({viewport:{width:320,height:568}});
  test('two simulated deadlines share a day, rolling venues have no day and no time is consumed',async({page})=>{
    await open(page,'fund');
    const before=await read(page);
    const both=day(page,28);
    await expect(both).toHaveAttribute('aria-label',/In-game deadline/);
    await expect(both).toHaveAttribute('aria-label',/CoRLy/);
    await expect(both).toHaveAttribute('aria-label',/EMNLPlease/);
    await both.tap();
    const card=page.locator('.j-venue-day');
    await expect(card).toContainText(/EMNLPlease.*Aug 2029/);
    await expect(card).toContainText(/CoRLy.*Sep 2029/);
    await noOverflow(page);
    const list=page.locator('details.j-venues');
    await list.locator('summary').tap();
    await expect(list.locator('time[datetime="2029-05-28"]')).toHaveCount(2);
    await expect(list.getByRole('table')).toContainText('NeurIPSy');
    await expect(list.getByRole('table')).not.toContainText('TMLRgh');
    await expect(list).toContainText('Dates are simulated');
    await expect(card).toBeHidden();
    await noOverflow(page);
    await action(page,'month').last().tap();
    await list.locator('summary').tap();
    await expect(list).toContainText('Rolling only');
    await expect(list).toContainText('TMLRgh');
    await expect(list.locator('time')).toHaveCount(0);
    expect(await read(page)).toEqual(before);
  });
});
