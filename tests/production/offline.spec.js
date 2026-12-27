import { test as base, expect } from '@playwright/test';
import { preview } from 'vite';

const test = base.extend({
  disconnect: async ({browserName,context,baseURL},use) => {
    if (browserName !== 'webkit') return use(() => context.setOffline(true));
    // Playwright's WebKit offline emulation cancels service worker responses.
    // Shut down the local origin so the cache has to serve every request.
    const url = new URL(baseURL);
    expect(url.hostname).toBe('127.0.0.1');
    const server = await preview({
      preview:{host:url.hostname,port:Number(url.port),strictPort:true},logLevel:'error',
    });
    let closed = false;
    const stop = async () => {
      if (closed) return;
      closed = true;
      server.httpServer.closeAllConnections();
      await server.close();
    };
    try { await use(stop); } finally { await stop(); }
  },
});

test('installed game opens offline at its production subpath with the same file', async ({page,disconnect}) => {
  await page.goto('./');
  await page.locator('.boot').tap();
  const manifest = await page.evaluate(async () => {
    const url = document.querySelector('link[rel=manifest]').href;
    return (await fetch(url)).json();
  });
  expect(manifest.display).toBe('standalone');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(resolve =>
      navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
  });
  await page.locator('[data-action=wiz-choice][data-id=random]').tap();
  await page.locator('[data-action=wiz-next]').tap();
  await page.check('#eula');
  await page.locator('[data-action=wiz-next]').tap();
  const name = await page.locator('.pocket-id h2').innerText();
  await page.locator('.night-incoming').tap();
  await page.locator('[data-action=night-reply]').first().tap();
  const msg = await page.locator('.night-mine').innerText();
  await disconnect();
  expect((await page.reload()).fromServiceWorker()).toBe(true);
  await page.locator('.boot').tap();
  await expect(page.locator('[data-id=continue]')).toContainText(name);
  await page.locator('[data-action=wiz-next]').tap();
  await page.locator('[data-action=close-dialog]').tap();
  await page.locator('.desk-icon[data-app=pocket]').tap();
  await page.locator('[data-action=pocket-tab][data-id=night]').tap();
  await expect(page.locator('.night-mine')).toHaveText(msg);
  await page.locator('.pocket-link[data-app=gradapply]').tap();
  await page.locator('.guide [data-action=prep]').tap();
  await expect(page.locator('.night-incoming')).toBeVisible();
});

async function capture(page,file) {
  if(process.env.STORY_SCREENS!=='1') return;
  await page.screenshot({
    path:new URL(`../../docs/screens/${file}.png`,import.meta.url).pathname,
    animations:'disabled',
  });
}

