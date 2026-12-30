import { test,expect } from '@playwright/test';
import { readUntil,scene } from '../reader-helpers.js';
import { tableGuest } from '../../src/data/story.js';
import { personName } from '../../src/i18n/people.js';
import { redraw } from '../../src/engine/redraw.js';
import { drawApplicant } from '../../src/engine/state.js';
import { newJourney } from '../../src/engine/journey.js';
import { prepareRun } from '../../src/engine/game.js';

const colors={friend:'rgb(138, 232, 204)',advisor:'rgb(255, 202, 131)',player:'rgb(255, 233, 188)'};
const button=(page,key)=>page.locator('[data-action="journey-'+key+'"]');
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phdsim.academic-os.v2')).run);
async function open(page,s) {
  await page.goto('/');
  await page.evaluate(async s=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang:'zh',quiet:true,sound:false});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },s);
  await page.reload();
}

test('switching languages at lunch restores the same cast, turn, and DM sender on a small screen',async({page})=>{
  await page.setViewportSize({width:320,height:660});
  const s=readUntil(1,'friday0');
  const friend=tableGuest(s);
  const cn=personName(friend,'zh').split('·')[0];
  const pi=personName(s.advisor,'zh').split('·')[1];
  await open(page,s);
  await expect(page.locator('.j-intro')).toContainText(personName(s.player,'zh'));
  await button(page,'start').click();
  const copy=page.locator('.j-prose');
  const choose=button(page,'choose').first();
  const turn=await choose.getAttribute('data-turn');
  await expect(copy.locator('.ink-friend').first()).toHaveText(cn);
  await expect(copy.locator('.ink-advisor').first()).toHaveText(pi+'老师');
  await expect(copy.locator('.ink-friend').first()).toHaveCSS('color',colors.friend);
  await expect(copy.locator('.ink-advisor').first()).toHaveCSS('color',colors.advisor);
  await expect(page.locator('[class^=ink-] [class^=ink-]')).toHaveCount(0);
  await button(page,'menu').click();
  await page.locator('[data-action=language][data-id=en]').click();
  await expect(copy).toContainText(friend.name.split(' ')[0]);
  await expect(copy.locator('.ink-friend').first()).toHaveCSS('color',colors.friend);
  await expect(copy.locator('.ink-advisor').first()).toHaveCSS('color',colors.advisor);
  await expect(copy).toContainText(s.advisor.name.split(' ')[1]);
  await page.locator('[data-action=language][data-id=zh]').click();
  await expect(copy).toContainText(cn);
  await button(page,'close').click();
  await expect(choose).toHaveAttribute('data-turn',turn);
  expect((await save(page)).namesUsed).toEqual(s.namesUsed);
  await choose.click();
  await expect(page.locator('[data-scene=friday]')).toHaveCount(0);
  const after=await save(page);
  expect(after.chatMessages.findLast(x=>x.friday)).toMatchObject({sender:friend.name,senderId:friend.id});
  expect(after.player.name).toBe(s.player.name);
});

test('a chosen name and editable fields retain the original in Chinese',async({page})=>{
  const name='Jasper Ravensworth';
  let s=newJourney(prepareRun(drawApplicant(1)));
  for(const seed of [2,3,4]) s=redraw(s,scene(s).token,null,seed);
  s=redraw(s,scene(s).token,{name,background:'masters',topic:'ml',strength:'research',origin:'us',
    means:'business',household:'alone',tradition:'solo',publications:'none',firstGen:'no',ambition:'academic'},5);
  await open(page,s);
  await expect(page.locator('.j-intro')).toContainText(name);
  await button(page,'start').click();
  await expect(page.locator('#j-title')).toHaveText(name);
  await expect(page.locator('#j-title [class^=ink-]')).toHaveCount(0);
  const result=await page.evaluate(async()=>{
    const {localizePeople}=await import('/src/i18n/people.js');
    const row=document.createElement('div');
    row.innerHTML='<button data-id="Cosima">Cosima</button><small lang="en">Cosima</small>'+
      '<textarea>Cosima</textarea><input value="Cosima"><option>Cosima</option>'+
      '<div class="backup-preview">Cosima</div>';
    localizePeople(row,{player:{name:'Student'},namesUsed:['Cosima Yarrow']});
    return [...row.children].map(c=>[c.textContent,c.dataset.id||c.value||'']);
  });
  expect(result).toEqual([['柯思码','Cosima'],['Cosima',''],['Cosima','Cosima'],['','Cosima'],['Cosima','Cosima'],['Cosima','']]);
});

test('referee and interviewer labels keep their role on either side of enrollment',async({page})=>{
  const intro=newJourney(prepareRun(drawApplicant(1)));
  await open(page,readUntil(intro,'writer'));
  await button(page,'start').click();
  await expect(page.locator('.j-choices .ink-advisor').first()).toHaveCSS('color',colors.advisor);
  await expect(page.locator('.j-phone-tour .ink-advisor').first()).toHaveCSS('color',colors.advisor);
  await button(page,'choose').first().click();
  await expect(page.locator('.j-receipt .ink-advisor')).toHaveCSS('color',colors.advisor);
  await button(page,'journal').first().click();
  await expect(page.locator('.j-journal .ink-advisor').first()).toHaveCSS('color',colors.advisor);
  await expect(page.locator('.j-sheet h2 .ink-player').first()).toHaveCSS('color',colors.player);
  await open(page,readUntil(intro,'interview'));
  await button(page,'start').click();
  await expect(page.locator('#j-title .ink-advisor')).toHaveCSS('color',colors.advisor);
  await button(page,'menu').click();
  await page.locator('[data-action=language][data-id=en]').click();
  await expect(page.locator('#j-title .ink-advisor')).toContainText('Prof.');
  await expect(page.locator('#j-title .ink-advisor')).toHaveCSS('color',colors.advisor);
});
