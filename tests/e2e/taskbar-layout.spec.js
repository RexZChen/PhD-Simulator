import { test, expect } from '@playwright/test';

async function seed(page, lang, phase) {
  await page.goto('/?classic=1');
  await page.evaluate(async ({ lang, phase }) => {
    const { createRun } = await import('/src/engine/state.js');
    const { prepareRun, dispatch } = await import('/src/engine/game.js');
    const { saveRun, emptyMeta } = await import('/src/engine/save.js');
    let run = null;
    if (phase === 'playing') {
      run = prepareRun(createRun(4242, { background: 'masters', international: false }));
      const advisor = run.advisors[6];
      run.phase = 'admissions'; run.offers = [advisor.schoolId];
      run.applications = [{ schoolId: advisor.schoolId, effort: 'tailored', poiId: advisor.id, status: 'admitted', funding: 'RA' }];
      run = dispatch(run, { type: 'ENROLL', id: advisor.id });
      run.tempo = 'week'; // Include the extra crunch indicator in the narrow tray.
    }
    const meta = emptyMeta();
    Object.assign(meta.settings, { lang, textSize: 4, tips: false, quiet: true });
    saveRun(localStorage, run, meta);
  }, { lang, phase });
  await page.reload();
  await page.locator('.boot').click();
  if (phase === 'playing') await page.locator('[data-action="wiz-next"]').click();
}

async function assertFooter(page) {
  const layout = await page.evaluate(() => {
    const rect = node => node.getBoundingClientRect().toJSON();
    const footer = document.querySelector('.taskbar');
    return { footer: rect(footer), nav: rect(document.querySelector('.workspace-nav')),
      workspace: rect(document.querySelector('.workspace')), width: innerWidth, height: innerHeight,
      controls: [...footer.querySelectorAll('button')].map(button => {
        const box = rect(button);
        const points = [[.15, .15], [.85, .15], [.5, .5], [.15, .85], [.85, .85]];
        return { action: button.dataset.action, box, hit: points.every(([x, y]) =>
          button.contains(document.elementFromPoint(box.x + box.width * x, box.y + box.height * y))) };
      }) };
  });
  expect(layout.nav.bottom).toBeLessThanOrEqual(layout.footer.top);
  expect(layout.workspace.bottom).toBeLessThanOrEqual(layout.nav.top);
  // Start is the original overlap: verify it before the other footer affordances.
  layout.controls.sort((a, b) => Number(b.action === 'start-menu') - Number(a.action === 'start-menu'));
  for (const { action, box, hit } of layout.controls) {
    expect(box.top, `${action} stays inside the footer`).toBeGreaterThanOrEqual(layout.footer.top);
    expect(box.bottom, `${action} stays on screen`).toBeLessThanOrEqual(layout.height);
    expect(box.left, `${action} fits horizontally`).toBeGreaterThanOrEqual(0);
    expect(box.right, `${action} fits horizontally`).toBeLessThanOrEqual(layout.width);
    expect(hit, `${action} receives taps across its visible bounds`).toBe(true);
  }
}

for (const phase of ['setup', 'playing']) for (const width of [390, 320]) for (const lang of ['zh', 'en']) {
  test(`${phase} ${lang} ${width}px: footer and complete Start menu stay reachable at every text size`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    await seed(page, lang, phase);
    for (let size = 4; size >= 0; size--) {
      await test.step(`text size ${size}`, async () => {
        await assertFooter(page);
        await page.locator('.taskbar [data-action="start-menu"]').click();
        const menu = page.locator('.start-menu');
        const bounds = await menu.boundingBox();
        const footer = await page.locator('.taskbar').boundingBox();
        expect(bounds.y).toBeGreaterThanOrEqual(0);
        expect(bounds.y + bounds.height).toBeLessThanOrEqual(footer.y);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        const items = menu.locator('button');
        for (const item of await items.all()) {
          await item.scrollIntoViewIfNeeded();
          const { box, port } = await item.evaluate(button => ({
            box: button.getBoundingClientRect().toJSON(),
            port: button.closest('.start-items').getBoundingClientRect().toJSON(),
          }));
          expect(port.top).toBeGreaterThanOrEqual(bounds.y);
          expect(port.bottom).toBeLessThanOrEqual(bounds.y + bounds.height);
          // Scroll offsets round to whole CSS pixels; labels and controls still fit.
          expect(box.top).toBeGreaterThanOrEqual(port.top - 1);
          expect(box.bottom).toBeLessThanOrEqual(port.bottom + 1);
          expect(box.left).toBeGreaterThanOrEqual(port.left);
          expect(box.right).toBeLessThanOrEqual(port.right);
          await item.click({ trial: true });
        }
        const afterScroll = await menu.boundingBox();
        expect(afterScroll.y).toBeGreaterThanOrEqual(0);
        expect(afterScroll.y + afterScroll.height).toBeLessThanOrEqual(footer.y);
        if (size === 4) await page.screenshot({ path: testInfo.outputPath('start-menu-largest.png') });
        await menu.locator('[data-action="saves"]').click();
        await expect(page.locator('.dialog.saves')).toBeVisible();
        await page.locator('[data-action="saves-close"]').last().click();
        await page.locator('.taskbar [data-action="accessibility"]').click();
        await expect(page.locator('#comfort-title')).toBeVisible();
        await page.locator('[data-action="close-dialog"]').click();
        const sound = page.locator('.taskbar [data-action="sound"]');
        const before = await sound.getAttribute('title');
        await sound.click();
        await expect(sound).not.toHaveAttribute('title', before);
        if (size > 0) await page.locator('.taskbar [data-action="text-size"][data-id="down"]').click();
      });
    }
    await page.locator('.taskbar [data-action="text-size"][data-id="up"]').click();
    await assertFooter(page);
  });
}
