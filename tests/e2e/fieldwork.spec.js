import { test,expect } from '@playwright/test';
import { personName } from '../../src/i18n/people.js';
import { start,readUntil,scene,pick } from '../reader-helpers.js';
import { redraw } from '../../src/engine/redraw.js';

test.use({viewport:{width:390,height:844},isMobile:true,hasTouch:true});

const button=(page,key,id)=>page.locator('[data-action="journey-'+key+'"]'+(id?'[data-id="'+id+'"]':''));
const choice=(page,id)=>button(page,'choose',id);
const at=(page,kind)=>expect(page.locator('[data-scene]')).toHaveAttribute('data-scene',kind);
const saved=page=>page.evaluate(async()=>{
  const {loadSave}=await import('/src/engine/save.js');
  const {run,error}=loadSave(localStorage);
  if(error || !run) throw Error(error || 'No saved run');
  return run;
});

async function resume(page,ending=false) {
  await page.reload();
  await button(page,ending?'last':'start').tap();
}

// Start with an ordinary, played-through save. Everything after this point
// goes through the actual mobile buttons, including opening the dossier.
async function open(page,s,lang='en') {
  await page.goto('/');
  await page.evaluate(async({s,lang})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet:true,sound:false});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang});
  await resume(page,s.phase==='ending');
  await at(page,scene(s).kind);
}

async function onSite(page,kind,art) {
  await at(page,kind);
  await expect(page.locator('.j-picture')).toHaveAttribute('data-paint',art);
  await expect(page.locator('.conf-pass')).toBeInViewport({ratio:1});
  await expect(page.locator('.conf-days .now')).toHaveCount(1);
  const issues=await page.locator('.reader').evaluate(el=>{
    const problems=el.scrollWidth>el.clientWidth+1?['side scroll']:[];
    for(const b of el.querySelectorAll('.conf-pass,.j-choices button')) {
      const {top,bottom,left,right,height}=b.getBoundingClientRect();
      if(height<43 || left<0 || right>innerWidth+1 || top<0 || bottom>innerHeight+1)
        problems.push({id:b.dataset.id||'badge',top,bottom,left,right,height});
    }
    return problems;
  });
  expect.soft(issues,kind+' touch targets').toEqual([]);
}

async function tap(page,id,next) {
  await choice(page,id).tap();
  await at(page,next);
}

const form={name:'Alex',background:'masters',topic:'ml',strength:'research',origin:'us',means:'business',
  household:'alone',tradition:'solo',publications:'none',firstGen:'no',ambition:'academic'};
function newOrleans(until) {
  let s=start(10399);
  for(const seed of [10400,10401,10402]) s=redraw(s,scene(s).token,null,seed);
  s=redraw(s,scene(s).token,form,10403);
  for(let i=0;i<180;i++) {
    const m=scene(s);
    if(m.kind===until) return s;
    s=pick(s,m.kind==='trip'?'enter':m.kind==='sighting'?'ask':m.options[0].id);
  }
  throw Error('Could not reach '+until);
}

