import {test,expect} from '@playwright/test';
import {readUntil} from '../reader-helpers.js';

test.use({viewport:{width:375,height:720},hasTouch:true,isMobile:true});
const button=(page,key)=>page.locator('[data-action="'+key+'"]').first();
const tap=(page,key)=>button(page,key).tap();
const settings=p=>p.evaluate(async()=>(await import('/src/engine/save.js')).loadSave(localStorage).meta.settings);
const activity=p=>p.evaluate(()=>({
  states:window.audioSeen.contexts.map(x=>x.state),bars:window.audioSeen.bars,effects:window.audioSeen.effects,
}));
const openOptions=async p=>{
  await tap(p,'journey-menu');
  const summary=p.locator('.j-options summary');
  if(!await p.locator('.j-options[open]').count()) await summary.tap();
};
test.beforeEach(async({page})=>{
  // Observe real scheduled buffers and oscillator starts. No fake clock, test
  // interface, substitute context or request for autoplay permission.
  await page.addInitScript(()=>{
    const seen=window.audioSeen={contexts:[],bars:[],effects:0};
    const c=window.AudioContext||window.webkitAudioContext;
    for(const [kind,callback] of [
      ['createBufferSource',n=>seen.bars.push([n.buffer.duration,n.buffer.getChannelData(0).some(x=>Math.abs(x)>.01)])],
      ['createOscillator',()=>seen.effects++],
    ]) {
      const original=c.prototype[kind];
      c.prototype[kind]=function(...args) {
        if(!seen.contexts.includes(this)) seen.contexts.push(this);
        const node=original.apply(this,args);
        const start=node.start;
        node.start=function(...args) {callback(node);return start.apply(node,args);};
        return node;
      };
    }
  });
});

test('one tap silences an active track and its effects, including after reload',async({page})=>{
  await page.goto('/');
  const speaker=button(page,'journey-mute');
  await expect(speaker).toBeVisible();
  expect(await activity(page)).toEqual({states:[],bars:[],effects:0});
  await tap(page,'journey-start');
  await expect.poll(async()=>(await activity(page)).bars.length).toBeGreaterThanOrEqual(2);
  const enabled=await activity(page);
  expect(enabled.states).toEqual(['running']);
  expect(enabled.effects).toBeGreaterThan(0);
  expect(enabled.bars[0][1]).toBeTruthy();
  await speaker.tap();
  await expect.poll(async()=>(await activity(page)).states).toEqual(['suspended']);
  await tap(page,'journey-menu');
  await tap(page,'journey-close');
  expect((await activity(page)).effects).toBe(enabled.effects);
  await page.reload();
  await expect(speaker).toHaveAttribute('aria-pressed','false');
  await tap(page,'journey-start');
  expect(await activity(page)).toEqual({states:[],bars:[],effects:0});
  await speaker.tap();
  await expect.poll(async()=>(await activity(page)).states).toEqual(['running']);
  expect((await settings(page)).sound).toBe(true);
});

test('independent switches, backgrounding and returning to a conference',async({page})=>{
  await page.goto('/');
  await page.evaluate(async s=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    const meta=emptyMeta();
    Object.assign(meta.settings,{sound:true,effects:false,lang:'zh'});
    saveRun(localStorage,s,meta);
  },readUntil(1,'trip'));
  await page.reload();
  await tap(page,'journey-start');
  await openOptions(page);
  await expect(page.locator('.j-options')).toContainText('海报筒');
  await expect.poll(async()=>(await activity(page)).bars.length).toBeGreaterThanOrEqual(2);
  const music=await activity(page);
  expect(music.effects).toBe(0);
  expect(music.bars.at(-1)[0]).toBeCloseTo(240/116,3);
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await expect.poll(async()=>(await activity(page)).states).toEqual(['suspended']);
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  await expect.poll(async()=>(await activity(page)).bars.length).toBeGreaterThan(music.bars.length);
  const option=id=>page.locator('[data-comfort="'+id+'"]');
  await option('effects').check();
  await option('music').uncheck();
  expect(await settings(page)).toMatchObject({sound:true,effects:true,music:false});
  await page.reload();
  await tap(page,'journey-start');
  await openOptions(page);
  await expect(option('effects')).toBeChecked();
  await expect(option('music')).not.toBeChecked();
  const silent=await activity(page);
  expect(silent.bars).toHaveLength(0);
  expect(silent.effects).toBeGreaterThan(0);
});

test('the speaker does not restart a timed oral, even after changing the clock preference',async({page})=>{
  await page.goto('/');
  await page.evaluate(async s=>{
    const {saveRun,emptyMeta}=await import('/src/engine/save.js');
    saveRun(localStorage,s,emptyMeta());
  },readUntil(1,'prelim'));
  await page.reload();
  await tap(page,'journey-start');
  await tap(page,'oral-pace');
  await tap(page,'oral-pace');
  await tap(page,'oral-start');
  await expect(button(page,'oral-answer')).toBeEnabled();
  await tap(page,'oral-answer');
  await expect(button(page,'oral-answer')).toHaveAttribute('data-index','2');
  const title=page.locator('#j-title');
  const q=await title.textContent();
  await tap(page,'journey-mute');
  await expect(title).toHaveText(q);
  await expect(button(page,'oral-answer')).toHaveAttribute('data-index','2');
  await expect(page.locator('.o-clock b')).toBeVisible();
  await tap(page,'oral-answer');
  await expect(button(page,'oral-answer')).toHaveAttribute('data-index','3');
  await expect(button(page,'journey-mute')).toHaveAttribute('aria-pressed','false');
  await expect.poll(async()=>(await activity(page)).states).toEqual(['suspended']);
});

test('disabled browser audio never blocks a choice or saving',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'AudioContext',{value:class {constructor() {throw Error('disabled');}}});
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await tap(page,'journey-start');
  await tap(page,'journey-choose');
  await page.reload();
  await tap(page,'journey-start');
  await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene','temper');
  await expect(page.locator('[data-scene]')).toHaveAttribute('data-key','midnight');
  expect(errors).toEqual([]);
});
