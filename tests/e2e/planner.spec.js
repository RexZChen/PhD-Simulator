import { test,expect } from '@playwright/test';
import { openFeed } from './feed-helper.js';

const action=(p,a,id)=>p.locator(`[data-action="journey-${a}"]${id==null?'':`[data-id="${id}"]`}`);
const day=(p,n)=>p.locator(`.j-day[data-day="${n}"]`);
const hour=(p,n)=>p.locator(`.j-times [data-slot="${n}"]`);
const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {rng:s.rng,month:s.month,page:s.journey.pages.length,agenda:s.journey.agenda||[],
    purchases:s.journey.purchases||[],cash:s.player.stats.money,coursework:s.coursework,
    completed:s.journey.pages.at(-1),relationship:s.relationship.trust};
});

// Arrange a real reader bookmark. From here on every action comes from the
// visible UI, including the calendar edit which triggers the invitation.
async function open(page,{key='lab1',lang='en',broke=false,quiet=false,seed=1}={}) {
  await page.goto('/');
  await page.evaluate(async({key,seed,lang,broke,quiet})=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet,sound:false});
    let s=enterJourney(prepareRun(drawApplicant(seed)),'story');
    for(let i=0;i<150;i++){
      const m=journeyMoment(s);
      if(m.key===key || m.kind===key) break;
      if(!m.options.length) throw Error('Could not reach '+key);
      s=choosePage(s,(m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0]).id);
    }
    if(broke) s.player.stats.money=0;
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{key,seed,lang,broke,quiet});
  await page.reload();
  await action(page,'start').click();
}

async function fits(page) {
  const size=await page.evaluate(()=>{
    const areas=[...document.querySelectorAll('.j-shortcut,.j-phone-tour,.j-date,.v-degree,.j-speed,.j-bar .j-icon,.j-stat')];
    const rects=areas.map(el=>el.getBoundingClientRect()).filter(r=>r.height);
    return {
      overlap:rects.some((r,i)=>rects.slice(i+1).some(q=>r.bottom>q.top && r.top<q.bottom && r.right>q.left && q.right>r.left)),
      cropped:[...document.querySelectorAll('.reader,.j-sheet,.j-sheet-body,.j-times button,.j-task,.j-planner,.j-preset,.j-preset-estimate,.j-quick-tools,.j-quick-row')].some(el=>el.scrollWidth>el.clientWidth+1),
      small:areas.some(el=>el.tagName==='BUTTON' && el.getBoundingClientRect().height<43),
    };
  });
  expect(size).toEqual({overlap:false,cropped:false,small:false});
}