test('the published model, decisions, Friday and LabChat survive a cold offline launch',async({page,disconnect,baseURL})=>{
  const errors = [], outside = [];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',req=>{
    if(req.method()!=='GET'||(!req.url().startsWith(baseURL) && req.url().startsWith('http'))) outside.push(req.url());
  });
  const button = (action,id)=>page.locator(`[data-action="${action}"]${id?'[data-id="'+id+'"]':''}`).first();
  const tap = (action,id)=>button(action,id).tap();
  const story = (id,val)=>page.locator(`.story [data-action="story"][data-id="${id}"]${val===undefined?'':'[data-value="'+val+'"]'}`).first().tap();
  await page.clock.setFixedTime(new Date(2**32*413+7));
  await page.goto('./');
  await page.locator('.boot').tap();
  const bundle=await page.evaluate(async()=>{
    const registration = await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller) await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    const key=(await caches.keys()).find(k=>k.startsWith('phdsim:'+registration.scope+':'));
    const cache=await caches.open(key);
    const list=(await cache.keys()).map(req=>req.url);
    const asset=list.find(u=>u.includes('/buddy-model-') && u.endsWith('.js'));
    return {key,scope:registration.scope,list,asset,bytes:asset?(await (await cache.match(asset)).arrayBuffer()).byteLength:0};
  });
  expect(bundle.scope).toBe(baseURL);
  expect(bundle.list.every(u=>u.startsWith(baseURL))).toBe(true);
  expect(bundle.list).toContain(baseURL+'index.html');
  expect(bundle.list).toContain(baseURL+'manifest.webmanifest');
  expect(bundle.list).toContain(baseURL+'academic-512.png');
  expect(bundle.bytes).toBeGreaterThan(10000);
  expect(bundle.bytes).toBeLessThan(16000);
  await expect(page.locator('[data-connection]')).toHaveText('Offline ready');
  console.log('Offline cache',bundle.key,bundle.asset,bundle.bytes);
  await disconnect();
  expect((await page.reload()).fromServiceWorker()).toBe(true);
  await page.locator('.boot').tap();
  await capture(page,'story-start');
  await tap('language','zh');
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  await tap('story-start');
  const name=await page.locator('.pocket-id h2').innerText();
  await capture(page,'story-file');
  await story('prepare','topic');
  for(let i=0;i<3;i++) {
    await story('file');
    if(i<2)await page.locator('.dialog [data-action=choice]:enabled').first().tap();
  }
  await tap('admissions');
  await story('skip-interview');
  await tap('decisions');
  await expect(page.locator('.story-envelope')).toBeVisible();
  await capture(page,'story-letters');
  await story('read-rest');
  await tap('offer-open');
  await tap('offer-submit');
  await tap('offer-begin');
  await expect(page.locator('.story-table')).toBeVisible();
  await capture(page,'story-friday');
  await story('friday',0);
  await page.locator('.story-tools [data-page=buddy]').tap();
  await page.locator('[data-action=buddy][data-topic=stayed]').tap();
  await expect(page.locator('.balloon')).toHaveCount(0);
  const reply=await page.locator('.buddy-thread [aria-live] p:not(.night-mine)').last().innerText();
  expect(reply).toMatch(/[一-鿿]/);
  await capture(page,'story-buddy');
  await page.locator('[data-action=buddy-reply][data-answer=yes]').tap();
  await page.reload();
  await page.locator('.boot').tap();
  await expect(button('wiz-choice','continue')).toContainText(name);
  await tap('story-start');
  await page.locator('.story-tools [data-page=buddy]').tap();
  await expect(page.locator('.buddy-thread')).toContainText(reply);
  await expect(page.locator('.buddy-thread .night-wait')).toBeVisible();
  await page.locator('.pocket-link[data-app=chat]').tap();
  await expect(page.locator('.client')).toContainText(reply);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('Chinese first launch', () => {
  test.use({locale:'zh-CN',viewport:{width:320,height:740}});
  test('language, large text and the application file survive an offline relaunch',async({page,disconnect}) => {
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.goto('./?launch=home');
    await page.locator('.boot').tap();
    await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
    await expect(page.locator('[data-connection]')).toHaveText('离线就绪',{timeout:30000});
    const start = page.locator('[data-action=story-start]');
    await expect(start).toContainText('抽一份人生');
    for (let i=0;i<3;i++) await page.getByRole('button',{name:'A+',exact:true}).tap();
    await start.tap();
    const name=await page.locator('.pocket-id h2').innerText();
    const font=await page.locator('.story').evaluate(el=>getComputedStyle(el).fontSize);
    await disconnect();
    expect((await page.goto('./index.html?launch=home')).fromServiceWorker()).toBe(true);
    await page.locator('.boot').tap();
    await expect(start).toContainText('继续这段人生');
    await page.locator('[data-action=language][data-id=en]').tap();
    await expect(start).toContainText('Continue my story');
    await start.tap();
    await expect(page.locator('.pocket-id h2')).toHaveText(name);
    await expect(page.locator('.story')).toHaveCSS('font-size',font);
    await expect(page.locator('.story-question h2')).toHaveText('What goes in the first column?');
    expect(await page.locator('.story').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    expect(errors).toEqual([]);
  });
});
