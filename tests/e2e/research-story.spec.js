import { test, expect } from '@playwright/test';
import { researchPath } from '../research-path.js';
import { draftSlide } from '../../src/data/thesis-story.js';

test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
const action=(p,name)=>p.locator('[data-action="journey-'+name+'"]');
const decide=(p,id)=>p.locator('[data-action=journey-choose][data-id="'+id+'"]');
const op=(p,name,id)=>p.locator('[data-action=research][data-op="'+name+'"]'+(id==null?'':'[data-id="'+id+'"]'));
let chapters;
test.beforeAll(()=>{chapters=researchPath().chapters;});
const at=(kind,key)=>structuredClone(chapters.find(c=>c.m.kind===kind && (!key || key===c.m.key)));

async function resume(page) {
  await page.reload();
  await action(page,'start').tap();
  await expect(page.locator('.reader.j-life, .reader.o-room')).toBeVisible();
}
async function open(page,s,settings={}) {
  await page.goto('/');
  await page.evaluate(async({s,settings})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'en',quiet:true,sound:false,handMail:true},settings);
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,settings});
  await resume(page);
}
async function fits(page) {
  const size=await page.locator('.reader').evaluate(r=>[r.scrollWidth-r.clientWidth,r.scrollHeight-r.clientHeight]);
  expect(size).toEqual([0,0]);
  const last=page.locator('.j-choices>button:visible').last();
  if(await last.count()) await expect(last).toBeInViewport({ratio:.99});
}

test('the first ordinary tap gives the lab a real title and the next paper a starting point',async({page})=>{
  const first=at('labLoop','lab1');
  await open(page,first.s,{lang:'zh'});
  await expect(page.locator('[data-comfort=pitchPapers]')).toBeChecked();
  await fits(page);
  await decide(page,'check').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).pitch).toEqual(first.opts.pitch);
  expect((await saved(page)).projects.at(-1).title).toEqual(first.next.projects.at(-1).title);

  const second=at('labLoop','lab2');
  await open(page,second.s);
  await fits(page);
  await expect(op(page,'follow')).toContainText('#01');
  await decide(page,'check').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).fromPaper).toEqual(second.opts.fromPaper);
});

test('one-tap branches, shuffles and edits remember the selected parent on a phone',async({page})=>{
  const {s}=at('labLoop','lab5');
  await open(page,s,{lang:'zh'});
  await fits(page);
  await op(page,'follow').tap();
  await expect(op(page,'take')).toHaveCount(3);
  await expect(op(page,'deal')).toBeInViewport({ratio:.99});
  for(let n=0;n<3;n++) await op(page,'deal').tap();
  await op(page,'sources').tap();
  await op(page,'source',s.projects[0].id).tap();
  expect((await saved(page)).rng).toBe(s.rng);
  await op(page,'take',1).tap();
  await expect(page.locator('.thread-board')).toHaveCount(0);
  await resume(page);
  await expect(page.locator('.pitch-pin')).toContainText('#01');
  const pitch=(await saved(page)).topicDesk.signed;
  await page.locator('[data-mode=open]').tap();
  await page.locator('[data-mode=style][data-id="2"]').tap();
  await page.locator('[data-mode=sign]').tap();
  await fits(page);
  await decide(page,'check').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).pitch).toBe(pitch.slice(0,3)+'2');
  expect((await saved(page)).projects.at(-1).fromPaper).toBe(s.projects[0].id);
});

test('a qual slide can be reordered, pinned, resumed and handed to the committee',async({page})=>{
  const {s}=at('exam','proposal');
  const slide=draftSlide(s,'proposal');
  await open(page,s,{lang:'zh'});
  await fits(page);
  await op(page,'outline').tap();
  await expect(op(page,'angle')).toHaveCount(3);
  await op(page,'arrange').tap();
  await op(page,'slot',1).tap();
  await op(page,'paper',slide.ids[0]).tap();
  await op(page,'order').tap();
  await op(page,'outline').tap();
  await op(page,'angle',1).tap();
  await resume(page);
  const pinned=(await saved(page)).journey.slide;
  expect(pinned.ids).toEqual([slide.ids[1],slide.ids[0],slide.ids[2]]);
  expect(pinned.lens).toBe(1);
  await decide(page,'balanced').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).slide).toEqual(pinned);
  expect((await saved(page)).journey.slide).toBeUndefined();
});

test('the full oral can use the automatic opening, and does not count a pending paper as accepted',async({page})=>{
  const {s,opts}=at('exam','defense');
  await open(page,s,{oralUntimed:true});
  await page.locator('[data-action=oral-open]').tap();
  await expect(op(page,'outline')).toBeInViewport({ratio:.99});
  await page.locator('[data-action=oral-start]').tap();
  await expect(page.locator('.o-roll h1')).toContainText('under review');
  for(const n of [1,2]) await page.locator('[data-action=oral-answer][data-index="'+n+'"][data-id=b]').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).slide).toEqual(opts.slide);
  expect((await saved(page)).journey.pages.at(-1).answers).toBe('bb');
});

