import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const button = (page,action,id) => page.locator(`[data-action="${action}"]${id == null ? '' : `[data-id="${id}"]`}`);
const story = (page,id,value) => page.locator(`.story [data-action=story][data-id="${id}"]${value == null ? '' : `[data-value="${value}"]`}`);
const tap = (page,action,id) => button(page,action,id).first().tap();
async function fits(page) {
  const [total,visible] = await page.locator('.client').evaluate(el=>[el.scrollWidth,el.clientWidth]);
  expect(total).toBeLessThanOrEqual(visible+1);
}
async function photo(page,file) {
  if (process.env.STORY_SHOTS) {
    await page.locator('.client').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1).forEach(a=>a.finish()));
    await page.screenshot({path:`/private/tmp/${file}-${page.viewportSize().width}.png`});
  }
}

test.describe('phone conveniences',()=>{
  test.use({viewport:{width:375,height:812},hasTouch:true});
  test('a generated invitation in the pocket and in the same LabChat DM, offline',async({page,context})=>{
    await start(page,'zh');
    await apply(page);
    await page.locator('.story-tools [data-page=buddy]').tap();
    const calls = [];
    page.on('request',req=>calls.push(req.url()));
    await context.setOffline(true);
    await page.locator('[data-action=buddy][data-topic=campus]').tap();
    const reply = await page.locator('.buddy-thread [aria-live] p:not(.night-mine)').innerText();
    expect(reply).toMatch(/[一-鿿]/);
    await photo(page,'buddy');
    await page.locator('[data-action=buddy-reply][data-answer=yes]').tap();
    await expect(page.locator('.buddy-thread .night-wait')).toBeVisible();
    await page.locator('.pocket-link[data-app=chat]').tap();
    await expect(page.locator('.client')).toContainText(reply);
    expect(calls.filter(url=>/^https?:/.test(url))).toEqual([]);
    await context.setOffline(false);
    await page.reload();
    await page.locator('.boot').tap();
    await tap(page,'story-start');
    await page.locator('.story-tools [data-page=buddy]').tap();
    await expect(page.locator('.buddy-thread')).toContainText(reply);
    await expect(page.locator('.buddy-thread .night-wait')).toBeVisible();
  });

  test('fast mode pauses at a real choice, with a record of what it did',async({page})=>{
    await start(page,'en');
    await tap(page,'story-speed');
    await story(page,'speed','protect').tap();
    await apply(page);
    await story(page,'friday',1).tap();
    await tap(page,'start-project');
    await expect(page.locator('#scene-title')).toContainText('Welcome to the department');
    const log = page.locator('.dialog .story-recent details');
    await expect(log).toContainText('automatic steps');
    await log.locator('summary').tap();
    await expect(log.locator('li').first()).toBeVisible();
    await photo(page,'fast');
    await page.reload();
    await page.locator('.boot').tap();
    await tap(page,'wiz-next');
    await expect(page.locator('#scene-title')).toContainText('Welcome to the department');
    await expect(page.locator('.story-tools')).toContainText('Rest');
    await expect(page.locator('.dialog .one-skip')).toHaveCount(0);
    await page.locator('.dialog .scene-speed summary').tap();
    await page.locator('.dialog [data-id=speed][data-value=off]').tap();
    await expect(page.locator('#scene-title')).toContainText('Welcome to the department');
    await expect(page.locator('.scene-speed summary')).toContainText('1×');
  });
  test('the local model samples both languages with no remote requests',async({page,browserName})=>{
    await page.goto('/?classic=1');
    const result = await page.evaluate(async()=>{
      const {generate} = await import('/src/engine/buddy.js');
      const {topics,voices} = await import('/src/engine/buddy-language.js');
      const seen = new Set(), rng = {rng:147};
      const start = performance.now();
      for (let i=0;i<10000;i++) seen.add(generate(topics[i%topics.length],i%voices,rng).join(','));
      return {elapsed:performance.now()-start,unique:seen.size};
    });
    console.log('10k Buddy samples in',browserName,result);
    expect(result.unique).toBeGreaterThan(300);
  });

  test('a sealed paper decision is the only content on screen until opened',async({page})=>{
    await start(page,'zh');
    await apply(page);
    const verdict=await page.evaluate(async()=>{
      const {loadSave,saveRun}=await import('/src/engine/save.js');
      const {createProject,venuesForTopic,decide}=await import('/src/engine/paper.js');
      const {collectDecisions}=await import('/src/engine/story.js');
      const {run,meta}=loadSave(localStorage);
      const p=createProject(run);
      const v=venuesForTopic(p.topic)[0];
      Object.assign(p,{status:'Submitted',venueId:v.id,submissionHistory:[{venue:v.name,outcome:'Under review'}]});
      const before=structuredClone(run);
      decide(run,p,-1);
      collectDecisions(before,run);
      saveRun(localStorage,run,meta);
      return p.submissionHistory[0].outcome;
    });
    expect(verdict).toBe('Reject');
    for(let i=0;i<2;i++){
      await page.reload();
      await page.locator('.boot').tap();
      await tap(page,'story-start');
      await expect(page.locator('.paper-packet')).toBeVisible();
      await expect(page.locator('#app')).not.toContainText(/拒稿|Reject/);
      await expect(page.locator('.story, .award-toast')).toHaveCount(0);
    }
    if(process.env.STORY_SHOTS)await page.screenshot({path:'/private/tmp/packet-375.png',animations:'disabled'});
    await tap(page,'story','read-paper');
    await expect(page.locator('.paper-receipt h3')).toHaveText('拒稿');
    await page.locator('.paper-receipt summary').tap();
    await expect(page.locator('.paper-receipt blockquote').first()).toBeVisible();
    await photo(page,'reviews');
  });

  test('a complete story can be played from the visible controls without visiting the manager',async({page})=>{
    test.setTimeout(120000);
    const errors = [];
    page.on('pageerror',err=>errors.push(err.message));
    await start(page,'en');
    const applicant = await page.locator('.story .pocket-id h2').innerText();
    await apply(page);
    await tap(page,'story-speed');
    await story(page,'speed','work').tap();
    await story(page,'friday',0).tap();
    await page.locator('.story-tools [data-page=buddy]').tap();
    await page.locator('[data-action=buddy][data-topic=stayed]').tap();
    await page.locator('[data-action=buddy-reply][data-answer=yes]').tap();
    await page.locator('.pocket-link[data-app=story]').tap();
    // Click through the real renderer and autosave. Choose the top ordinary
    // reply, delaying unscheduled meetings, and take the short conference.
    const result = await page.evaluate(async () => {
      const recent = [], freq = {};
      const find = (root, selector) => [...root.querySelectorAll(selector)].find(el=>!el.disabled && !el.closest('[inert]') && el.getClientRects().length);
      const result = problem=>({problem,recent,freq});
      for (let i=0;i<420;i++) {
        const dialog = find(document,'.dialog'), root = dialog || document;
        if (!dialog && find(root,'.transcript')) return result(null);
        const pick = selector=>find(root,selector);
        const next = pick('[data-action=summons][data-id=late]') || pick('[data-action=milestone][data-id=balanced]') ||
          pick('[data-action=trip-visa][data-id=normal]') || pick('[data-action=story][data-id=conference]') ||
          pick('[data-action=lecture-skip]') || pick('[data-action=cv-all]') || pick('[data-action=take-offer]') || pick('[data-action=epilogue-end]') ||
          pick('.choices [data-action]:not([data-action=accessibility])') || pick('.story-page .story-actions > button');
        if (!next) return result(root.innerText?.slice(0,240) || 'No button');
        const key = [next.dataset.action,next.dataset.id,next.dataset.value].filter(Boolean).join('/');
        if (recent.length>=3 && recent.slice(-3).every(x=>x===key) && !key.startsWith('story/focus') && !key.startsWith('revise/')) {
          return result('Repeating '+key+' '+root.innerText.slice(0,180));
        }
        recent.push(key); if(recent.length>10) recent.shift();
        freq[next.dataset.action]=(freq[next.dataset.action]||0)+1;
        next.click();
        if (i%10===0) await new Promise(resolve=>requestAnimationFrame(resolve));
      }
      return result('Did not finish');
    });
    expect(errors).toEqual([]);
    expect(result.problem,JSON.stringify(result)).toBeNull();
    await photo(page,'ending');
    await expect(page.locator('.ending-story')).toHaveAttribute('open','');
    await expect(page.locator('.story-last')).toBeVisible();
    await expect(page.locator('.statement')).toContainText('recurring appointment');
    const download = page.waitForEvent('download');
    await tap(page,'keep-statement');
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/statement-7\.txt$/);
    const notes = await readFile(await file.path(),'utf8');
    expect(notes).toContain('1 more time');
    expect(notes).toContain('A note in the margin');
    expect(notes).not.toContain('undefined');
    await page.locator('.story-replay summary').tap();
    await tap(page,'story-replay');
    await expect(page.locator('.story .pocket-id h2')).toHaveText(applicant);
    await expect(page.locator('.story-echo')).toContainText('Research came first');
    await story(page,'prepare','rent').tap();
    await expect(page.locator('.story-page')).toContainText('Stipend minus rent');
    await page.reload();
    await page.locator('.boot').tap();
    await tap(page,'story-start');
    await expect(page.locator('.story-page')).toContainText('Stipend minus rent');
    expect(errors).toEqual([]);
  });
});
async function start(page,lang) {
  await page.clock.setFixedTime(new Date(2**32*413 + 7));
  await page.goto('/?classic=1');
  await page.locator('.boot').tap();
  if (lang==='zh') await tap(page,'language','zh');
  await photo(page,'intro');
  await tap(page,'story-start');
  await expect(page.locator('.story .pocket-id h2')).toBeVisible();
  await fits(page);
  await photo(page,'life');
}
async function apply(page) {
  await story(page,'prepare','topic').tap();
  await expect(page.locator('.story-shortlist li')).toHaveCount(6);
  await fits(page);
  await photo(page,'apply');
  for (let i=0;i<3;i++) {
    await story(page,'file').tap();
    if (i<2) await page.locator('.dialog [data-action=choice]:enabled').first().tap();
  }
  await tap(page,'admissions');
  await expect(page.locator('.story-call')).toBeVisible();
  await fits(page);
  await story(page,'skip-interview').tap();
  await tap(page,'decisions');
  await photo(page,'letters');
  await expect(button(page,'offer-open')).toHaveCount(0);
  await tap(page,'decision-open');
  await tap(page,'decision-close');
  await story(page,'read-rest').tap();
  await fits(page);
  await photo(page,'offers');
  await tap(page,'offer-open');
  await tap(page,'offer-submit');
  await tap(page,'offer-begin');
  await expect(story(page,'friday',0)).toBeVisible();
  await photo(page,'friday');
  await fits(page);
}

