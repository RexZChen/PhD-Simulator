import { test, expect } from '@playwright/test';

test.use({viewport:{width:320,height:568},isMobile:true,hasTouch:true});

const button=(page,key,id)=>page.locator('[data-action="journey-'+key+'"]'+(id?'[data-id="'+id+'"]':''));
const resume=async page=>{
  await page.reload();
  await button(page,'start').tap();
};
const saved=page=>page.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {run:s,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {seed:s.seed,name:s.player.name,form:s.originalForm??null,dives:s.journey.dives??null,
    decisions:s.journey.pages.map(p=>p.choice),kept:s.deskNote?.kept??false};
});

async function open(page,gift=false) {
  await page.goto('/');
  await page.evaluate(async gift=>{
    const {drawApplicant}=await import('/src/engine/state.js');
    const {prepareRun}=await import('/src/engine/game.js');
    const {enterJourney}=await import('/src/engine/journey.js');
    const {emptyMeta,saveRun}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:gift?'en':'zh',quiet:true,sound:false});
    const s=enterJourney(prepareRun(drawApplicant(1)),'story');
    if(gift) s.deskNote={id:1,from:'Last student',kept:false};
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },gift);
  await resume(page);
}

test('small phone · three draws, reload, cancel, edit and commit without choosing an application route',async({page})=>{
  await open(page);
  const dive=button(page,'dive'),edit=button(page,'custom');
  await expect(dive).toContainText('重抽背景');
  for(let n=1;n<=3;n++) {
    await expect(edit).toHaveCount(0);
    const previous=await dive.getAttribute('data-turn');
    await dive.tap();
    await expect(dive).not.toHaveAttribute('data-turn',previous);
    expect(await saved(page)).toMatchObject({dives:n,decisions:[],form:null});
    if(n===2) await resume(page);
  }
  await expect(edit).toContainText('自定义');
  const original=await saved(page);
  await edit.tap();
  const panel=page.getByRole('dialog'),form=panel.locator('#j-create');
  await expect(form.locator('select')).toHaveCount(10);
  const issues=await panel.evaluate(el=>{
    const problems=el.scrollWidth>el.clientWidth+1?['sheet overflow']:[];
    for(const box of el.querySelectorAll('input,select')) {
      const {left,right,height}=box.getBoundingClientRect();
      if(left<0 || right>innerWidth+1 || height<44) problems.push({field:box.name,left,right,height});
    }
    return problems;
  });
  expect.soft(issues).toEqual([]);
  await form.locator('[name=name]').fill('临时名字');
  await page.keyboard.press('1');
  await button(page,'close').tap();
  await expect(panel).toHaveCount(0);
  expect(await saved(page)).toEqual(original);

  await edit.tap();
  await expect(form.locator('[name=name]')).toHaveValue(original.name);
  const name='叶子 <3';
  await form.locator('[name=name]').fill(name);
  for(const [key,value] of Object.entries({origin:'kr',household:'parent',means:'tight',tradition:'iftar'}))
    await form.locator('[name='+key+']').selectOption(value);
  await form.locator('button[type=submit]').tap();
  await expect(panel).toHaveCount(0);
  const result=await saved(page);
  expect(result).toMatchObject({name,dives:3,decisions:[],form:{origin:'kr',international:true,
    household:'parent',means:'tight',tradition:'iftar',diy:'yes'}});
  await resume(page);
  expect(await saved(page)).toEqual(result);
  await edit.tap();
  await expect(form.locator('[name=name]')).toHaveValue(name);
  await expect(form.locator('[name=tradition]')).toHaveValue('iftar');
  await button(page,'close').tap();
  await button(page,'choose','rent').tap();
  await expect(dive).toHaveCount(0);
  await expect(edit).toHaveCount(0);
  await resume(page);
  expect(await saved(page)).toMatchObject({name,dives:null,decisions:['rent']});
  await expect(dive).toHaveCount(0);
});

test('a predecessor’s gift precedes all redraws and a stale button cannot replace the file twice',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await open(page,true);
  const dive=button(page,'dive');
  await expect(dive).toHaveCount(0);
  await button(page,'choose','keep').tap();
  await expect(dive).toContainText('Draw again');
  const old=await dive.getAttribute('data-turn');
  await dive.tap();
  await expect(dive).not.toHaveAttribute('data-turn',old);
  const first=await saved(page);
  expect(first).toMatchObject({kept:true,dives:1,decisions:['keep']});
  // Re-deliver the first control with its stale token to the live event handler.
  await dive.evaluate((button,token)=>{
    const stale=button.cloneNode(true);
    stale.dataset.turn=token;
    button.after(stale);
    stale.click();
    stale.remove();
  },old);
  expect(await saved(page)).toEqual(first);
  await resume(page);
  expect(await saved(page)).toEqual(first);
  await dive.tap();
  await dive.tap();
  await button(page,'custom').tap();
  const form=page.locator('#j-create');
  await form.locator('[name=name]').fill('N. Arc');
  await form.locator('[type=submit]').tap();
  await resume(page);
  expect(await saved(page)).toMatchObject({name:'N. Arc',decisions:['keep'],kept:true,dives:3});
  await expect(button(page,'choose','keep')).toHaveCount(0);
  await expect(button(page,'choose','topic')).toBeVisible();
});

test('changing the home country and tradition updates a suggested name but keeps a typed one',async({page})=>{
  await open(page);
  for(let n=0;n<3;n++) await button(page,'dive').tap();
  await button(page,'custom').tap();
  const form=page.locator('#j-create');
  const name=form.locator('[name=name]');
  const country=form.locator('[name=origin]');
  const first=await country.inputValue();
  await country.selectOption(first==='cn'?'in':'cn');
  await expect(name).toHaveValue('');
  await country.selectOption('cn');
  await form.locator('[name=tradition]').selectOption('choir');
  await form.locator('[type=submit]').tap();
  const generated=await saved(page);
  expect(generated.name).toMatch(/^(Muen Xu|Yinuo Liang|Jiaen Lin|Wenbo Gu)$/);
  await resume(page);
  expect(await saved(page)).toEqual(generated);
  await button(page,'custom').tap();
  await name.fill('林知夏');
  await country.selectOption('ca');
  await form.locator('[name=tradition]').selectOption('iftar');
  await expect(name).toHaveValue('林知夏');
  await form.locator('[type=submit]').tap();
  expect((await saved(page)).name).toBe('林知夏');
});
