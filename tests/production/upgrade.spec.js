import { test, expect } from '@playwright/test';
import { preview } from 'vite';

// Install an earlier worker in an isolated local preview. The previous tab
// stays open as the new one starts, just as on a phone after an update.
if (process.env.PHD_PAGES !== '1') test('upgrading keeps old tabs readable and reopens the new edition offline', async ({page,context}) => {
  const previous = {
    name: 'previous-release',
    configurePreviewServer(server) {
      server.middlewares.use((req,res,next) => {
        if (req.url.endsWith('/previous.html')) {
          res.setHeader('Content-Type','text/html');
          res.end('<title>First edition</title>');
        } else if (req.url.endsWith('/previous.js')) {
          res.setHeader('Content-Type','text/javascript');
          res.end("self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))");
        } else next();
      });
    },
  };
  const server = await preview({
    logLevel:'error',plugins:[previous],preview:{host:'127.0.0.1',port:0},
  });
  const root = `http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
  const close = async () => {
    if (!server.httpServer.listening) return;
    server.httpServer.closeAllConnections();
    await server.close();
  };
  try {
    await page.goto(root+'previous.html');
    const key = await page.evaluate(async () => {
      await navigator.serviceWorker.register('./previous.js');
      const {scope} = await navigator.serviceWorker.ready;
      const key = 'phdsim:'+scope+':first';
      const cache = await caches.open(key);
      await cache.put('./index.html',new Response('Previous home'));
      await cache.put('./assets/zh-previous.js',new Response('Previously loaded language'));
      await cache.put('./assets/desktop-previous.js',new Response('Previous desktop'));
      await cache.put('./assets/desktop-previous.css',new Response('Previous theme'));
      await cache.put('./assets/obsolete.js',new Response('Obsolete'));
      // An intervening service-worker-only release has no unique lazy files.
      const interim = await caches.open('phdsim:'+scope+':same-assets');
      await interim.put('./index.html',new Response('Interim home'));
      return key;
    });
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const latest = await context.newPage();
    await latest.goto(root);
    await latest.locator('[data-action=journey-menu]').tap();
    await expect(latest.locator('[data-connection]')).toHaveText('Offline ready',{timeout:15000});
    await latest.locator('[data-action=journey-close]').tap();
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/offline.js') &&
      navigator.serviceWorker.controller.state === 'activated');
    await latest.locator('[data-action=journey-start]').tap();
    const name=await latest.locator('#j-title').innerText();
    await close();
    const files = await page.evaluate(async id =>
      (await (await caches.open(id)).keys()).map(r=>r.url),key);
    expect(await page.evaluate(()=>caches.keys())).not.toContain('phdsim:'+root+':same-assets');
    expect(files.sort()).toEqual(['desktop-previous.css','desktop-previous.js','zh-previous.js'].map(name=>root+'assets/'+name));
    expect(await page.evaluate(async () =>
      (await fetch('./assets/zh-previous.js')).text())).toBe('Previously loaded language');
    expect(await page.evaluate(async () =>
      (await fetch('./assets/desktop-previous.js')).text())).toBe('Previous desktop');
    expect(await page.evaluate(async () =>
      (await fetch('./assets/desktop-previous.css')).text())).toBe('Previous theme');
    expect((await latest.reload()).fromServiceWorker()).toBe(true);
    await expect(latest.locator('.j-intro')).toContainText(name);
    await latest.locator('[data-action=language][data-id=zh]').tap();
    await expect(latest.locator('[data-action=journey-start]')).toContainText('继续这段人生');
  } finally { await close(); }
});

// Pages may keep a navigation fresh for several minutes. Reopening from a
// home-screen icon must still discover an update, without replacing an open tab.
if (process.env.PHD_PAGES !== '1') test('reopening online revalidates a fresh cached homepage and keeps the open tab intact', async ({page,context}) => {
  let revision='First edition';
  const releases={
    name:'cacheable-homepage',
    configurePreviewServer(server) {
      server.middlewares.use((req,res,next)=>{
        if(req.url!=='/PhD-Simulator/') return next();
        res.setHeader('Content-Type','text/html');
        res.setHeader('Cache-Control','public, max-age=600');
        res.end(`<title>${revision}</title>`);
      });
    },
  };
  const server=await preview({logLevel:'error',plugins:[releases],preview:{host:'127.0.0.1',port:0}});
  const root=`http://127.0.0.1:${server.httpServer.address().port}/PhD-Simulator/`;
  try {
    await page.goto(root);
    await expect(page).toHaveTitle(revision);
    await page.evaluate(async()=>{
      await navigator.serviceWorker.register('./offline.js');
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
    const first=await context.newPage();
    await first.goto(root);
    await expect(first).toHaveTitle(revision);
    revision='New edition';
    const reopened=await context.newPage();
    expect((await reopened.goto(root)).fromServiceWorker()).toBe(true);
    await expect(reopened).toHaveTitle(revision);
    await expect(first).toHaveTitle('First edition');
  } finally {
    server.httpServer.closeAllConnections();
    await server.close();
  }
});
