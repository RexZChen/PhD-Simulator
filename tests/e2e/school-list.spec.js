import { test,expect } from '@playwright/test';

const action=(p,name,id)=>p.locator(`[data-action="journey-${name}"]${id?'[data-id="'+id+'"]':''}`);
const read=p=>p.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {shortlist}=await import('/src/engine/school-list.js');
  const {dreamSchool}=await import('/src/data/school-list.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {rng:s.rng,cash:s.player.stats.money,ids:shortlist(s).map(x=>x.school.id),dream:dreamSchool(s),
    filed:s.applications.map(x=>x.schoolId),opened:s.applications.filter(x=>x.opened).length};
});
async function fits(page) {
  const overflow=await page.locator('.reader,.j-prose,.j-school-grid,.j-school-row,.j-school-help,.j-auto-apply')
    .evaluateAll(items=>items.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]));
  expect(overflow).toEqual([]);
  const overlaps=await page.locator('.j-school-row select,.j-add-school select').evaluateAll(items=>items.filter(e=>{
    const box=e.getBoundingClientRect(),label=e.parentElement.getBoundingClientRect();
    return box.left<label.left-1 || box.right>label.right+1 || box.width<44 || box.height<40;
  }).map(e=>e.getAttribute('aria-label')));
  expect(overlaps).toEqual([]);
}
const picker=(p,id)=>p.locator(`select[data-school="${id}"]`);
const star=(p,id)=>p.locator(`button[data-mode=dream][data-school="${id}"]`);

async function ready(page,lang) {
  await page.goto('/');
  await page.evaluate(async lang=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {newJourney,choosePage,journeyMoment}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    let s=newJourney(prepareRun(drawApplicant(11)));
    for(let i=0;i<20;i++) {
      const m=journeyMoment(s);
      if(m.kind==='filing') break;
      s=choosePage(s,m.options[0].id);
    }
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },lang);
  await page.reload();
  await action(page,'start').tap();
  await expect(page.locator('[data-scene=filing]')).toBeVisible();
}

for(const [width,height,lang] of [[320,568,'zh'],[568,320,'en'],[390,844,'zh'],[1280,800,'en']]) {
  test.describe(`School shortlist at ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:width<900,hasTouch:true});
    test('replace, drop, add and star, reload, file the exact list, and reveal the result only when opened',async({page})=>{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await ready(page,lang);
      const original=await read(page);
      const dream=lang==='zh'?'斯坦福报大学':'Stanfurd';
      const cat=action(page,'auto-apply');
      const rows=page.locator('.j-school-row');
      await expect(rows).toHaveCount(6);
      await expect(cat).toBeInViewport({ratio:1});
      await expect(cat).toContainText('$615');
      await fits(page);
      await picker(page,'cornbelt').selectOption('stanfurd');
      await star(page,'stanfurd').tap();
      await expect(star(page,'stanfurd')).toHaveAttribute('aria-pressed','true');
      await expect(star(page,'stanfurd')).toHaveAccessibleName((lang==='zh'?'梦校':'Dream school')+' · '+dream);
      await expect(picker(page,'stanfurd').locator('option:checked')).toHaveText(dream);
      await expect(picker(page,'buffalonely').locator('option[value=stanfurd]')).toHaveCount(0);
      await picker(page,'stanfurd').selectOption('remove');
      await expect(rows).toHaveCount(5);
      await expect(cat).toContainText('$525');
      expect((await read(page)).dream).toBeNull();
      await page.locator('select[data-mode=add]').selectOption('state');
      await expect(rows).toHaveCount(6);
      await expect(star(page,'state')).toBeVisible();
      await page.locator('button[data-mode=reset]').tap();
      expect(await read(page)).toEqual(original);
      await picker(page,'cornbelt').selectOption('stanfurd');
      await star(page,'stanfurd').tap();
      for(const id of ['caltek','mitt','notreshame']) await picker(page,id).selectOption('remove');
      const final=await read(page);
      expect(final).toEqual({...original,dream:'stanfurd',ids:['buffalonely','stanfurd','wiscornsin']});
      await expect(cat).toContainText('$345');
      await fits(page);
      await page.reload();
      await action(page,'start').tap();
      expect(await read(page)).toEqual(final);
      await expect(star(page,'stanfurd')).toHaveAttribute('aria-pressed','true');
      await cat.tap();
      await expect(page.locator('[data-scene=letters]')).toBeVisible();
      const sealed=await read(page);
      expect(sealed.filed).toEqual(final.ids);
      expect(sealed.opened).toBe(0);
      expect([0,270,345]).toContain(final.cash-sealed.cash);
      await action(page,'choose','one').tap();
      await expect(page.locator('.j-receipt')).not.toContainText('★ '+dream);
      await action(page,'choose','one').tap();
      await expect(page.locator('.j-receipt')).toContainText('★ '+dream);
      expect((await read(page)).opened).toBe(2);
      expect(errors).toEqual([]);
    });
  });
}

for(const [width,height,lang] of [[320,568,'zh'],[568,320,'en'],[390,844,'zh'],[1280,800,'en']]) {
  test.describe(`Campus atlas · ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:width<900,hasTouch:true});
    test('zoom down to Boston, add a campus, search across islands, mark a dream, reload and send',async({page})=>{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await ready(page,lang);
      const original=await read(page);
      const atlas=page.locator('dialog.school-atlas');
      const area=id=>atlas.locator(`button[data-area="${id}"]`);
      const site=(id,act)=>atlas.locator(`[data-site="${id}"] [data-do="${act}"]`);
      const button=act=>atlas.locator(`[data-do="${act}"]`);
      const pen=atlas.locator('input');
      const layout=async()=>{
        const clipped=await atlas.locator('.usa-inner,.usa-tools,.usa-scroll,.usa-areas,.usa-row,.usa-tray,.usa-tabs,.usa-crumbs')
          .evaluateAll(rows=>rows.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className));
        expect(clipped).toEqual([]);
      };
      await expect(page.locator('.usa-cover .usa-dot')).toHaveCount(100);
      await page.locator('.usa-open').tap();
      await expect(atlas).toBeVisible();
      await expect(atlas.locator('[data-lit]')).toHaveCount(6);
      await layout();
      await area('northeast').tap();
      await atlas.locator('button[data-city=boston]').tap();
      await expect(atlas.locator('.usa-row')).toHaveCount(6);
      await atlas.locator('[data-pin=bu]').tap();
      await expect(atlas.locator('[data-site=bu] .usa-detail')).toContainText('$');
      await site('bu','add').tap();
      await layout();
      await expect(atlas.locator('[data-replace]')).toHaveCount(6);
      await page.keyboard.press('Escape');
      expect(await read(page)).toEqual(original);
      await site('bu','add').tap();
      await atlas.locator('[data-replace=cornbelt]').tap();
      await site('bu','dream').tap();
      await expect(site('bu','dream')).toHaveAttribute('aria-pressed','true');
      await button('back').tap();
      await button('back').tap();
      await area('hawaii').tap();
      await expect(atlas.locator('.usa-row')).toHaveCount(2);
      await site('hilo','add').tap();
      await atlas.locator('[data-replace=caltek]').tap();
      await pen.fill('UC');
      await expect(atlas.locator('.usa-row')).toHaveCount(10);
      await pen.fill(lang==='zh'?'阿拉斯加':'AK');
      await expect(atlas.locator('.usa-row')).toHaveCount(2);
      await site('fairbanks','add').tap();
      await atlas.locator('[data-replace=notreshame]').tap();
      await button('mine').tap();
      await layout();
      await expect(atlas.locator('.usa-row')).toHaveCount(6);
      await expect(atlas.locator('[data-lit=fairbanks]')).toHaveCount(1);
      await expect(atlas.locator('[data-lit=hilo]')).toHaveCount(1);
      await button('done').tap();
      await expect(atlas).toHaveCount(0);
      await fits(page);
      const after=await read(page);
      expect(after).toEqual({...original,dream:'bu',ids:['buffalonely','bu','wiscornsin','fairbanks','mitt','hilo']});
      await page.reload();
      await action(page,'start').tap();
      await expect(star(page,'bu')).toHaveAttribute('aria-pressed','true');
      await action(page,'auto-apply').tap();
      await expect(page.locator('[data-scene=letters]')).toBeVisible();
      expect((await read(page)).filed).toEqual(after.ids);
      expect(errors).toEqual([]);
    });
  });
}

