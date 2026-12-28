import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

const action=(p,name)=>p.locator(`[data-action="${name}"]`);
const save=p=>p.evaluate(()=>localStorage.getItem('phdsim.academic-os.v2'));
async function completed(page,seed,lang) {
  await page.evaluate(async({seed,lang})=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const {enterJourney,journeyMoment,choosePage}=await import('/src/engine/journey.js');
    let s=enterJourney(prepareRun(drawApplicant(seed)));
    for(let i=0;i<140 && s.phase!=='ending';i++) {
      const m=journeyMoment(s);
      const option=m.options.find(o=>!o.detail?.ending && !o.detail?.endingOnFail) || m.options[0];
      s=choosePage(s,option.id);
    }
    if(!s.ending) throw new Error('The run did not finish.');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false,quiet:true});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw new Error(result.error);
  },{seed,lang});
  await page.reload();
  await action(page,'journey-last').click();
  await expect(page.locator('[data-scene=end]')).toBeVisible();
}

test.describe('A postcard to keep',()=>{
  test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

  test('only an ending unlocks the PNG, including an application ending with no campus',async({page,context})=>{
    await page.goto('/');
    await action(page,'journey-start').tap();
    await page.locator('.j-date').tap();
    await expect(action(page,'keep-postcard')).toHaveCount(0);
    await action(page,'journey-close').tap();
    await completed(page,131,'zh');
    await page.locator('.j-choices [data-action="journey-journal"]').tap();
    await expect(action(page,'keep-postcard')).toBeVisible();
    const before=await save(page);
    const network=[];
    page.on('request',req=>{if(/^https?:/.test(req.url())) network.push(req.url());});
    await context.setOffline(true);
    const pending=page.waitForEvent('download');
    await action(page,'keep-postcard').tap();
    const result=await pending;
    expect(result.suggestedFilename()).toMatch(/^phd-simulator-postcard-\d{4}\.\d{2}\.png$/);
    const file=await readFile(await result.path());
    expect(file.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
    expect([file.readUInt32BE(16),file.readUInt32BE(20)]).toEqual([1080,1440]);
    expect(await save(page)).toBe(before);
    expect(network).toEqual([]);
  });

  test('the desk is printed at three times its native resolution, and a typed name is private',async({page})=>{
    await page.goto('/');
    await completed(page,1,'en');
    const printed=await page.evaluate(async()=>{
      const {loadSave}=await import('/src/engine/save.js');
      const {deskPortrait}=await import('/src/ui/pixel-campus.js');
      const {souvenirCanvas}=await import('/src/ui/souvenir.js');
      const s=loadSave(localStorage).run;
      const before=JSON.stringify(s);
      const card=souvenirCanvas(s);
      const desk=deskPortrait(document.createElement('canvas'),s);
      const strip=desk.getContext('2d').getImageData(0,112,360,1).data;
      const copy=card.getContext('2d').getImageData(0,96+112*3,1080,3).data;
      const exact=copy.every((v,i)=>v===strip[Math.floor((i%4320)/12)*4+i%4]);
      const stable=before===JSON.stringify(s);
      s.drawn=false;
      s.player.name='An entered name';
      const first=souvenirCanvas(s).toDataURL();
      s.player.name='Another entered name';
      const second=souvenirCanvas(s).toDataURL();
      return {exact,stable,private:first===second,personal:first!==card.toDataURL()};
    });
    expect(printed).toEqual({exact:true,stable:true,private:true,personal:true});
  });
});
