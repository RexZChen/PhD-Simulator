import {personName} from '../../src/i18n/people.js';
import {test,expect} from '@playwright/test';
import {readUntil,start,scene,pick} from '../reader-helpers.js';

test.use({viewport:{width:375,height:720},hasTouch:true,isMobile:true});
const button=(p,action,id)=>p.locator('[data-action="journey-'+action+'"]'+(id?'[data-id="'+id+'"]':'')).first();
const tap=(p,action,id)=>button(p,action,id).tap();
const choose=(p,id)=>tap(p,'choose',id);
const at=(p,kind)=>expect(p.locator('[data-scene]')).toHaveAttribute('data-scene',kind);
const saved=p=>p.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);

async function open(page,s,lang='en') {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,sound:false,quiet:true});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang});
  await page.reload();
  await tap(page,s.ending?'last':'start');
}

test('the first warning can lead to a real joint filing and a month of waiting',async({page})=>{
  const s=readUntil(4,'audit');
  await open(page,s,'zh');
  await expect(page.locator('.i-slip')).toContainText('截止');
  const pair=button(page,'choose','together');
  const friend=personName(scene(s).info.partner.name.split(' ')[0],'zh');
  await expect(pair).toContainText(friend);
  await expect(pair).toContainText('健康 −7');
  await pair.tap();
  await at(page,'portfolio');
  const next=await saved(page);
  expect(next.month).toBe(s.month);
  const proof=next.journey.pages.at(-1);
  expect(proof.result).toBe(scene(s).info.partner.id);
  expect(proof.impact).toMatchObject({health:-7,energy:-19});
  await choose(page,'research');
  await at(page,'submit');
  await choose(page,'ijcaiguess');
  await at(page,'deadline');
  await choose(page,'freeze');
  await at(page,'paper');
  const mail=await saved(page);
  expect(mail.month).toBe(s.month+1);
  expect(mail.story.mail.letters).toContainEqual(expect.objectContaining({id:proof.ref,attempt:proof.value}));
  await page.reload();
  await tap(page,'start');
  await at(page,'paper');
  await choose(page,'open');
  await expect(page.locator('[data-scene]')).not.toHaveAttribute('data-scene','paper');
  expect((await saved(page)).counts.accepted).toBeGreaterThan(s.counts.accepted);
});

test('an earlier one-button MS now offers a wait, a cosigner and a signature that can be put down',async({page})=>{
  let s=start(4);
  s.journey.reconstructing=true;
  while(!(scene(s).kind==='petition' && scene(s).options.length===1)) {
    const m=scene(s);
    const option=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    if(!option) throw Error('Old hearing not found');
    s=pick(s,option.id);
  }
  delete s.journey.reconstructing;
  await open(page,s);
  await at(page,'hearing');
  await expect(button(page,'choose','cosign')).toBeVisible();
  await choose(page,'master');
  await expect(page.locator('.i-file')).toContainText('MS');
  expect((await saved(page)).ending).toBeFalsy();
  await page.getByRole('button',{name:'Put the pen down'}).tap();
  await at(page,'hearing');
  await choose(page,'wait');
  await at(page,'paper');
  await choose(page,'open');
  await at(page,'negotiate');
  await choose(page,'do');
  await at(page,'exam');
  expect((await saved(page)).month).toBe(40);
});

test('a last rejection does not ask for pointless revisions and a signed exit has an earlier way back',async({page})=>{
  const s=readUntil(start(195,'quick'),'hearing');
  await open(page,pick(s,'file'),'zh');
  await choose(page,'open');
  await at(page,'hearing');
  await choose(page,'job');
  await expect(page.getByRole('dialog')).toContainText('学院已经');
  await tap(page,'sign','job');
  await at(page,'end');
  expect((await saved(page)).ending.id).toBe('master');
  await tap(page,'rewind');
  const select=page.locator('[data-fork]');
  const choices=await select.locator('option').evaluateAll(nodes=>nodes.map(n=>Number(n.value)));
  const journal=(await saved(page)).journey.pages;
  expect(choices).not.toContain(journal.length-1);
  const take=journal.findIndex(p=>p.kind==='hearing' && p.choice==='file');
  expect(choices).toContain(take);
  await select.selectOption(String(take));
  await tap(page,'confirm');
  await at(page,'hearing');
  await expect(button(page,'choose','file')).toContainText('上一次');
  expect((await saved(page)).month).toBe(70);
});

test('a fifth-year bookmark can change a plan without redrawing the student',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const end=readUntil(8,'end');
  await open(page,end);
  await tap(page,'rewind');
  const year=page.getByRole('button',{name:'Year 5 begins'});
  await year.tap();
  await expect(year).toHaveAttribute('aria-pressed','true');
  await tap(page,'confirm');
  await at(page,'term');
  await expect(button(page,'choose','rehearsal')).toContainText('Last time');
  await choose(page,'sprint');
  const next=await saved(page);
  expect(next.player.name).toBe(end.player.name);
  expect(next.journey.pages.at(-1)).toMatchObject({kind:'term',month:48,choice:'sprint'});
  expect(next.ending).toBeFalsy();
});