test('Taipei · a photo stays in the dossier and the code on the poster map earns a byline',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const ticket=readUntil(1,'trip');
  await open(page,ticket,'zh');
  await onSite(page,'trip','postcard');
  await expect(page.locator('.conf-to')).toContainText(ticket.trip.venueName);
  await expect(choice(page,'enter')).toContainText('胸牌');
  await tap(page,'enter','sighting');
  await onSite(page,'sighting','encounter');
  const name=await page.locator('#j-title').innerText();
  await tap(page,'photo','mixer');
  await expect(page.locator('.dist-toast')).toContainText('本人及相关工作');
  await onSite(page,'mixer','teaBreak');
  expect((await saved(page)).contacts).toEqual(ticket.contacts);
  await page.locator('.conf-pass').tap();
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('.conf-snap .avatar')).toHaveCount(2);
  await expect(dialog.locator('.conf-snap figcaption')).toContainText(name);
  await expect(dialog.locator('.dist-shelf')).toContainText('本人及相关工作');
  await button(page,'close').tap();
  await tap(page,'dataset','podium');
  await onSite(page,'podium','lectureHall');
  const linked=await saved(page);
  const postdoc=linked.contacts.find(c=>c.id===linked.journey.pages.at(-1).ref);
  expect(postdoc).toMatchObject({kind:'postdoc',met:ticket.month,venue:ticket.trip.venueName});
  await tap(page,'demo','floor');
  await resume(page);
  await onSite(page,'floor','lectureHall');
  await expect(page.locator('.conf-to')).toContainText('答疑');
  const q=scene(await saved(page)).info;
  await tap(page,q.best,'term');
  await expect(page.locator('.conf-pass')).toHaveCount(0);
  const home=await saved(page);
  expect(home.journey.pages.at(-1)).toMatchObject({kind:'floor',ref:q.id,result:'landed'});
  expect(home.journey.trips).toHaveLength(1);
  expect(home.journey.trips[0]).toMatchObject({cityId:ticket.trip.cityId,paid:ticket.trip.yours});
  await tap(page,'workshop','groceries');
  await tap(page,'listen','byline');
  await expect(page.locator('.j-copy')).toContainText(personName(postdoc,'zh'));
  await expect(choice(page,'yes')).toContainText('合作论文 +1 · 不算一作');
  const before=await saved(page);
  expect(before.month).toBe(ticket.month+2);
  await choice(page,'yes').tap();
  await expect(page.locator('.dist-toast')).toContainText('等人里的等');
  const after=await saved(page);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'byline',result:'published',ref:postdoc.id});
  expect(after.counts.accepted).toBe(before.counts.accepted);
  expect(after.counts.collabPapers).toBe((before.counts.collabPapers||0)+1);
  expect(after.pendingCites).toContainEqual({from:'collaboration',projectId:ticket.trip.projectId,n:3,due:before.month+3});
});

test('the 320px pass supports both automatic coffee and fast-forward after a brief encounter',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const ticket=readUntil(1,'trip');
  await open(page,ticket);
  await onSite(page,'trip','postcard');
  await tap(page,'meet','term');
  const automatic=await saved(page);
  expect(automatic.journey.conference).toBe('meet');
  expect(automatic.journey.trips).toHaveLength(1);
  expect(automatic.journey.pages.length).toBe(ticket.journey.pages.length+1);
  await open(page,ticket,'zh');
  await onSite(page,'trip','postcard');
  await tap(page,'enter','sighting');
  await onSite(page,'sighting','encounter');
  await button(page,'pace').tap();
  await expect(button(page,'pace')).toHaveAttribute('aria-pressed','true');
  await at(page,'sighting');
  await choice(page,'ask').tap();
  await expect(page.locator('.conf-pass')).toHaveCount(0);
  const fast=await saved(page);
  expect(fast.journey.pace).toBe('quick');
  expect(fast.journey.pages.slice(ticket.journey.pages.length).map(p=>p.kind)).toEqual(['trip','sighting']);
  expect(fast.journey.pages.at(-1)).toMatchObject({choice:'ask',value:1});
  expect(fast.journey.trips).toHaveLength(1);
  expect(fast.contacts.some(c=>c.name===fast.journey.pages.at(-1).ref)).toBe(false);
  await button(page,'file').tap();
  await expect(page.locator('.dist-shelf')).toContainText('答疑十秒');
  await expect(page.locator('.conf-snap')).toHaveCount(0);
});

test('choosing acknowledgments keeps the original conference contact but gives no coauthor credit',async({page})=>{
  const proofs=readUntil(1,'byline',{trip:'enter',sighting:'photo',mixer:'dataset',podium:'demo',floor:'credit'});
  await open(page,proofs);
  const {person}=scene(proofs).info;
  await expect(page.locator('.j-copy')).toContainText(person.name);
  await expect(choice(page,'thanks')).toBeInViewport({ratio:1});
  await choice(page,'thanks').tap();
  await expect(page.locator('[data-scene=byline]')).toHaveCount(0);
  await resume(page);
  const after=await saved(page);
  expect(after.journey.pages.at(-1)).toMatchObject({kind:'byline',ref:person.id,result:'acknowledged'});
  expect(after.contacts.some(c=>c.id===person.id)).toBe(true);
  expect(after.counts.collabPapers||0).toBe(proofs.counts.collabPapers||0);
  await button(page,'file').tap();
  await expect(page.locator('.dist-shelf')).toContainText('Related work');
  await expect(page.locator('.dist-shelf')).not.toContainText('Et al.');
});

