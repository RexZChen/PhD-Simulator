import { test, expect } from '@playwright/test';
import { personName } from '../../src/i18n/people.js';
import { readUntil } from '../reader-helpers.js';
import { activityWho } from '../../src/engine/agenda.js';
import { canPlan } from '../../src/data/agenda.js';
import { sealedPaper } from '../../src/data/story.js';
import { openFeed } from './feed-helper.js';

test.use({viewport:{width:320,height:568},isMobile:true,hasTouch:true});

const button=(page,key,id)=>page.locator('[data-action="journey-'+key+'"]'+(id?'[data-id="'+id+'"]':''));
const person=(page,who)=>page.getByRole('dialog').locator('.p-row[data-id="'+who.id+'"]');
const picker=page=>page.locator('[data-invite]');
const surname=(who,lang='en')=>personName(who,lang).split(/[ ·]/).at(-1);
const policy={trip:'enter',sighting:'photo'};
const atBus=()=>readUntil(1,'lastBus',policy);
const others=s=>s.contacts.filter(c=>c.kind==='prof' && activityWho(s,{id:'exchange',ref:c.id}) &&
  c.id!==activityWho(s,{id:'exchange'}).id);
const resume=async page=>{
  await page.reload();
  await button(page,'start').tap();
};

async function open(page,s,lang='en') {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang});
  await resume(page);
}

const saved=page=>page.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {plans}=await import('/src/data/agenda.js');
  const {run,error}=loadSave(localStorage);
  if(error) throw Error(error);
  return {rng:run.rng,page:run.journey.pages.length,month:run.month,plans:plans(run)};
});

async function book(page,from='file') {
  if(from==='inbox') await openFeed(page,button(page,from));
  else await button(page,from).tap();
  await page.locator('.p-book > summary').tap();
  await expect(page.locator('.p-book')).toHaveAttribute('open','');
}

async function fits(page) {
  const clipped=await page.getByRole('dialog').evaluate(el=>{
    const parts='.j-sheet-body,.j-file,.p-book,.p-row,.p-row span,.p-invite,.j-task,.j-set,.j-pending,'+
      '.dist-shelf,.dist-shelf li,.conf-miles,.conf-snap,.conf-snap figcaption';
    return [el,...el.querySelectorAll(parts)].filter(n=>n.clientWidth && n.scrollWidth>n.clientWidth+1)
      .map(n=>[n.className||n.tagName,n.clientWidth,n.scrollWidth,n.innerText.slice(0,40)]);
  });
  expect.soft(clipped).toEqual([]);
}

async function recipient(page,c,id='exchange') {
  await expect(picker(page)).toHaveValue(c.id);
  await expect(button(page,'schedule',id==='exchange'?'coffee':'exchange')).toHaveCount(0);
  const task=button(page,'schedule',id);
  await expect(task).toHaveAttribute('data-ref',c.id);
  const lang=(await page.locator('html').getAttribute('lang')).startsWith('zh')?'zh':'en';
  await expect(task).toContainText(id==='exchange'?surname(c,lang):personName(c,lang).split(/[ ·]/)[0]);
  return task;
}

test('dossier · a long-neglected professor keeps the appointment through cancel, save, reload, repeat and undo',async({page})=>{
  const s=atBus(),who=others(s).find(c=>s.month-c.lastContact>12 && c.regard<38);
  await open(page,s,'zh');
  const before=await saved(page);
  await book(page);
  const row=person(page,who);
  await expect(row).toContainText('联系渐少');
  await expect(row).toContainText((s.month-who.lastContact)+' 个月前');
  await expect(page.locator('.dist-shelf li').first()).toBeVisible();
  await expect(page.locator('.conf-snap .avatar')).toHaveCount(2);
  await expect(page.locator('.conf-snap figcaption')).toContainText(personName(s.journey.pages.find(p=>p.kind==='sighting').ref,'zh'));
  await fits(page);
  await row.tap();
  const task=await recipient(page,who);
  await expect(task).toBeInViewport();
  await fits(page);
  await button(page,'close').tap();
  expect(await saved(page)).toEqual(before);

  await book(page);
  await row.tap();
  await task.tap();
  await expect(page.locator('.j-set')).toContainText(surname(who,'zh'));
  await button(page,'schedule','clear').tap();
  expect(await saved(page)).toEqual(before);
  await (await recipient(page,who)).tap();
  const booked=await saved(page);
  expect(booked).toEqual({...before,plans:[expect.objectContaining({id:'exchange',ref:who.id})]});
  await resume(page);
  await button(page,'agenda').tap();
  await button(page,'agenda-switch').tap();
  const pending=page.locator('.j-pending');
  await expect(pending).toContainText(surname(who,'zh'));
  await pending.tap();
  await button(page,'revise').tap();
  await expect(await recipient(page,who)).toHaveAttribute('aria-pressed','true');
  await button(page,'revise').tap();
  await button(page,'repeat').tap();
  const copies=await saved(page);
  expect(copies.plans.length).toBeGreaterThan(1);
  expect(copies.plans.every(p=>p.ref===who.id && p.id==='exchange')).toBe(true);
  await fits(page);
  await button(page,'repeat').tap();
  expect(await saved(page)).toEqual(booked);
  // Follow the original letter through delivery, beyond the calendar edit.
  await button(page,'close').tap();
  await button(page,'choose','listen').tap();
  await button(page,'choose','revise').tap();
  await expect.poll(async()=>(await saved(page)).plans[0]?.result).toBe('done');
  await button(page,'agenda').tap();
  const letter=page.locator('.j-archive[data-result=done]').first();
  await letter.locator('summary').tap();
  await expect(letter.locator('p')).toContainText(surname(who,'zh'));
  const contact=await page.evaluate(async id=>{
    const {loadSave}=await import('/src/engine/save.js');
    return loadSave(localStorage).run.contacts.find(c=>c.id===id);
  },who.id);
  expect(contact).toMatchObject({lastContact:before.month,talks:who.talks+1});
});

