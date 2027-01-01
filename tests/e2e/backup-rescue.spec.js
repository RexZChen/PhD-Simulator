import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';

const KEY = 'phdsim.academic-os.v2';
const copy = {
  en: { backup: 'Download backup', rescue: 'Download current-run rescue', restore: 'Restore current run and reload', title: 'Restore this current run?', excluded: 'Saved slots, collection, settings and preserved originals are not included.', unreadable: 'Saved slots could not be read.' },
  zh: { backup: '下载备份', rescue: '下载当前进度救援文件', restore: '恢复当前进度并重新加载', title: '用这份文件替换当前进度？', excluded: '不包含存档槽、收藏、设置或保留的原始存档。', unreadable: '无法读取存档槽。' },
};

async function seed(page, lang, seed, name) {
  await page.goto('/?classic=1');
  await page.evaluate(async ({ lang, seed, name }) => {
    const { createRun } = await import('/src/engine/state.js');
    const { prepareRun } = await import('/src/engine/game.js');
    const { saveRun, writeSlot, emptyMeta } = await import('/src/engine/save.js');
    const meta = emptyMeta();
    Object.assign(meta.settings, { lang, tips: false, textSize: lang === 'zh' ? 4 : 1 });
    meta.achievements = ['doctor'];
    saveRun(localStorage, prepareRun(createRun(seed, { name })), meta);
    writeSlot(localStorage, 1, prepareRun(createRun(seed + 1, { name: 'Keep this slot' })));
  }, { lang, seed, name });
  await page.reload();
  await page.locator('.boot').click();
  await page.locator('[data-action="wiz-next"]').click();
}
async function saves(page) {
  await page.locator('[data-action="start-menu"]').click();
  await page.locator('[data-action="saves"]').click();
}

for (const lang of ['en', 'zh']) test(`${lang}: unreadable browser storage can rescue actual unsaved play without replacing unknown slots`, async ({ page, browser, baseURL }) => {
  if (lang === 'zh') await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, lang, 982, 'Current run in memory');
  const original = await page.evaluate(key => localStorage.getItem(key), KEY);
  await page.evaluate(() => {
    const originalStorage = localStorage;
    window.rescueTestStorage = { writes: 0, raw: key => originalStorage.getItem(key) };
    Object.defineProperty(window, 'localStorage', { configurable: true, value: {
      getItem() { throw new DOMException('Storage denied', 'SecurityError'); },
      setItem() { window.rescueTestStorage.writes++; throw new DOMException('Storage denied', 'SecurityError'); },
      removeItem() { window.rescueTestStorage.writes++; throw new DOMException('Storage denied', 'SecurityError'); },
    } });
  });
  await page.locator('[data-action="prep"][data-id="sop_draft"][data-guide="1"]').click();
  await saves(page);
  await page.getByRole('button', { name: copy[lang].backup, exact: true }).click();
  const rescue = page.getByRole('button', { name: copy[lang].rescue, exact: true });
  await expect(rescue).toBeVisible({ timeout: 1500 });
  await expect(page.locator('.dialog.saves')).toContainText(copy[lang].unreadable);
  await expect(page.locator('.run-rescue')).toContainText(copy[lang].excluded);
  await rescue.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await rescue.scrollIntoViewIfNeeded();
  await expect(rescue).toBeFocused();
  if (lang === 'zh') await page.screenshot({ path: '/tmp/phdsim-rescue-phone-zh.png' });
  const pending = page.waitForEvent('download');
  await rescue.press('Enter');
  const download = await pending;
  expect(download.suggestedFilename()).toContain('current-run-rescue');
  const text = await readFile(await download.path(), 'utf8');
  const file = JSON.parse(text);
  if (lang === 'zh') await writeFile('/tmp/phdsim-rescue-source-unsaved.json', JSON.stringify({ ...JSON.parse(original), run: file.data.run }, null, 2));
  expect(file.data.run.prep.sopSteps).toContain('draft');
  expect(Object.keys(file.data).sort()).toEqual(['run', 'version']);
  expect(await page.evaluate(key => window.rescueTestStorage.raw(key), KEY)).toBe(original);
  expect(await page.evaluate(() => window.rescueTestStorage.writes)).toBe(0);

  const context = await browser.newContext({ baseURL, locale: lang === 'zh' ? 'zh-CN' : 'en-US' });
  const destination = await context.newPage();
  try {
    await seed(destination, lang, 987, 'Existing destination');
    const before = await destination.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
    await saves(destination);
    await destination.locator('#backup-file').setInputFiles({ name: download.suggestedFilename(), mimeType: 'application/json', buffer: Buffer.from(text) });
    await expect(destination.getByRole('heading', { name: copy[lang].title, exact: true })).toBeVisible();
    await expect(destination.locator('.backup-preview')).toContainText('Current run in memory');
    expect(await destination.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY)).toEqual(before);
    await destination.getByRole('button', { name: copy[lang].restore, exact: true }).click();
    await destination.locator('.boot').click();
    const restored = await destination.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
    expect(restored.run.prep.sopSteps).toContain('draft');
    expect(restored.run.seed).toBe(982);
    expect(restored.slots).toEqual(before.slots);
    expect(restored.meta).toEqual(before.meta);
    await destination.locator('[data-action="wiz-next"]').click();
    await expect(destination.locator('.prep-nav')).toBeVisible();
  } finally { await context.close(); }
});