test('New Orleans · a genuine introduction survives Q&A and the professor follows up after the trip',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const encounter=newOrleans('sighting');
  await open(page,encounter);
  await onSite(page,'sighting','encounter');
  await expect(page.locator('#j-title')).toHaveText('Nolan Venn');
  await expect(page.locator('.conf-to')).toContainText('New Orleans');
  await tap(page,'ask','podium');
  await expect(page.locator('.dist-toast')).toContainText('Figure 3');
  const met=await saved(page);
  const who=met.contacts.find(c=>c.name==='Nolan Venn');
  expect(who).toMatchObject({kind:'prof',where:'conference',met:encounter.month});
  expect(met.journey.pages.at(-1)).toMatchObject({choice:'ask',ref:who.name,value:2});
  await tap(page,'demo','floor');
  await onSite(page,'floor','lectureHall');
  await tap(page,'engage','mixer');
  await onSite(page,'mixer','teaBreak');
  await tap(page,'question','event');
  await tap(page,'plain','figure');
  await resume(page);
  await at(page,'figure');
  await expect(page.locator('.j-picture')).toHaveAttribute('data-paint','labSlide');
  await expect(page.locator('.j-copy')).toContainText('Nolan Venn');
  await expect(page.locator('.j-prose')).toContainText('New Orleans');
  await expect(choice(page,'plot')).toBeInViewport({ratio:1});
  await page.locator('.j-picture').tap();
  await at(page,'figure');
  const reply=await saved(page);
  expect(reply.month).toBe(encounter.month+1);
  expect(scene(reply).key).toBe(who.id);
  await choice(page,'plot').tap();
  await expect(page.locator('[data-scene=figure]')).toHaveCount(0);
  const sent=await saved(page);
  expect(sent.journey.pages.at(-1)).toMatchObject({kind:'figure',ref:who.id,choice:'plot'});
  expect(sent.contacts.find(c=>c.id===who.id)).toMatchObject({done:1,talks:2,lastContact:reply.month});
  await button(page,'file').tap();
  await page.locator('.p-book > summary').tap();
  await expect(page.locator('.p-row').filter({hasText:'Prof. Venn'})).toContainText('Collaborator');
  await expect(page.locator('.dist-shelf')).toContainText(who.name);
  await expect(page.locator('.conf-snap')).toHaveCount(0);
});

test('the life page keeps three stamps and the journal retains the full conference record',async({page})=>{
  const end=newOrleans('end');
  await open(page,end,'zh');
  await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','cover');
  for(const kind of ['mail','work','time','market','life']) {
    await page.locator('.b-next').tap();
    await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet',kind);
  }
  const strip=page.locator('.dist-strip');
  await expect(strip.locator('li')).toHaveCount(3);
  await expect(strip).toContainText('图三那个点');
  await expect(strip).toBeInViewport({ratio:1});
  await button(page,'journal').tap();
  const dialog=page.getByRole('dialog');
  await expect(dialog.locator('.conf-miles li')).toHaveCount(end.journey.trips.length);
  await expect(dialog.locator('.dist-shelf')).toContainText(personName('Nolan Venn','zh'));
  expect(await dialog.locator('.dist-shelf li').count()).toBeGreaterThan(3);
  await expect(dialog.locator('.dist-shelf li').filter({hasText:'图三那个点'})).toHaveCount(1);
  await button(page,'close').tap();
  await expect(page.locator('.j-yearbook')).toHaveAttribute('data-sheet','life');
  expect((await saved(page)).rng).toBe(end.rng);
});

test('in landscape the day pass and speaker stay on the picture, leaving every choice usable',async({page})=>{
  const ticket=readUntil(1,'trip');
  await open(page,ticket,'en');
  for(const [width,height] of [[568,320],[667,375],[844,390]]) {
    await page.setViewportSize({width,height});
    await expect(button(page,'mute')).toBeInViewport({ratio:1});
    const layout=await page.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const art=rect('.j-picture'),stub=rect('.conf-pass'),list=rect('.j-choices'),volume=rect('.j-speaker');
      return stub.right<=art.right && stub.bottom<=art.bottom && stub.right<list.left &&
        volume.width>=43 && volume.height>=43 && volume.bottom<stub.top;
    });
    expect(layout).toBeTruthy();
    await expect(choice(page,'learn')).toBeInViewport({ratio:1});
  }
  await choice(page,'learn').tap();
  await expect(page.locator('.conf-pass')).toHaveCount(0);
});
