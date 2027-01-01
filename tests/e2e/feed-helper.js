// The header bell opens all notifications directly. Only the bottom Inbox
// opens the app fan. Inspect the trigger before tapping so the test waits
// for the fan button even if the menu animates in after the tap.
export async function openFeed(page,trigger=page.locator('.j-tools [data-action=journey-inbox],.j-bar [data-action=journey-feed]')) {
  const viaFan=await trigger.getAttribute('data-action')==='journey-inbox';
  await trigger.tap();
  if(viaFan) await page.locator('.j-app-fan [data-action=journey-feed]').tap();
}
