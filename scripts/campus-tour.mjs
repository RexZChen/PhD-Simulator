// Run through scripts/capture-keepsakes.mjs --tour. Both sides of the
// application-season cut use the exact shortlist and dream in the footage.
import { expect } from '@playwright/test';
import { readUntil,scene } from '../tests/reader-helpers.js';
import { editSchoolPlan } from '../src/engine/school-list.js';
import { dreamSchool } from '../src/data/school-list.js';
import { delegateApplications } from '../src/engine/application-pass.js';
import { SAVE_KEY } from '../src/engine/save.js';

const edit=(s,mode,school,value)=>editSchoolPlan(s,scene(s),{turn:scene(s).token,mode,school},value);
export function chapters(s) {
  const filing=readUntil(s,'filing');
  const list=edit(edit(filing,'swap','cornbelt','bu'),'dream','bu');
  const gen=delegateApplications(list,scene(list).token);
  let frame=gen.next();
  while(!frame.done) frame=gen.next();
  const offer=readUntil(frame.value,'offer',{interview:'one'});
  expect(scene(offer).options.some(o=>o.id==='bu')).toBe(true);
  return {filing,offer};
}

export async function record(movie) {
  const {chapter,shoot,still,tap,ring,touch}=movie;
  const node=selector=>movie.page.locator(selector).first();
  const hit=async(selector,n=16)=>{
    console.log(selector,n);
    await touch(node(selector),n);
  };
  const top=async selector=>{
    await node(selector).evaluate(el=>el.scrollIntoView({block:'start'}));
    await shoot(6);
  };
  const save=()=>movie.page.evaluate(k=>JSON.parse(localStorage.getItem(k)).run,SAVE_KEY);
  const area=id=>hit('button[data-area='+id+']',15);
  const back=()=>hit('[data-do=back]',8);
  const view=(name,n)=>hit('[data-reel='+name+']',n);
  const button=(school,action)=>'[data-site='+school+'] [data-do='+action+']';
  const inspect=async name=>{
    await hit(button(name,'look'));
    await hit(button(name,'seasons'),21);
  };
  async function scrub(dest,n=21) {
    const slider=node('.town-track input');
    const box=await slider.boundingBox();
    const start=Number(await slider.inputValue())/1439;
    for(let i=0;i<=n;i++) {
      const percent=start+(dest-start)*(.5-.5*Math.cos(Math.PI*i/n));
      const x=box.x+10+percent*(box.width-20),y=box.y+box.height*.5;
      await ring({x,y});
      await movie.page.mouse.move(x,y);
      if(!i)await movie.page.mouse.down();
      await shoot(1);
    }
    await movie.page.mouse.up();
    await ring(null);
  }
  await chapter('filing');
  await shoot(25);
  await hit('.usa-open',36);
  await still('school-map');
  await area('alaska');
  await inspect('fairbanks');
  await view('winter',12);
  await scrub(.97);
  await expect(node('.town-stamp')).toContainText('极光');
  await shoot(33);
  await still('winter-tour');
  await view('summer',32);
  await view('close',5);
  await back();
  await area('hawaii');
  await inspect('alohastate');
  await view('winter',14);
  await scrub(.43,14);
  await shoot(27);
  await still('island-tour');
  await view('close',5);
  await back();
  await area('northeast');
  await hit('button[data-city=boston]',30);
  await still('boston-schools');
  await hit(button('bu','add'),20);
  await hit('[data-replace=cornbelt]',16);
  await hit(button('bu','dream'),29);
  expect(dreamSchool(await save())).toBe('bu');
  await hit('[data-do=done]',23);
  await chapter('offer');
  await shoot(23);
  await tap('choose','bu',16);
  await expect(node('[data-film=arrival]')).toBeVisible();
  expect((await save()).program.id).toBe('bu');
  await shoot(30);
  await tap('choose','0',14);
  await tap('choose','check',19);
  await expect(node('.v-camera')).toBeVisible();
  await tap('wallet',null,14);
  await hit('.grocery-list summary',2);
  await top('.grocery-list summary');
  await shoot(29);
  await still('groceries');
  await tap('market','basket-trader',24);
  await tap('close',null,16);
  await expect(node('[data-activity=groceries]')).toBeVisible();
  await shoot(38);
  await tap('agenda',null,12);
  await hit('.cal-mode [data-view=week]',24);
  const friday='.cal-week [data-day="1"][data-slot="1"]';
  await expect(node(friday)).toHaveAttribute('title',/导师例会/);
  await hit('.cal-week [data-day="2"][data-slot="1"]',12);
  await tap('category','life',10);
  await hit('.grocery-list summary',2);
  await top('.grocery-list summary');
  await shoot(16);
  await hit('[data-action=journey-schedule][data-store=trader]',11);
  await top('.j-set');
  await shoot(19);
  await hit('.term-scope [data-id=week]',34);
  const run=await save();
  expect(run.journey.routines.at(-1)).toMatchObject({store:'trader',every:'week'});
  expect(run.journey.purchases.at(-1).id).toBe('basket-trader');
  expect(run.journey.agenda.every(a=>a.slot===1 && a.store==='trader' && (a.day!==1 || a.week>3))).toBe(true);
  await expect(node(friday)).toHaveAttribute('title',/导师例会/);
  await still('term-repeat');
  await shoot(18);
  await tap('close',null,31);
}