for(const [width,height,lang] of [[320,568,'en'],[390,844,'zh'],[568,320,'zh'],[844,390,'en'],[1270,810,'zh']]) {
  test.describe(`${width}×${height} · ${lang} planner`,()=>{
    test.use({viewport:{width,height},isMobile:width<900,hasTouch:true});
    test('edit, reschedule, remove, spend, reload and let the story do the work',async({page})=>{
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await open(page,{lang});
      const before=await read(page);
      await fits(page);
      await action(page,'agenda').tap();
      await expect(page.getByRole('dialog')).toBeVisible();
      await action(page,'today').tap();
      await expect(action(page,'month').first()).toBeDisabled();
      await expect(day(page,1)).toHaveAttribute('aria-current','date');
      const top=(await day(page,6).boundingBox()).y;
      await day(page,6).tap();
      await expect(hour(page,0)).toBeDisabled();
      await expect(hour(page,1)).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('.j-organizer')).toContainText(lang==='zh'?'亚布录':'Yarbrook');
      if(height>800) expect(Math.abs(top-(await day(page,6).boundingBox()).y)).toBeLessThan(2);
      await fits(page);
      await hour(page,2).tap();
      await action(page,'schedule','friend').tap();
      await expect(page.locator('.j-set')).toContainText('19:00');
      await action(page,'agenda-switch').tap();
      await expect(page.locator('.j-pending')).toHaveCount(1);
      await expect(page.locator('.j-invite').first()).toContainText('10:00');
      await page.locator('.j-pending').tap();
      await expect(day(page,6)).toHaveAttribute('aria-pressed','true');
      await day(page,7).tap();
      await hour(page,1).tap();
      await action(page,'schedule','study').tap();
      await expect(day(page,6)).toHaveClass(/own/);
      await expect(day(page,7)).toHaveClass(/own/);
      expect((await read(page)).agenda).toMatchObject([{id:'friend',day:6,slot:2},{id:'study',day:7,slot:1}]);
      await day(page,6).tap();
      await expect(page.locator('.j-set')).toContainText('19:00');
      await action(page,'schedule','clear').tap();
      await expect(page.locator('.j-set')).toHaveCount(0);
      await expect(day(page,7)).toHaveClass(/own/);
      await action(page,'close').tap();
      const scheduled=await read(page);
      expect(scheduled).toMatchObject({...before,agenda:[{id:'study',day:7,slot:1,week:0,page:before.page}]});
      await action(page,'wallet').tap();
      await action(page,'buy','bowl').tap();
      await expect(page.locator('.j-pocket-ticket')).toContainText('14');
      await expect(action(page,'buy')).toHaveCount(0);
      await action(page,'close').tap();
      await expect(action(page,'wallet')).toContainText(lang==='zh'?'看小票':'Receipt');
      const paid=await read(page);
      expect(paid).toMatchObject({cash:before.cash-14,rng:before.rng,page:before.page,agenda:scheduled.agenda});
      expect(paid.purchases).toHaveLength(1);
      await page.reload();
      await action(page,'start').tap();
      await action(page,'wallet').tap();
      await expect(page.locator('.j-pocket-ticket')).toContainText('14');
      await expect(action(page,'buy')).toHaveCount(0);
      await action(page,'close').tap();
      expect(await read(page)).toEqual(paid);
      await expect(page.locator('[data-key="lab1"]')).toBeVisible();
      await action(page,'choose','check').tap();
      await expect(page.locator('[data-key=course]')).toBeVisible();
      await expect(page.locator('.j-receipt')).toContainText(lang==='en'?'Study · Done':'复习功课 · 已完成');
      await expect(page.locator('.j-date')).toContainText(lang==='en'?'+1 mo':'+1 个月');
      await action(page,'agenda').tap();
      await expect(page.locator('.j-digest')).toBeInViewport();
      await page.locator('.j-digest summary').tap();
      await expect(page.locator('.j-digest p')).toContainText('+4');
      const after=await read(page);
      expect(after).toMatchObject({month:1,page:before.page+1,coursework:19,agenda:[{result:'done',id:'study'}]});
      expect(errors).toEqual([]);
    });
  });
}