test('a locked response opens three usable actions. Relief restores the reply without losing two edits',async({page})=>{
  const {s}=at('review');
  s.player.hidden.stress=72;
  s.player.stats.energy=61;
  await open(page,s,{quiet:false});
  await fits(page);
  const lock=page.locator('[data-unlock=experiments]');
  await expect(lock).toContainText('Stress < 70');
  await expect(decide(page,'buddyRead')).toBeVisible();
  await expect(decide(page,'experiments')).toHaveCount(0);
  await action(page,'report').last().tap();
  const edit=action(page,'soften');
  await expect(edit).toHaveText('Be nicer');
  await edit.tap();
  await expect(edit).toHaveText('Even nicer');
  await fits(page);
  await edit.tap();
  await expect(edit).toHaveText('Undo both');
  await fits(page);
  const quote=await page.locator('.j-copy .pf-reviews section:visible blockquote').textContent();
  await page.locator('.pf-full:visible').tap();
  await expect(page.locator('.pocket-original .pf-scores button').last()).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.pocket-original .pf-reviews section:visible blockquote')).toHaveText(quote);
  await expect(page.locator('.pocket-original .pf-reviews section:visible p')).toBeInViewport();
  await action(page,'close').tap();
  await lock.tap();
  const moves=page.locator('#j-quick .j-stat-do');
  await expect(moves).toHaveCount(3);
  await expect(page.locator('#j-quick')).toBeInViewport({ratio:1});
  const exposed=await moves.evaluateAll(nodes=>nodes.every(el=>{
    const r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }));
  expect(exposed).toBe(true);
  await moves.first().tap();
  await expect(page.locator('.j-state-restored')).toContainText('Unlocked');
  await page.keyboard.press('Escape');
  await expect(decide(page,'buddyRead')).toHaveCount(0);
  await expect(page.locator('.pf-opening')).toHaveAttribute('data-version','2');
  expect((await saved(page)).journey.pages).toHaveLength(s.journey.pages.length);
  await decide(page,'experiments').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).replyEdits).toBe(2);
});

test('OpenRegret and the reader share the same rebuttal and the same conditional replies',async({page})=>{
  const {s}=at('review');
  s.player.hidden.stress=78;
  await open(page,s,{lang:'zh'});
  await action(page,'soften').tap();
  await action(page,'feed').tap();
  await page.locator('.j-app-dock [data-service=openreview]').tap();
  const live=page.locator('.pa-live');
  await expect(live.locator('.pf-opening')).toHaveAttribute('data-version','1');
  await expect(live.locator('[data-id=experiments]')).toHaveCount(0);
  await live.locator('[data-action=journey-soften]').tap();
  await live.locator('[data-id=buddyRead]').tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).special).toBe('buddyRead');
  expect((await saved(page)).journey.pages.at(-1)).toMatchObject({choice:'weakest',replyEdits:2});
});

test('visual feedback leaves the replies sharp and honors both motion controls',async({page})=>{
  const {s}=at('defenseTalk','ask');
  await page.emulateMedia({reducedMotion:'no-preference'});
  Object.assign(s.relationship,{trust:39,satisfaction:39});
  s.player.hidden.stress=74;
  await open(page,s,{quiet:false,lang:'zh'});
  const board=page.locator('.j-picture canvas').first();
  const heading=page.locator('.j-copy h1');
  const savedChoice=decide(page,'indexCard');
  await expect(page.locator('.reader')).toHaveAttribute('data-state',/tense/);
  await expect(board).toHaveCSS('filter',/grayscale.*brightness.*blur/);
  await expect(heading).toHaveCSS('animation-name','read-again');
  await expect(savedChoice).toHaveCSS('filter','none');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(board).toHaveCSS('filter','none');
  await expect(heading).not.toHaveCSS('animation-name','read-again');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await open(page,s,{quiet:true,lang:'zh'});
  await expect(board).toHaveCSS('filter','none');
  await expect(savedChoice).toBeVisible();
  await savedChoice.tap();
  await expect.poll(async()=>(await saved(page)).journey.pages.at(-1).special).toBe('indexCard');
  expect((await saved(page)).journey.pages.at(-1).nerves).toBeUndefined();

  // An untreated illness can supersede an appointment altogether.
  s.player.stats.health=35;
  await open(page,s,{quiet:false,lang:'zh'});
  await expect(page.locator('.j-copy')).toHaveAttribute('data-scene','illness');
  await expect(board).toHaveCSS('filter',/grayscale\(0?\.85\)/);
  await expect(page.locator('[data-unlock=work]')).toBeVisible();
});
