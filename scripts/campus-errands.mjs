// A single quick career, including the calendar, courier charges and the
// consequences of those orders. Save points never edit the student's stats.
import { expect } from '@playwright/test';
import { journeyMoment as scene,choosePage as pick } from '../src/engine/journey.js';
import { validRun } from '../src/engine/save.js';
import { orderErrand,errandMenu } from '../src/engine/errands.js';
import { setPlan } from '../src/engine/agenda.js';
import { routineToken,startRoutine } from '../src/engine/routines.js';
import { planToken } from '../src/data/agenda.js';

export function chapters(s) {
  const marks={};
  const errands=[
    [0,'bites.meal.'],[2,'bro.clinic.'],[5,'zoom.grocery.'],[9,'bro.market.'],[14,'dawdle.meal.'],
    [20,'bro.lab.','ride'],[22,'bites.meal.','lunch'],[25,'zoom.grocery.','produce'],
    [29,'dawdle.meal.'],[34,'bites.meal.'],[40,'bro.lab.'],[42,'zoom.grocery.'],
    [45,'dawdle.meal.'],[49,'bro.clinic.'],[54,'zoom.grocery.'],
  ];
  for(let turn=0;turn<320;turn++) {
    const m=scene(s);
    if(m.kind==='end') break;
    if(m.kind==='proof' && m.options[0]?.id==='own' && !marks.draft) marks.draft=s;
    if(s.program && s.month>=errands[0]?.[0]) {
      if(!s.journey.routines?.length && m.kind==='friday') {
        s=setPlan(s,{id:'groceries',store:'trader',week:0,day:1,slot:2,turn:planToken(s)});
        s=startRoutine(s,{month:0,day:1,slot:2,every:'month',turn:routineToken(s)}).run;
      }
      const [,prefix,key]=errands[0];
      const order=errandMenu(s).find(q=>!q.reason && q.id.startsWith(prefix));
      if(order) {
        if(key) marks[key]=s;
        s=orderErrand(s,order);
        errands.shift();
      }
    }
    const choice=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    s=pick(s,choice.id,{paperWork:true,handMail:true,cinema:true});
  }
  expect(s.phase).toBe('ending');
  expect(validRun(s)).toBe(true);
  expect(errands).toHaveLength(0);
  return {...marks,end:s};
}

export async function record(movie) {
  const {chapter,shoot,still,tap,touch}=movie;
  const find=q=>movie.page.locator(q).first();
  const hit=(q,n)=>touch(find(q),n);
  const slip=kind=>expect(find('.dash-slip')).toHaveAttribute('data-outcome',kind);
  await chapter('draft');
  await shoot(17);
  await tap('choose','own',126);
  await expect(find('.buddy-bubble')).toBeVisible();
  await still('dash-chat');
  await shoot(25);
  await tap('buddy',null,40);
  await expect(find('.buddy-history[open]')).toBeVisible();

  await chapter('ride');
  await shoot(18);
  await tap('wallet',null,23);
  await hit('.dash-go',17);
  await tap('dash-tab','ride',36);
  await tap('order','bro.lab.',46);
  await slip('chatty');
  await still('dash-ride');
  await shoot(39);
  await hit('.dash-charges summary',43);
  await hit('.dash-end [data-action=journey-close]',19);
  await expect(find('canvas[data-movie=delivery]')).toBeVisible();
  await shoot(18);

  await chapter('lunch');
  await shoot(17);
  await tap('inbox',null,23);
  await hit('.f-launch[data-service=dash]',22);
  await tap('dash-tab','meal',15);
  await still('dash-order');
  await shoot(21);
  await tap('order','bites.meal.',54);
  await slip('swap');
  await still('dash-swap');
  await shoot(24);
  await tap('dash-tab','past',34);
  await expect(find('.dash-past button')).toBeVisible();

  await chapter('produce');
  await shoot(20);
  await tap('inbox',null,19);
  await hit('.f-launch[data-service=dash]',14);
  await tap('dash-tab','grocery',34);
  await tap('order','zoom.grocery.qfc',70);
  await slip('slow');
  await shoot(18);

  await chapter('end');
  await shoot(28);
  await tap('menu',null,14);
  await tap('album',null,19);
  await tap('stamp-group','delivery',13);
  await tap('stamp','generous',19);
  await expect(find('.j-stamp-info')).toContainText('???');
  await still('dash-clue');
  await shoot(18);
  await tap('stamp','mobileViva',22);
  await tap('seal',null,14);
  await expect(find('.j-pin-seal')).toHaveAttribute('aria-pressed','true');
  await still('dash-stamp');
  await shoot(18);
  await hit('.j-overlay [data-action=journey-close]',19);
  await expect(find('.b-art .j-seal-held')).toBeVisible();
  await still('dash-book');
  await shoot(29);
  const wait=movie.page.waitForEvent('download');
  await hit('[data-action=keep-pdf]',31);
  const file=await wait;
  expect(file.suggestedFilename()).toBe('phd-simulator-yearbook-zh.pdf');
  expect(await file.failure()).toBeNull();
  const target=process.env.PHD_YEARBOOK;
  if(target) await file.saveAs(target);
  await shoot(14);
}