test.describe('life between decisions',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

  test('weekly repeat previews only the free Fridays and saves separate editable blocks',async({page})=>{
    await open(page);
    await action(page,'agenda').tap();
    await action(page,'today').tap();
    await hour(page,1).tap();
    await action(page,'schedule','study').tap();
    const repeat=action(page,'repeat');
    await expect(repeat).toContainText('Sep 8, 15');
    await expect(repeat).not.toContainText('22');
    await repeat.tap();
    await expect(repeat).toContainText('Undo');
    await expect(page.locator('.j-day.own')).toHaveCount(3);
    await fits(page);
    await repeat.tap();
    await expect(page.locator('.j-day.own')).toHaveCount(1);
    await repeat.tap();
    await day(page,8).tap();
    await action(page,'revise').tap();
    await action(page,'schedule','break').tap();
    await expect(repeat).toHaveCount(0);
    await action(page,'agenda-switch').tap();
    await expect(page.locator('.j-pending')).toHaveCount(3);
    expect((await read(page)).agenda.sort((a,b)=>a.week-b.week).map(a=>a.id)).toEqual(['study','break','study']);
  });

  for(const [choice,result] of [['go','lost'],['decline','done']]) {
    test(`reserve a night off, meet the organizer and choose ${choice}`,async({page})=>{
      await open(page,{key:'friday1',lang:'zh'});
      await action(page,'agenda').tap();
      await action(page,'today').tap();
      await action(page,'month').last().tap();
      await expect(action(page,'month').last()).toBeDisabled();
      await expect(page.locator('.j-month')).toContainText('2029 年 2 月');
      await day(page,7).tap();
      await expect(hour(page,0)).toBeDisabled();
      await hour(page,2).tap();
      await action(page,'schedule','break').tap();
      await action(page,'close').tap();
      await action(page,'choose','0').tap();
      await action(page,'choose','reading').tap();
      await expect(page.locator('[data-key="spare"],[data-scene="meeting"]')).toBeVisible();
      if(await page.locator('[data-key="spare"]').isVisible()) await action(page,'choose','boxes').tap();
      await expect(page.locator('[data-scene=meeting]')).toBeVisible();
      await expect(page.locator('.j-prose')).toContainText('19:00');
      await action(page,'agenda').tap();
      await expect(day(page,7)).toHaveAttribute('aria-pressed','true');
      await expect(hour(page,2)).toBeDisabled();
      await expect(page.locator('.j-organizer')).toContainText('临时邀请');
      await expect(action(page,'schedule')).toHaveCount(0);
      await day(page,1).tap();
      await expect(action(page,'schedule','study')).toBeEnabled();
      await action(page,'agenda-switch').tap();
      await expect(page.locator('.j-pending.j-conflict')).toHaveCount(1);
      await action(page,'close').tap();
      await action(page,'choose',choice).tap();
      await expect(action(page,'agenda').locator('b')).toHaveText(result==='lost'?'!':'✓');
      await action(page,'agenda').tap();
      const last=page.locator('.j-digest details');
      await expect(last).toHaveAttribute('data-result',result);
      await last.locator('summary').tap();
      await expect(last.locator('p')).toContainText(result==='lost'?'五分钟':'睡着了');
      expect((await read(page)).agenda[0].result).toBe(result);
    });
  }

  test('a labmate opens the right card from a small notification. A zero wallet can book paid work',async({page})=>{
    await open(page,{key:'friday0',broke:true});
    const before=await read(page);
    await expect(action(page,'wallet')).toBeEnabled();
    await expect(action(page,'agenda')).toBeEnabled();
    await expect(action(page,'tour')).toHaveAttribute('data-service','slack');
    await fits(page);
    await action(page,'tour').tap();
    const card=page.locator('.j-feed-card[open]');
    await expect(card).toHaveAttribute('data-service','slack');
    await expect(card.locator('blockquote')).toContainText(/lab/i);
    await action(page,'close').tap();
    await expect(action(page,'tour')).toHaveCount(0);
    await openFeed(page);
    await expect(page.locator('.j-feed-card[data-service=slack]')).toHaveCount(1);
    await action(page,'close').tap();
    await action(page,'wallet').tap();
    await expect(action(page,'earn')).toBeEnabled();
    await expect(page.locator('[data-action=journey-buy]:enabled')).toHaveCount(0);
    await action(page,'earn').tap();
    await expect(page.locator('.j-times')).toBeVisible();
    expect(await read(page)).toEqual(before);
  });

  for(const quiet of [false,true]) test(quiet?'reduced motion keeps textual time and changes':'numbers and calendar pages animate exactly once on a choice',async({page})=>{
    await page.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'});
    await open(page);
    await expect(page.locator('.j-delta,.j-flip')).toHaveCount(0);
    await page.evaluate(()=>{
      window.cues=[];
      document.addEventListener('animationstart',e=>{
        if(e.target.matches('.j-delta,.j-flip')) window.cues.push([e.target.className,e.target.textContent]);
      });
    });
    await action(page,'choose','rush').tap();
    await expect(page.locator('[data-key=course]')).toBeVisible();
    await expect(page.locator('.j-date .j-elapsed')).toContainText('+1 mo');
    await expect(page.locator('[data-stat=health] .down')).toHaveCount(1);
    const cues=()=>page.evaluate(()=>window.cues);
    if(quiet) expect(await cues()).toEqual([]);
    else {
      await expect.poll(cues).toEqual(expect.arrayContaining([
        ['j-flip','SepOct'],['j-delta negative',expect.stringMatching(/^−/)],['j-delta positive',expect.stringMatching(/^\+/)],
      ]));
    }
    await expect(page.locator('.j-delta,.j-flip')).toHaveCount(0);
    const seen=await cues();
    await action(page,'file').tap();
    await action(page,'close').tap();
    expect(await cues()).toEqual(seen);
  });
});


