# Kuwait Company Atlas 2.0 · أطلس الشركات الكويتية

Compare results from five Kuwaiti companies, trace an occupancy figure to its original report and print a bilingual briefing for a meeting.

**[افتح أطلس بالعربي](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)** · **[Open in English](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en)** · [API guide](server/README.md) · [Source data](web/data/atlas.json)

[![Arabic overview with the Kuwait skyline, net profit by quarter and a five-company watchlist](docs/screenshots/v2-overview.webp)](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)

## Try three questions

| Question | Where to look |
| --- | --- |
| Which companies contributed the most to the change in earnings? | Star companies in the [directory](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#companies), then open the [executive brief](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#brief). The chart ranks contributions by absolute change in KWD. |
| How did two banks perform over the same nine months? | [Compare NBK and KFH](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&p=m9#compare/nbk/kfh). Change the period, open either filing, or copy the comparison link. |
| When did occupancy at The Avenues Kuwait return to 98%? | [Compare two disclosures](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&start=2026-Q1&end=2026-Q2#assets/avenues-kw). The increase from 97% was one percentage point. See [page 8 of Q1](https://mabanee.com/storage/storagekuwait-archive/investor-presentation-q1-2026-final-906418727.pdf#page=8) and [page 6 of H1](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q2-2026---v3-1974881649.pdf#page=6). |

## بالعربي

يعرض أطلس نتائج بيت التمويل الكويتي وبنك الكويت الوطني وزين والمباني وطيران الجزيرة حتى سبتمبر 2026. تقتصر أرقام القطاعات على هذه العينة. اختر شركتين أو ثلاثاً، ثم غيّر الفترة لتقارن نتائجها بالفترة نفسها من السنة الماضية.

- **[موجز الإدارة](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#brief)** يتغيّر حسب الشركات التي تتابعها. يمكنك طباعته أو حفظه بصيغة PDF من المتصفح.
- **[الأصول والمشاريع](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#assets)** تعرض إشغال أربعة أصول وتقدّم خمسة مشاريع في محفظة المباني. يفتح رابط كل رقم صفحة المصدر.
- **[مكتبة التقارير](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#reports)** تجمع 27 إفصاحاً وعرضاً للمستثمرين. اختر الشركة والسنة أو ابحث باستخدام Ctrl+K.

### Comparison and executive brief

| [Company comparison](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#compare/nbk/kfh/zain) | [موجز الإدارة](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#brief) |
| --- | --- |
| ![Net profit for three companies in two comparable periods](docs/screenshots/v2-comparison.webp) | ![Executive brief in Arabic showing changes by company](docs/screenshots/v2-brief.webp) |

<details>
<summary>Sector breakdown and mobile layout</summary>

<img src="docs/screenshots/v2-sector.webp" alt="Sector shares of covered earnings" width="65%"> <img src="docs/screenshots/v2-mobile.webp" alt="Arabic home on a phone" width="27%">

</details>

## What the numbers mean

The [dated snapshot](web/data/atlas.json) contains the original disclosure URL for each observation. Coverage ends in September 2026. Values are manually curated. The site does not collect live market prices.

- **Results.** Profit attributable to parent company shareholders is expressed in KWD millions. Cards show cumulative figures. A sector total covers only the selected companies in this dataset. It is an arithmetic sum, with no elimination of cross-holdings.
- **Quarterly trends.** Standalone amounts are derived by subtracting the preceding cumulative figure. Q4 2025 uses the annual figure less the nine-month comparative. Zain's comparative figures reflect IAS 29 restatements, so differences may diverge from the original quarterly announcements. Jazeera's Q1 amounts use half-year totals less Q2 to retain the precision omitted in its release.
- **Properties.** Missing aggregate occupancy stays blank. The Bahrain mall expanded during the period. Hotel reporting windows vary. The project completion and opening dates are those reported in the Q3 presentation.
- **Workspace.** The language and watchlist are local to the browser. Opening a comparison link does not transfer a watchlist. External reports require an internet connection.

## Run the project

The [web app](web/) uses HTML, CSS and JavaScript. GitHub Pages serves the checked-in JSON. The optional ASP.NET Core 10 host imports the same data into SQLite and serves the interface and a read-only API. If the API is unavailable, the app explains when it is using the bundled snapshot.

| Edition | Command from the repository root |
| --- | --- |
| Static site | `python -m http.server 8080 --bind 127.0.0.1` then open [localhost](http://127.0.0.1:8080/) |
| Web app with API | `dotnet run --project server/Atlas.Api -- --urls http://127.0.0.1:5080` then open [the app](http://127.0.0.1:5080/) or [the comparison endpoint](http://127.0.0.1:5080/api/v1/compare?ids=nbk,kfh&period=m9) |
| Portable HTML | `node scripts/offline.mjs` with Node 22 or later creates `dist/Kuwait-Company-Atlas-2.html` with embedded data, fonts and images. |

Run `dotnet test server/Atlas.slnx -c Release` for the API. For [browser tests](tests/README.md), run `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. Checks cover deep links, missing values, local preferences, Arabic and English layouts, printing, keyboard controls and CSV output.

## Original dashboard and credits

[The Avenues dashboard](https://mubalshammari.github.io/kuwait-company-atlas/classic.html?lang=ar) remains available. Shared 1.x comparison links still open it. The [Windows and macOS 1.1 downloads](CLASSIC.md) package that original dashboard. Use the web or portable edition for 2.0.

Built by [Mubarak Alshammari](https://github.com/Mubalshammari) as an independent project. [Photo credit](web/assets/PHOTO-CREDIT.md) · [Company marks](web/assets/brands/sources.txt) · [Illustrations](docs/illustrations.md) · [Lucide icons](web/assets/Lucide-LICENSE.txt) · [Font licenses](web/assets/fonts)