for(const [width,height,lang] of [[320,568,'zh'],[568,320,'en']]) {
  test.describe(`Four seasons · ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:true,hasTouch:true});
    test('a tour has its own date and daylight and keeps the map selection intact',async({page})=>{
      const errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await ready(page,lang);
      const before=await read(page);
      await page.locator('.usa-open').tap();
      const atlas=page.locator('dialog.school-atlas'),viewer=page.locator('dialog.reel-town');
      const season=key=>viewer.locator(`button[data-reel="${key}"]`);
      for(const [id,q] of [['fairbanks','Fairbanks'],['alohastate','Honolulu']]) {
        await atlas.locator('input').first().fill(q);
        const row=atlas.locator(`[data-site="${id}"]`);
        await row.locator('[data-do=look]').tap();
        await row.locator('[data-do=seasons]').tap();
        await expect(viewer).toBeVisible();
        await expect(viewer.locator('canvas')).toBeInViewport({ratio:.99});
        await season('winter').tap();
        await expect(season('winter')).toHaveAttribute('aria-pressed','true');
        await expect(viewer.locator('.town-now span')).toContainText(id==='fairbanks'?/3 ?(时|h)/:/10 ?(时|h)/);
        const slider=viewer.locator('input');
        await slider.focus();
        await page.keyboard.press('End');
        await expect(viewer.locator('time')).toContainText('23:59');
        if(id==='fairbanks') await expect(viewer.locator('.town-stamp')).toContainText(/极光|Northern lights/);
        await season('summer').tap();
        if(id==='fairbanks') await expect(viewer.locator('.town-daylight')).toContainText(/次日|[+]1 day/);
        for(const k of ['spring','fall']) await season(k).tap();
        const clipped=await viewer.locator('.town-card,.town-header,.town-page,.town-seasons,.town-now,.town-locals')
          .evaluateAll(rows=>rows.filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className));
        expect(clipped).toEqual([]);
        await season('close').tap();
        await expect(viewer).toHaveCount(0);
        await expect(atlas).toBeVisible();
        await expect(row.locator('[data-do=seasons]')).toBeVisible();
      }
      await atlas.locator('[data-do=done]').tap();
      expect(await read(page)).toEqual(before);
      expect(errors).toEqual([]);
    });
  });
}
