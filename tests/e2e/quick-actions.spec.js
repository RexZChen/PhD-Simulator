import { test, expect } from '@playwright/test';
import { readUntil, start } from '../reader-helpers.js';
import { suggestions, quickValues } from '../../src/engine/quick-actions.js';
import { readings } from '../../src/data/degree.js';

test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
const stat=(page,key)=>page.locator('.j-hud [data-action=journey-stat][data-stat="'+key+'"]');
const popup=page=>page.locator('.j-stat-pop');
const action=(page,id)=>popup(page).locator('[data-action="journey-quick-action"][data-id="'+id+'"]');
const saved=page=>page.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).run);

async function resume(page,{lang='en',textSize=1,stop='friday',seed=1,stats}={}) {
  const state=start(seed,'quick');
  Object.assign(state.journey,{objectives:true,highlights:true});
  const s=readUntil(state,stop);
  if(stats) Object.assign(s.player.stats,stats);
  await page.goto('/');
  await page.evaluate(async({s,lang,textSize})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,textSize,quiet:true,sound:false});
    const result=saveRun(localStorage,s,meta);
    if(result.error) throw Error(result.error);
  },{s,lang,textSize});
  await page.reload();
  await page.locator('[data-action="journey-start"]').tap();
  return saved(page);
}

test('reopening a number changes the three suggestions without using a turn or rerolling anything',async({page})=>{
  const before=await resume(page,{stats:{academicCapital:100}});
  const btn=stat(page,'visibility');
  const choices=()=>popup(page).locator('.j-stat-do').evaluateAll(nodes=>nodes.map(el=>el.dataset.id));
  await btn.tap();
  const initial=await choices();
  expect(initial).toHaveLength(3);
  await btn.tap();
  await btn.tap();
  const next=await choices();
  expect(new Set([...initial,...next]).size).toBe(6);
  expect(await saved(page)).toEqual(before);
  await action(page,next[0]).tap();
  const after=await saved(page);
  expect(readings(after).visibility).toBeGreaterThan(readings(before).visibility);
  expect(after.journey.pages).toEqual(before.journey.pages);
  expect(after.rng).toBe(before.rng);
});

test('a capped stat stays anchored while a related action shows its actual receipt',async({page})=>{
  await page.setViewportSize({width:320,height:650});
  const before=await resume(page,{lang:'zh',stats:{health:100,energy:52}});
  await stat(page,'health').tap();
  await anchored(page,'health');
  const first=popup(page).locator('.j-stat-do').first();
  await expect(first).toHaveAttribute('data-for-stat','energy');
  await expect(first).toContainText('精力 +');
  await first.tap();
  await expect(popup(page)).toHaveAttribute('data-stat','health');
  await expect(popup(page).getByRole('status')).toContainText('精力 +');
  const after=await saved(page);
  expect(after.journey.boosts.at(-1).stat).toBe('energy');
  expect(after.player.stats.energy).toBeGreaterThan(52);
  expect(after.journey.pages).toEqual(before.journey.pages);
});

async function anchored(page,id) {
  const panel=popup(page);
  await expect(panel).toHaveAttribute('data-stat',id);
  await expect(stat(page,id)).toHaveAttribute('aria-expanded','true');
  await expect(page.locator('.modal,[aria-modal=true],.j-stat-sheet')).toHaveCount(0);
  await expect(panel).toBeInViewport({ratio:.99});
  expect(await panel.evaluate(node=>{
    const button=node.previousElementSibling.getBoundingClientRect();
    const card=node.getBoundingClientRect();
    const above=node.dataset.side==='above';
    const gap=above?button.top-card.bottom:card.top-button.bottom;
    const pin=parseFloat(node.style.getPropertyValue('--pin'))+card.left;
    const body=node.firstElementChild;
    const points=[...node.querySelectorAll('button')];
    return gap>=6 && gap<=12 && pin>button.left && pin<button.right &&
      body.scrollWidth<=body.clientWidth+1 && points.every(t=>{
        const rect=t.getBoundingClientRect();
        if(node.hasAttribute('data-more') && rect.bottom>card.bottom) return true;
        return t.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
      });
  })).toBe(true);
}

