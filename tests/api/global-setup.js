const { request } = require('@playwright/test');

/**
 * Runs once before all tests, after `webServer` has started.
 * Resets the ShopLab data to its seed so every run starts from the same state.
 * Never call /api/reset inside a test: the server is shared by all parallel workers.
 */
module.exports = async () => {
  const baseURL = process.env.SHOPLAB_URL || 'http://localhost:3000';
  const ctx = await request.newContext({ baseURL });
  const res = await ctx.post('/api/reset');
  if (!res.ok()) {
    throw new Error(`ShopLab reset failed: ${res.status()} ${await res.text()}`);
  }
  await ctx.dispose();
};
