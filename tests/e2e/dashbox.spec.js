import { test,expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { drawApplicant } from '../../src/engine/state.js';
import { prepareRun } from '../../src/engine/game.js';
import { newJourney } from '../../src/engine/journey.js';
import { pick,readUntil,scene } from '../reader-helpers.js';
import { SAVE_KEY } from '../../src/engine/save.js';
import { setPlan } from '../../src/engine/agenda.js';
import { planToken } from '../../src/data/agenda.js';
import { orderErrand,errandMenu } from '../../src/engine/errands.js';
import { replyPair } from '../../src/data/buddy-replies.js';
import { publicYearbook } from '../../src/ui/yearbook-pdf.js';

test.use({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
test.describe.configure({timeout:90_000});
const button=(p,name,id)=>p.locator('[data-action="journey-'+name+'"]'+(id?'[data-id="'+id+'"]':'')).first();
const tap=(p,name,id)=>button(p,name,id).tap();
const restore=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY);
const enrolled=()=>readUntil(1,'lab1');
const movie=()=>pick(enrolled(),'check',{cinema:true,paperWork:true});
const errors=[];
test.beforeEach(({page})=>{
  errors.length=0;
  page.on('pageerror',e=>errors.push(e.message));
});
test.afterEach(()=>expect(errors).toEqual([]));

async function setup(p,s,lang='en',quiet=true,buddy=true) {
  const ms=Date.UTC(2029,0,1,1);
  await p.clock.install({time:new Date(ms-120000)});
  await p.clock.pauseAt(new Date(ms));
  await p.goto('/');
  await p.evaluate(async({s,lang,quiet,buddy})=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{lang,quiet,sound:false,buddy,daySpeed:1});
    const {error}=saveRun(localStorage,s,meta);
    if(error) throw Error(error);
  },{s,lang,quiet,buddy});
  await p.reload();
  await tap(p,s.phase==='ending'?'last':'start');
}
const noOverflow=async p=>expect(await p.locator('[role=dialog]').last().evaluate(panel=>{
  const blocks=[panel,...panel.querySelectorAll('button,summary,.xa-scroll')];
  return blocks.filter(el=>el.clientWidth && el.scrollWidth-el.clientWidth>2).map(el=>el.className);
})).toEqual([]);

test('the last free block is gone. Delivery keeps every slot, installs a real app and cuts into the campus film',async({page})=>{
  let s=movie();
  for(let slot=0;slot<3;slot++) s=setPlan(s,{turn:planToken(s),week:0,day:1,slot,id:'break'});
  await setup(page,s,'zh',false);
  await tap(page,'inbox');
  await page.clock.runFor(450);
  await expect(page.locator('.f-extras [data-service=dash]')).toHaveCount(0);
  await page.locator('.f-fold').tap();
  await page.clock.runFor(600);
  await tap(page,'agenda');
  await expect(button(page,'dash')).toContainText('日程照旧');
  await tap(page,'dash');
  await page.clock.runFor(500);
  await tap(page,'dash-tab','grocery');
  await expect(page.locator('.dash-list')).toContainText('Trader Jokes');
  await tap(page,'order','zoom.grocery.trader');
  await page.clock.runFor(2500);
  await expect(page.locator('.dash-slip')).toHaveAttribute('data-outcome','lost');
  await expect(page.locator('.dash-slip [data-buddy-post=lost]')).toBeVisible();
  await expect(page.locator('.dash-slip .buddy-post b')).toHaveCSS('color','rgb(138, 232, 204)');
  await noOverflow(page);
  await expect(page.locator('.dash-slip .j-earned-life')).toBeInViewport({ratio:1});
  const {run,meta}=await restore(page);
  expect(run.journey.agenda).toEqual(s.journey.agenda);
  expect(run.journey.live).toEqual(s.journey.live);
  expect(run.journey.errands).toHaveLength(1);
  expect(meta.lifeStamps).toContain('emptyPorch');
  expect(run.rng).toBe(s.rng);
  await page.locator('.dash-charges summary').tap();
  await expect(page.locator('.dash-charges dl')).toContainText('小费');
  await expect(page.locator('.dash-impact')).toContainText('压力 +5');
  await tap(page,'phone-back');
  await tap(page,'phone-back');
  await expect(page.locator('.j-compact')).toBeVisible();
  await page.locator('.j-organize [data-action=journey-close]').tap();
  await page.clock.runFor(620);
  await expect(page.locator('canvas[data-movie=delivery]')).toHaveCount(1);
  await tap(page,'inbox');
  await page.clock.runFor(600);
  await page.locator('.f-launch[data-service=dash]').tap();
  await expect(page.locator('.dash-empty')).toContainText('Trader Jokes');
  await expect(page.locator('.dash-empty')).toContainText('9月8日');
  await noOverflow(page);
  await tap(page,'dash-tab','past');
  await tap(page,'dash-log','0');
  await expect(page.locator('.dash-story')).toContainText('送丢了');
  expect((await restore(page)).run.player.stats.money).toBe(run.player.stats.money);
});