test('the 320px stat strip switches five anchored cards without remounting or scrolling the page',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  // Friday now fits even at the largest size. Use a longer lab
  // meeting to exercise the popover at a nonzero scroll position.
  const before=await resume(page,{textSize:4,stop:'lab1'});
  const reader=page.locator('.v-scroll');
  const scroll=await reader.evaluate(node=>{
    node.scrollTop=42;
    node.dataset.samePage='1';
    return node.scrollTop;
  });
  expect(scroll).toBeGreaterThan(0);
  for(const key of ['hope','health','visibility','money','advisor']) {
    await stat(page,key).tap();
    await anchored(page,key);
    await expect(popup(page).locator('.j-stat-do')).toHaveCount(3);
    await expect(popup(page)).toHaveAttribute('data-side','below');
  }
  await stat(page,'advisor').tap();
  await expect(popup(page)).toHaveCount(0);
  await expect(reader).toHaveAttribute('data-same-page','1');
  expect(await reader.evaluate(node=>node.scrollTop)).toBe(scroll);
  expect(await saved(page)).toEqual(before);
});

test('one advisor action changes only the quoted values and leaves a receipt next to the number',async({page})=>{
  const before=await resume(page,{lang:'zh'});
  const [info]=suggestions(before,'advisor').ideas;
  await stat(page,'advisor').tap();
  await anchored(page,'advisor');
  await expect(popup(page)).toContainText('精力 −5');
  await expect(popup(page)).toContainText('导师 +'+(info.after-info.before));
  const accept=action(page,info.idea.id);
  await expect(accept).toContainText(info.idea.name[1]);
  await accept.tap();
  await expect(popup(page).getByRole('status')).toContainText(info.idea.note[1]);
  await expect(stat(page,'advisor').locator('b')).toHaveText(String(info.after));
  await expect(accept).toHaveCount(0);
  const after=await saved(page);
  expect(after.journey.boosts).toHaveLength(1);
  expect(after.journey.pages).toEqual(before.journey.pages);
  expect([after.month,after.week]).toEqual([before.month,before.week]);
  expect(after.player.stats.energy).toBe(before.player.stats.energy-5);
  expect(readings(after).advisor).toBe(info.after);
  await stat(page,'health').tap();
  await expect(popup(page).locator('.j-stat-block')).toContainText('本月');
  await expect(popup(page).locator('.j-stat-do')).toHaveCount(0);
  await popup(page).locator('.j-stat-dismiss').tap();
  await expect(popup(page)).toHaveCount(0);
  await expect(stat(page,'health')).toBeFocused();
});

test('the disclosure follows the stat across rotation and closes on Escape or an outside click',async({page})=>{
  await page.setViewportSize({width:1280,height:800});
  const before=await resume(page);
  const first=stat(page,'hope');
  await first.focus();
  await page.keyboard.press('Enter');
  await anchored(page,'hope');
  await page.keyboard.press('ArrowRight');
  await anchored(page,'health');
  await expect(first).toHaveAttribute('aria-expanded','false');
  await page.keyboard.press('Tab');
  await expect(popup(page).getByRole('button',{name:'More'})).toBeFocused();
  await page.keyboard.press('Enter');
  await anchored(page,'health');
  await page.keyboard.press('Tab');
  await expect(popup(page).locator('.j-stat-do').first()).toBeFocused();
  await page.keyboard.press('1');
  await page.setViewportSize({width:844,height:390});
  await expect(popup(page)).toHaveAttribute('data-side','above');
  await anchored(page,'health');
  await page.keyboard.press('Escape');
  await expect(page.locator('.j-stat-pop,.modal')).toHaveCount(0);
  await expect(stat(page,'health')).toBeFocused();
  await first.click();
  await page.locator('#j-title').click();
  await expect(popup(page)).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
});

test('a sealed letter withholds any newly earned points and remains sealed',async({page})=>{
  const before=await resume(page,{stop:'paper'});
  await stat(page,'visibility').tap();
  await expect(popup(page).locator('.j-stat-block')).toContainText('Open the letter');
  await expect(popup(page).locator('.j-stat-do')).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
});

