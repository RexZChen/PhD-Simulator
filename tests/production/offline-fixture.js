import { test as base, expect } from '@playwright/test';
import { preview } from 'vite';

export { expect };
export const test = base.extend({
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
