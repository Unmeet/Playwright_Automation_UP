# ShopLab server kit (vendored)

This folder holds a copy of `server.js` and `public/index.html` from
<https://github.com/unmeet/shoplab> (main branch, MIT licence). It has no npm dependencies and needs Node.js 18 or newer.

The site on GitHub Pages (`https://unmeet.github.io/shoplab/`) answers `/api/*` calls with a service worker inside the browser. Playwright's `request` context runs outside the browser, so it cannot reach that API. This kit serves the same store and a real HTTP API.

```bash
npm run shoplab:server        # or: node shoplab-server/server.js
# Store:  http://localhost:3000
# API:    http://localhost:3000/api
```

Playwright starts this server through `webServer` in `playwright.config.js`. If a server is already running on port 3000, Playwright reuses it, except on CI.

To update the kit, download `server.js` and `public/index.html` again from the repo, then run `npm run test:api`.