test('flattery shows the cost before committing, then the actual backfire',async({page})=>{
  const before=await resume(page,{seed:10});
  const {risk,idea,changes}=suggestions(before,'advisor').ideas.find(q=>q.risk);
  await stat(page,'advisor').tap();
  const flatter=action(page,idea.id);
  await expect(popup(page).locator('.j-stat-do')).toHaveCount(3);
  await expect(flatter).toContainText(risk[0]);
  await expect(flatter).toContainText('Energy −'+Math.abs(changes[0][1]));
  await expect(flatter).not.toContainText('Advisor +');
  await expect(popup(page).locator('.j-forecast')).not.toContainText('→');
  await flatter.tap();
  const result=popup(page).getByRole('status');
  await expect(result).toContainText(idea.name[0]);
  await expect(result).toContainText(idea.outcomes[2][1]);
  await expect(result).toContainText('Advisor −');
  const after=await saved(page);
  expect(readings(after).advisor).toBeLessThan(readings(before).advisor);
  expect(after.journey.boosts[0].id).toBe(idea.id);
  expect(after.journey.pages).toEqual(before.journey.pages);
});

test('a risky action can cost energy without moving the chosen number',async({page})=>{
  const before=await resume(page,{seed:7,lang:'zh'});
  const info=suggestions(before,'visibility').ideas.find(q=>q.risk);
  await stat(page,'visibility').tap();
  await expect(popup(page)).toContainText(info.risk[1]);
  await expect(action(page,info.idea.id).locator('.j-payoff .bonus')).toHaveCount(0);
  await expect(popup(page).locator('.j-forecast')).not.toContainText('→');
  await action(page,info.idea.id).tap();
  const result=popup(page).getByRole('status');
  await expect(result).toContainText('没涨');
  await expect(result).toContainText(info.idea.outcomes[1][2]);
  const after=await saved(page);
  expect(readings(after).visibility).toBe(readings(before).visibility);
  expect(after.player.stats.energy).toBeLessThan(before.player.stats.energy);
  expect(after.journey.pages).toEqual(before.journey.pages);
});

test('GPA has its own action target while the rest of the goal still opens the file',async({page})=>{
  const before=await resume(page,{lang:'zh'});
  const info=suggestions(before,'gpa').ideas[1];
  await stat(page,'gpa').tap();
  await anchored(page,'gpa');
  const accept=action(page,info.idea.id);
  await expect(accept).toContainText('GPA +'+(info.after-info.before).toFixed(2));
  await accept.tap();
  await expect(stat(page,'gpa')).toContainText('GPA '+info.after.toFixed(2));
  await expect(popup(page).getByRole('status')).toContainText(info.idea.note[1]);
  await page.keyboard.press('Escape');
  await page.locator('.j-show-goal').tap();
  const file=page.getByRole('dialog');
  await expect(file.locator('.j-objectives')).toContainText(info.after.toFixed(2));
  await file.locator('.j-stat-chip[data-stat=gpa]').tap();
  await expect(popup(page).locator('.j-stat-block')).toContainText('本月');
  await page.keyboard.press('Escape');
  await expect(file).toBeVisible();
  expect((await saved(page)).journey.pages).toEqual(before.journey.pages);
});