test('an English receipt fits the classmate message and first hidden stamp on a small screen',async({page})=>{
  await setup(page,movie());
  await tap(page,'wallet');
  await tap(page,'dash');
  await tap(page,'dash-tab','grocery');
  await tap(page,'order','zoom.grocery.trader');
  await expect(page.locator('.dash-slip [data-buddy-post=lost]')).toBeVisible();
  await expect(page.locator('.dash-end [data-action=journey-close]')).toBeInViewport({ratio:1});
  const stamp=page.locator('.dash-slip .j-earned-life');
  await expect(stamp).toBeInViewport({ratio:1});
  await stamp.tap();
  await expect(page.locator('[data-action=journey-seal][data-id=emptyPorch]')).toBeVisible();
});

test('one ride and one delivery share a week. An English receipt and a bad ride tip stay readable at 320px with Buddy off',async({page})=>{
  await setup(page,movie(),'en',true,false);
  await tap(page,'wallet');
  await page.locator('.grocery-list summary').tap();
  await tap(page,'market','basket-trader');
  await tap(page,'dash');
  await tap(page,'dash-tab','ride');
  await tap(page,'order','bro.lab.');
  await expect(page.locator('.dash-slip')).toHaveAttribute('data-outcome','tip');
  await noOverflow(page);
  await expect(page.locator('.dash-slip [data-buddy-post]')).toHaveCount(0);
  await expect(page.locator('.dash-end [data-action=journey-close]')).toBeInViewport();
  await tap(page,'phone-back');
  await expect(page.locator('.dash-empty')).toContainText('Next ride from Sep 8');
  await noOverflow(page);
  await page.locator('.dash-empty [data-id=meal]').tap();
  await expect(page.locator('.dash-dish')).toBeVisible();
  await tap(page,'order','bites.meal.');
  const result=await restore(page);
  expect(result.run.journey.errands).toHaveLength(2);
  expect(result.run.journey.phone.pings).toBeUndefined();
  await page.reload();
  await tap(page,'start');
  await tap(page,'inbox');
  await page.clock.runFor(530);
  await page.locator('.f-launch[data-service=dash]').tap();
  await tap(page,'dash-tab','past');
  await expect(page.locator('.dash-past button')).toHaveCount(2);
  await noOverflow(page);
});

test('a same-day classmate DM appears in the conversation and the LabChat history',async({page})=>{
  const s=movie();
  const paid=orderErrand(s,errandMenu(s).find(a=>a.id==='bro.clinic.'));
  await setup(page,paid,'zh');
  await tap(page,'inbox');
  await page.clock.runFor(520);
  await page.locator('.f-stage [data-service=slack]').tap();
  await expect(page.locator('.pa-thread [data-buddy-post=chatty]')).toBeVisible();
  await expect(page.locator('.pa-thread [data-buddy-post=chatty] b')).toHaveCSS('color','rgb(138, 232, 204)');
  await page.locator('[data-action=journey-app-view][data-id=dm]').first().tap();
  await page.locator('.buddy-history summary').tap();
  await expect(page.locator('.buddy-history [data-buddy-post=chatty]')).toBeVisible();
  expect((await restore(page)).run.journey.errands).toHaveLength(1);
});

test('hidden clues, collection and cover seal persist. The complete yearbook downloads offline without changing the ending',async({page,context})=>{
  const opening=movie();
  const sent=orderErrand(opening,errandMenu(opening).find(a=>a.id==='zoom.grocery.trader'));
  const s=readUntil(sent,'end');
  await setup(page,s,'zh');
  await tap(page,'menu');
  await tap(page,'album');
  await expect(page.locator('.j-stamp-tabs button')).toHaveCount(6);
  await tap(page,'stamp-group','delivery');
  await tap(page,'stamp','generous');
  await expect(page.locator('.j-stamp-info')).toContainText('???');
  await expect(page.locator('.j-stamp-info')).not.toContainText('谢谢绕路');
  await expect(button(page,'seal')).toHaveCount(0);
  await tap(page,'stamp','emptyPorch');
  await tap(page,'seal');
  await expect(button(page,'seal')).toHaveAttribute('aria-pressed','true');
  await noOverflow(page);
  await page.locator('.j-overlay [data-action=journey-close]').tap();
  await expect(page.locator('.b-art .j-seal-held')).toBeVisible();
  expect((await restore(page)).meta.yearSeal).toBe('emptyPorch');
  await context.setOffline(true);
  const before=await restore(page);
  const wait=page.waitForEvent('download');
  await page.locator('[data-action=keep-pdf]').tap();
  const file=await wait;
  expect(file.suggestedFilename()).toBe('phd-simulator-yearbook-zh.pdf');
  const bytes=await readFile(await file.path());
  const raw=bytes.toString('latin1');
  expect(raw.startsWith('%PDF-1.7')).toBe(true);
  expect(raw.endsWith('%%EOF\n')).toBe(true);
  expect(raw.match(/\/Type \/Page /g)).toHaveLength(publicYearbook(s).pages.length);
  expect(raw).toContain('/ToUnicode ');
  expect(raw).toContain('/Outlines ');
  expect(raw).not.toContain('localStorage');
  expect(await restore(page)).toEqual(before);
});

