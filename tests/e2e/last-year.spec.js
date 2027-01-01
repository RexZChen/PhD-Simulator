import { test,expect } from '@playwright/test';

test.use({viewport:{width:320,height:640},hasTouch:true,isMobile:true});
for(const lang of ['zh','en']) {
  test('the advisor comes looking at the end of year seven · '+lang,async({page})=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('/?demo=overtime&lang='+lang);
    const scene=page.locator('[data-scene="lastYear"]');
    const choices=page.locator('[data-action="journey-choose"]');
    await expect(scene).toHaveAttribute('data-key','push',{timeout:15000});
    await expect(scene).toContainText(lang==='zh'?'七年了':'Seven years');
    await expect(page.locator('.j-goal')).toContainText('3/4');
    const fits=()=>page.locator('.reader').evaluate(e=>e.scrollWidth<=e.clientWidth+1);
    expect(await fits()).toBe(true);
    const path=page.locator('.v-degree');
    await expect(path).toHaveAttribute('data-years','7');
    await expect(path.locator('.d-readout b')).toContainText(lang==='zh'?'延2年':'+2');
    const before=(await path.locator('.d-rail').boundingBox()).width;
    await choices.first().tap();
    await page.locator('[data-action=journey-skip]').tap();
    await expect(scene).toHaveAttribute('data-key','appendix');
    await expect(scene).toContainText(lang==='zh'?'附录':'appendix');
    await expect(page.locator('.j-goal')).toContainText(lang==='zh'?'补完附录':'Finish the appendix');
    await expect(page.locator('body')).toContainText(lang==='zh'?'博八':'Year 8');
    await expect(path).toHaveAttribute('data-year','8');
    await expect(path).toHaveAttribute('data-years','8');
    await expect(path.locator('.d-readout b')).toContainText(lang==='zh'?'延3年':'+3');
    await expect.poll(async()=>(await path.locator('.d-rail').boundingBox()).width).toBeGreaterThan(before);
    await path.tap();
    await expect(page.locator('.d-sheet .d-card')).toContainText(lang==='zh'?'博八':'Year 8');
    await expect(page.locator('.d-sheet li[data-kind=prelim]').first()).toBeVisible();
    await page.locator('[data-action=journey-close]').tap();
    expect(await fits()).toBe(true);
    await choices.first().tap();
    const goal=page.locator('.j-goal');
    await expect(goal).toContainText('4/4');
    await expect(goal.locator('.j-track .chapter')).toHaveCount(1);
    await goal.tap();
    await expect(page.locator('.j-objectives')).toContainText(lang==='zh'?'章':'chapter');
    await expect(page.locator('.j-minutes').filter({hasText:lang==='zh'?'毕业安排':'Graduation plan'})).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}