test('notifications · change the addressee, move the time, then edit just one repeated week on a short screen',async({page})=>{
  await page.setViewportSize({width:568,height:320});
  const s=atBus(),[first,other]=others(s);
  await open(page,s);
  const original=await saved(page);
  await book(page,'inbox');
  await fits(page);
  await person(page,first).tap();
  await recipient(page,first);
  await picker(page).selectOption(other.id);
  await recipient(page,other);
  await page.locator('[data-action=journey-hour]:enabled[aria-pressed=false]').first().tap();
  const task=await recipient(page,other);
  expect(await saved(page)).toEqual(original);
  await task.tap();
  await button(page,'repeat').tap();
  const copies=await saved(page);
  expect(copies.plans.length).toBeGreaterThan(1);
  expect(copies.plans.every(a=>a.ref===other.id)).toBe(true);
  await resume(page);
  await button(page,'agenda').tap();
  await button(page,'agenda-switch').tap();
  await page.locator('.j-pending').nth(1).tap();
  await button(page,'revise').tap();
  await recipient(page,other);
  await picker(page).selectOption(first.id);
  const replacement=await recipient(page,first);
  await expect(page.locator('.j-set')).toContainText(surname(other));
  await replacement.tap();
  await expect(page.locator('.j-set')).toContainText(surname(first));
  await fits(page);
  const edited=structuredClone(copies);
  edited.plans[1].ref=first.id;
  expect(await saved(page)).toEqual(edited);
  await resume(page);
  expect(await saved(page)).toEqual(edited);
});

test('a message opens coffee with its sender and choosing a different peer changes the actual booking',async({page})=>{
  const s=atBus();
  const sender=s.peers.find(p=>p.id===s.journey.pages.find(p=>p.key==='soup').ref);
  const peer=s.peers.find(p=>p.id!==sender.id && p.status==='active');
  await open(page,s);
  await page.locator('.p-speaker').tap();
  await recipient(page,sender,'coffee');
  await picker(page).selectOption(peer.id);
  await (await recipient(page,peer,'coffee')).tap();
  expect((await saved(page)).plans).toMatchObject([{id:'coffee',ref:peer.id}]);
  await button(page,'fill').tap();
  const plans=(await saved(page)).plans;
  expect(plans.length).toBeGreaterThan(1);
  expect(plans.every(p=>p.id==='coffee' && p.ref===peer.id)).toBe(true);
});

test('old addresses retain names and photographs but cannot silently book another correspondent',async({page})=>{
  const s=readUntil(atBus(),s=>s.stage==='plan' && canPlan(s) && !sealedPaper(s) &&
    s.contacts.some(c=>c.kind==='prof' && c.status==='faded'),policy);
  const faded=s.contacts.find(c=>c.status==='faded' && c.kind==='prof');
  await open(page,s);
  const before=await saved(page);
  await book(page);
  await page.locator('.p-book details > summary').tap();
  const old=page.locator('.p-old').filter({hasText:surname(faded)});
  await expect(old).toContainText('Out of touch');
  await expect(old).not.toHaveAttribute('data-action','journey-contact');
  await expect(page.locator('.conf-snap')).toBeVisible();
  await expect(page.locator('.dist-shelf li').first()).toBeVisible();
  await fits(page);
  await old.tap();
  await expect(picker(page)).toHaveCount(0);
  await person(page,others(s)[0]).tap();
  await expect(picker(page).locator('option[value="'+faded.id+'"]')).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
});
