import { defineConfig } from '@playwright/test';

const live = process.env.PHD_PAGES === '1';
const webkit = process.env.PHD_WEBKIT === '1' && !live;
const baseURL = live ? 'https://rexzchen.github.io/PhD-Simulator/' : 'http://127.0.0.1:4174/PhD-Simulator/';
export default defineConfig({
  testDir: './tests/production',
  timeout: live ? 120_000 : 60_000,
  workers: 1,
  use: {
    baseURL, locale:'en-US', viewport: { width:390, height:844 }, isMobile:true, hasTouch:true,
    ...(webkit ? {browserName:'webkit'} : {channel:'chrome'}),
    screenshot: 'only-on-failure',
  },
  webServer: live || webkit ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4174 --strictPort',
    url: baseURL,
  },
});