for(const [width,height,lang] of [[320,568,'zh'],[390,844,'en'],[568,320,'en']]) {
  test.describe(`One-tap planning · ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:true,hasTouch:true});
    test('shuffle, book one month, undo, edit a block, then return to the same decision',async({page})=>{
      await open(page,{lang,quiet:true});
      const before=await read(page);
      const preset=id=>action(page,'preset',id);
      await action(page,'agenda').tap();
      await expect(page.locator('.j-preset')).toHaveCount(4);
      await expect(page.locator('.j-days')).toHaveCount(0);
      await expect(preset('study')).toBeInViewport();
      if(width>height) await expect(preset('social')).toBeInViewport();
      await expect(preset('cash')).toContainText('+$44');
      await expect(preset('social')).toContainText('−$5');
      const original=await preset('study').innerText();
      await fits(page);
      await preset('shuffle').tap();
      expect(await preset('study').innerText()).not.toBe(original);
      expect(await read(page)).toEqual(before);
      await preset('cash').tap();
      await expect(page.locator('.j-quick-row')).toHaveCount(4);
      const booked=await read(page);
      expect(booked).toEqual({...before,agenda:expect.any(Array)});
      expect(booked.agenda.map(a=>a.week)).toEqual([0,1,2,3]);
      expect(booked.agenda[0].id).toBe('shift');
      await fits(page);
      await page.locator('.j-quick-done').tap();
      await action(page,'agenda').tap();
      await expect(preset('undo')).toHaveText(lang==='zh'?'撤销':'Undo');
      await page.locator('.j-quick-row').first().tap();
      await preset('back').tap();
      await expect(preset('undo')).toBeVisible();
      expect(await read(page)).toEqual(booked);
      await preset('next').tap();
      await expect(preset('study')).toBeVisible();
      await expect(preset('undo')).toHaveCount(0);
      await preset('previous').tap();
      await preset('undo').tap();
      expect(await read(page)).toEqual(before);

      await preset('study').tap();
      await page.locator('.j-quick-row').first().tap();
      await expect(page.locator('.j-set')).toBeVisible();
      await action(page,'schedule','clear').tap();
      const edited=await read(page);
      expect(edited.agenda).toHaveLength(3);
      await preset('back').tap();
      await expect(preset('undo')).toHaveCount(0);
      await preset('rest').tap();
      await action(page,'fold').tap();
      const saved=await read(page);
      expect(saved.agenda.slice(0,3)).toEqual(edited.agenda);
      expect(saved.agenda.at(-1)).toMatchObject({week:0,id:'swim'});
      await page.reload();
      await action(page,'start').tap();
      expect(await read(page)).toEqual(saved);
      await expect(page.locator('[data-key="lab1"]')).toBeVisible();
      await action(page,'agenda').tap();
      await expect(preset('undo')).toBeVisible();
      await action(page,'fold').tap();
      await action(page,'choose','check').tap();
      expect((await read(page)).agenda.every(a=>a.result==='done')).toBe(true);
    });
  });
}