test('the file exposes all twelve numbers, applies a real draft action in place, and retains its own scroll',async({page})=>{
  const before=await resume(page,{stop:'course'});
  await page.locator('.j-show-goal').tap();
  const file=page.getByRole('dialog');
  const chip=key=>file.locator(':is(.j-stat-chip,.j-stat-row)[data-stat="'+key+'"]');
  await expect(file.locator('.j-stat-row,.j-stat-chip')).toHaveCount(12);
  const scroll=file.locator('.j-sheet-body');
  await scroll.evaluate(el=>{el.scrollTop=70;});
  for(const key of ['energy','stress','prep','experiment','career','research']) {
    await chip(key).tap();
    const card=file.locator('.j-stat-pop');
    await expect(card).toHaveAttribute('data-stat',key);
    await expect(card.locator('.j-stat-do')).toHaveCount(3);
    await expect(card).toBeInViewport({ratio:.99});
    await expect(file.locator('.j-stat-do').first()).toBeInViewport();
  }
  const pos=await scroll.evaluate(el=>el.scrollTop);
  const study=suggestions(before,'research').ideas[1];
  await action(page,study.idea.id).tap();
  await expect(file.locator('.j-stat-pop')).toHaveAttribute('data-stat','research');
  await expect(file.getByRole('status').filter({hasText:study.idea.name[0]})).toBeVisible();
  expect(await scroll.evaluate(el=>el.scrollTop)).toBe(pos);
  await expect(chip('research')).toContainText(study.after+'%');
  const after=await saved(page);
  expect(quickValues(after).research).toBe(study.after);
  expect(after.journey.pages).toEqual(before.journey.pages);
  await page.keyboard.press('Escape');
  await expect(chip('research')).toBeFocused();
  await chip('visibility').tap();
  await expect(file.locator('.j-stat-block')).toContainText('next month');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('the file explains why a draft cannot be improved without inventing a manuscript',async({page})=>{
  const before=await resume(page);
  await page.locator('.j-show-goal').tap();
  await page.locator('.j-stat-chip[data-stat=research]').tap();
  await expect(popup(page).locator('.j-stat-block')).toContainText('Start or reopen');
  await expect(popup(page).locator('.j-stat-do')).toHaveCount(0);
  expect(await saved(page)).toEqual(before);
});

test('a live experiment links to its own quick actions and stays open after progress',async({page})=>{
  const before=await resume(page,{stop:'course',lang:'zh'});
  const hint=page.locator('.j-stat-guide');
  await expect(hint).toBeVisible();
  await hint.tap();
  await expect(popup(page)).toHaveAttribute('data-stat','advisor');
  await page.keyboard.press('Escape');
  await expect(hint).toHaveCount(0);
  await page.locator('.j-show-goal').tap();
  const file=page.getByRole('dialog');
  const link=file.locator('[data-stat-origin="manuscript"]');
  await file.locator('.j-files summary').tap();
  await expect(link).toHaveAttribute('data-stat','experiment');
  await link.tap();
  const card=file.locator('.j-stat-pop');
  await expect(card).toHaveAttribute('data-stat','experiment');
  await expect(card.locator('.j-stat-do')).toHaveCount(3);
  const study=suggestions(before,'experiment').ideas[0];
  await action(page,study.idea.id).tap();
  await expect(link).toBeVisible();
  await expect(link).toContainText(study.after+'/40');
  await expect(card.getByRole('status')).toContainText(study.idea.name[1]);
  const after=await saved(page);
  expect(quickValues(after).experiment).toBe(study.after);
  expect(quickValues(after).research).toBe(quickValues(before).research);
  expect(after.journey.pages).toEqual(before.journey.pages);
});

test('browsing another three suggestions is free and the advisor remembers the one selected',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  const before=await resume(page,{lang:'zh'});
  const choices=suggestions(before,'advisor',{limit:Infinity}).ideas;
  const ids=()=>popup(page).locator('.j-stat-do').evaluateAll(nodes=>nodes.map(el=>el.dataset.id));
  await stat(page,'advisor').tap();
  const swap=popup(page).getByRole('button',{name:'换一批'});
  await expect(swap).toBeVisible();
  expect(await ids()).toEqual(choices.slice(0,3).map(q=>q.idea.id));
  await swap.tap();
  await anchored(page,'advisor');
  expect(await ids()).toEqual(choices.slice(3,6).map(q=>q.idea.id));
  expect(await saved(page)).toEqual(before);
  const extra=choices.slice(3,6).find(q=>!q.risk);
  await action(page,extra.idea.id).tap();
  await expect(popup(page).getByRole('status')).toContainText(extra.idea.note[1]);
  await expect(swap).toHaveCount(0);
  const after=await saved(page);
  expect(after.journey.boosts).toHaveLength(1);
  expect(after.journey.boosts[0].id).toBe(extra.idea.id);
  expect(after.journey.pages).toEqual(before.journey.pages);
  expect(readings(after).advisor).toBe(extra.after);
});
