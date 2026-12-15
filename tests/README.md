# Browser checks

Run these from the repository root with Node.js 22 or later, npm and Python 3.

```sh
npm ci
npx playwright install chromium --only-shell
npm test
```

Playwright starts a temporary Python server at `http://127.0.0.1:4179/` and shuts it down when the run ends. The tests use the same relative paths as GitHub Pages, including `web/data/atlas.json`. They require no database, live market feed or credentials. They check linked source URLs without opening the publishers’ sites.

- `npm test -- entry.spec.cjs` checks public links, redirects of previously shared occupancy comparisons into Atlas 2, retry after a data error and the empty watchlist.
- `npm test -- atlas.spec.cjs` checks the JSON feed against the interface, financial periods, browser history, keyboard focus, Arabic and English, company search, comparison, watchlists, printing, project links, release URLs and CSV contents. It exercises sharing without accessing the system clipboard.
- `npm test -- editions.spec.cjs` builds the standalone HTML in `dist/` and opens it with networking disabled. It checks the saved appearance after reloading from disk and simulates an API outage and recovery with the dark theme enabled.
- `npm test -- theme.spec.cjs` checks the first loading frame, system changes, keyboard selection, cross-tab updates, blocked storage, contrast, light printing and touch controls in both orientations.
- `npm test -- layout.spec.cjs` checks both languages at eight viewport widths from 320 to 1366 pixels, including missing images, empty icons and page overflow.

To run against a separately served static copy, set `ATLAS_BASE_URL` to the **repository root URL**, including the final slash. Set `PYTHON` to override the Python executable, or `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to reuse a compatible Chromium executable. Failed runs save screenshots and Playwright traces under `test-results/`. To use the interactive runner, install full Chromium with `npx playwright install chromium` and run `npm run test:ui`.

The data expectations describe the historical sample checked into this release. Update the expected totals, boundaries and report counts when expanding coverage.