test('a late draft plays its editing film first. The reply never covers a choice and opens the right DM',async({page})=>{
  let s=newJourney(prepareRun(drawApplicant(10)),{readerPace:'quick'});
  for(let turn=0;turn<180;turn++) {
    const m=scene(s);
    if(m.kind==='proof' && s.month>=46) break;
    const o=m.options.find(x=>!x.detail?.ending && !x.detail?.endingOnFail)||m.options[0];
    s=pick(s,o.id,{paperWork:true,handMail:true});
  }
  expect(scene(s).kind).toBe('proof');
  await page.setViewportSize({width:390,height:844});
  await setup(page,s,'zh',false);
  await tap(page,'choose',scene(s).options[0].id);
  await expect(page.locator('[data-paper-film=proof]')).toBeVisible();
  await expect(button(page,'buddy')).toHaveCount(0);
  await page.locator('.pf-skip').tap();
  await page.clock.runFor(1900);
  const post=page.locator('.buddy-bubble');
  await expect(post).toBeInViewport();
  await expect(post).toContainText('LabChat · 私信');
  const before=await restore(page);
  const row=before.run.journey.phone.pings.at(-1);
  expect(row.topic).toBe('draft');
  const text=replyPair(row)[1];
  await expect(post).not.toContainText(text);
  await expect(page.locator('button button')).toHaveCount(0);
  await tap(page,'buddy');
  await page.clock.runFor(600);
  await expect(page.locator('.buddy-history[open] [data-buddy-post] p').first()).toHaveText(text);
  expect((await restore(page)).run.journey.pages).toEqual(before.run.journey.pages);
});

test('native sharing takes a second tap. Canceling keeps the original download and only the PDF is shared',async({page})=>{
  const s=readUntil(131,'end');
  await setup(page,s);
  // No real recipient and no OS share sheet. Check the browser boundary
  // with the same Blob passed to the download link.
  await page.evaluate(()=>{
    const create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{window.printed=blob;return create(blob);};
    window.shares=[];
    Object.defineProperties(navigator,{
      canShare:{configurable:true,value:({files})=>files?.[0]?.type==='application/pdf'},
      share:{configurable:true,value:async data=>{
        const file=data.files[0];
        const src=new Uint8Array(await window.printed.arrayBuffer());
        const bytes=new Uint8Array(await file.arrayBuffer());
        window.shares.push({keys:Object.keys(data),name:file.name,length:data.files.length,
          equal:bytes.length===src.length && bytes.every((v,i)=>v===src[i])});
        if(window.shares.length===1) throw new DOMException('Canceled','AbortError');
      }},
    });
  });
  const wait=page.waitForEvent('download');
  await page.locator('[data-action=keep-pdf]').tap();
  const file=await wait;
  const share=page.locator('.b-share');
  await expect(share).toBeInViewport();
  await expect(page.locator('.b-pdf-notice')).toContainText('PDF ready');
  expect(await page.evaluate(()=>window.shares)).toEqual([]);
  await share.tap();
  await expect.poll(()=>page.evaluate(()=>window.shares.length)).toBe(1);
  await expect(share).toBeEnabled();
  await share.tap();
  await expect(share).toHaveCount(0);
  const payload={keys:['files'],name:file.suggestedFilename(),length:1,equal:true};
  expect(await page.evaluate(()=>window.shares)).toEqual([payload,payload]);
  await expect(page.locator('[data-action=keep-pdf]')).toBeFocused();
});

test('changing a custom name does not change any byte of the public PDF or its title',async({page})=>{
  const s=readUntil(131,'end');
  await setup(page,s);
  const result=await page.evaluate(async s=>{
    const {yearbookPDF}=await import('/src/ui/yearbook-pdf.js');
    const pending=yearbookPDF({...s,phase:'playing'});
    const print=async name=>{
      delete s.drawn;
      s.originalForm={name};
      s.player.name=name;
      s.ending={id:'legacy',title:'Saved by '+name,text:'The file belongs to '+name+'.'};
      return new Uint8Array(await yearbookPDF(s).arrayBuffer());
    };
    const a=await print('Private name 09'),b=await print('我自己填的名字');
    return {locked:!pending,equal:a.length===b.length && a.every((octet,i)=>octet===b[i])};
  },s);
  expect(result).toEqual({locked:true,equal:true});
});