for (const [width,height,lang] of [[320,640,'zh'],[390,844,'en'],[1280,800,'zh']]) {
  test.describe(`story at ${width}`,()=>{
    test.use({viewport:{width,height},hasTouch:true});
    test('one tap to a file, real applications, a lunch and the same desk',async({page})=>{
      test.setTimeout(45000);
      const errors = [];
      page.on('pageerror',err=>errors.push(err.message));
      await start(page,lang);
      await apply(page);
      await story(page,'friday',0).tap();
      await expect(page.locator('.story-recent')).toContainText(lang==='zh'?'例会':'recurring meeting');
      await page.locator('.story-tools [data-app=dashboard]').tap();
      await expect(page.locator('.story')).toHaveCount(0);
      await page.locator('.desk-icon[data-app=story]').tap();
      await tap(page,'start-project');
      await page.reload();
      await page.locator('.boot').tap();
      await tap(page,'story-start');
      await expect(page.locator('.story-paper')).toBeVisible();
      await fits(page);
      await photo(page,'research');
      await story(page,'focus').first().tap();
      await expect(page.locator('.dialog [data-action=choice]').first()).toBeVisible();
      await photo(page,'meeting');
      await expect(page.locator('[data-scene-timer]')).toBeHidden();
      await page.locator('.dialog .one-skip').tap();
      await expect(page.locator('.story-tools')).toContainText(lang==='zh'?'常速':'1×');
      expect(errors).toEqual([]);
    });
  });
}
