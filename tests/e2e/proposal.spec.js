import { test,expect } from '@playwright/test';

const button=(page,id)=>page.locator(`[data-action="journey-choose"][data-id="${id}"]`);
const start=page=>page.locator('[data-action="journey-start"]').tap();
const file=page=>page.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {at:s.milestones.proposalMonth,meetings:s.journey.pages.filter(p=>p.kind==='proposalTalk')};
});

for(const [width,height,lang] of [[320,568,'zh'],[568,320,'en'],[390,844,'zh']]) {
  test.describe(`Booking a qualifying exam at ${width}px`,()=>{
    test.use({viewport:{width,height},isMobile:true,hasTouch:true});
    test('three real first-author acceptances unlock the conversation, with a plan still due after reload',async({page})=>{
      await page.goto('/');
      await page.evaluate(async lang=>{
        const {drawApplicant}=await import('/src/engine/state.js');
        const {prepareRun}=await import('/src/engine/game.js');
        const {newJourney,choosePage,journeyMoment}=await import('/src/engine/journey.js');
        const {emptyMeta,saveRun}=await import('/src/engine/save.js');
        let s=newJourney(prepareRun(drawApplicant(1)));
        for(let i=0;i<130;i++) {
          const m=journeyMoment(s);
          if(m.kind==='proposalTalk' && m.key==='ask') break;
          if(!m.options.length) throw Error('This route ended before candidacy');
          s=choosePage(s,(m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail)||m.options[0]).id);
        }
        if(s.counts.accepted<3) throw Error('Not enough first-author acceptances');
        const meta=emptyMeta();
        Object.assign(meta.settings,{lang,quiet:true,sound:false});
        const saved=saveRun(localStorage,s,meta);
        if(saved.error) throw Error(saved.error);
      },lang);
      await page.reload();
      await start(page);
      await expect(page.locator('[data-scene=proposalTalk][data-key=ask]')).toBeVisible();
      await expect(page.locator('.j-prose')).toContainText('3/3');
      const date=(await button(page,'slot').locator('small').innerText()).split(' · ')[0];
      await button(page,'slot').tap();
      await expect(page.locator('[data-scene=proposalTalk][data-key=plan]')).toBeVisible();
      const request=await file(page);
      expect(request.at).toBeNull();
      expect(request.meetings.at(-1)).toMatchObject({choice:'slot',result:'requested'});
      await page.reload();
      await start(page);
      await expect(page.locator('.j-prose')).toContainText(date);
      await expect(button(page,'test')).toContainText(lang==='zh'?'找出反例':'Find a counterexample');
      for(const id of ['test','bridge','field']) await expect(button(page,id)).toBeVisible();
      expect(await page.locator('.reader,.j-prose,.j-choice,.j-choices').evaluateAll(elements=>
        elements.every(e=>e.scrollWidth<=e.clientWidth+1))).toBe(true);
      await button(page,'field').tap();
      const signed=await file(page);
      expect(signed.at).toBe(request.meetings.at(-1).value);
      expect(signed.meetings.at(-1)).toMatchObject({choice:'field',result:'signed',value:signed.at});
      await expect(page.locator('.j-alert')).toHaveCount(0);
    });
  });
}
