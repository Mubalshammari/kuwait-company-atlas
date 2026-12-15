# Kuwait Company Atlas v2.0.0 · أطلس الشركات الكويتية

**[افتح أطلس بالعربية](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)** · **[Open in English](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en)** · **[تنزيل النسخة المحمولة · Download offline HTML](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/Kuwait-Company-Atlas-2.html)**

قارن صافي أرباح خمس شركات كويتية، وراجع الأرقام في إفصاحاتها، وأعدّ موجزاً للإدارة بالعربية أو الإنجليزية. تغطّي البيانات التاريخية الفترات حتى سبتمبر 2026.

Compare net profit across five Kuwaiti companies, trace figures to the filings and print an executive brief in Arabic or English. The historical data covers periods through September 2026.

[Release v2.0.0](https://github.com/Mubalshammari/kuwait-company-atlas/releases/tag/v2.0.0) · [SHA256SUMS.txt](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/SHA256SUMS.txt) · [Source data](web/data/atlas.json) · [ASP.NET Core 10 and SQLite API](server/README.md)

[![Arabic overview with the Kuwait skyline, net profit by quarter and a five-company watchlist](docs/screenshots/v2-overview.webp)](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)

## جولة في أطلس

- [قارن بنك الكويت الوطني وبيت التمويل الكويتي](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar&p=m9#compare/nbk/kfh) خلال الأشهر التسعة الأولى من 2026 والفترة المماثلة من 2025. أضف شركة ثالثة أو صدّر المقارنة بصيغة CSV.
- [افتح موجز الإدارة](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#brief) لترى مساهمة كل شركة في تغيّر الأرباح. تبدأ قائمة المتابعة بالشركات الخمس، ويمكنك تعديلها بالنجمة في [دليل الشركات](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#companies).
- [تتبّع إشغال الأفنيوز الكويت](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar&start=2026-Q1&end=2026-Q2#assets/avenues-kw) بين إفصاحي مارس ويونيو 2026. يعرض أطلس إشغال أربعة أصول وتقدّم خمسة مشاريع للمباني.

تشمل العيّنة البنكين وزين والمباني وطيران الجزيرة. تقتصر أرقام القطاعات على هذه الشركات. تضمّ [مكتبة التقارير](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#reports) 27 إحالة إلى 26 ملفاً، إذ يضمّ عرض المباني للربع الأول من 2026 النتائج المالية وبيانات الإشغال معاً.

## Try three questions

| Question | Where to look |
| --- | --- |
| How did two banks perform over the same nine months? | [Compare NBK and KFH](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&p=m9#compare/nbk/kfh). Add a third company, open either filing or export the comparison as CSV. |
| Which companies contributed most to the change in earnings? | The [executive brief](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#brief) ranks companies by absolute change in KWD. All five are on the initial watchlist. Use the stars in the [directory](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#companies) to adjust it, then print the brief or save a PDF. |
| When did occupancy at The Avenues Kuwait return to 98%? | [Compare two disclosures](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&start=2026-Q1&end=2026-Q2#assets/avenues-kw). The increase from 97% was one percentage point. See [page 8 of Q1](https://mabanee.com/storage/storagekuwait-archive/investor-presentation-q1-2026-final-906418727.pdf#page=8) and [page 6 of H1](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q2-2026---v3-1974881649.pdf#page=6). |

### Comparison and executive brief

| [Company comparison](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#compare/nbk/kfh/zain) | [موجز الإدارة](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar#brief) |
| --- | --- |
| ![Net profit for three companies in two comparable periods](docs/screenshots/v2-comparison.webp) | ![Executive brief in Arabic showing changes by company](docs/screenshots/v2-brief.webp) |

<details>
<summary>Sector breakdown and mobile layout</summary>

<img src="docs/screenshots/v2-sector.webp" alt="Sector shares of covered earnings" width="65%"> <img src="docs/screenshots/v2-mobile.webp" alt="Arabic home on a phone" width="27%">

</details>

## What the numbers mean

The [report library](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#reports) contains 27 references to 26 documents. Mabanee’s Q1 2026 presentation supplies both financial results and occupancy figures. The [dataset](web/data/atlas.json) records each source URL.

- **Results.** Cards show cumulative profit attributable to parent company shareholders in KWD millions. Sector totals sum the covered companies only, without eliminating cross-holdings.
- **Quarterly trends.** Charts subtract the preceding cumulative figure to calculate each quarter. Q4 2025 uses the annual figure less the nine-month comparative. Zain’s comparatives reflect IAS 29 restatements, so derived amounts can differ from earlier announcements.
- **Occupancy.** A dash marks a missing aggregate and the CSV leaves it blank. The Bahrain mall expanded during the period. Mabanee reported hotel occupancy for Q2 alone in its [June 2025 presentation](https://mabanee.com/storage/storagequarterly-reports/h1-2025_investor-presentation-final-1445202259.pdf#page=7) and for nine months in its [September presentation](https://mabanee.com/storage/storageanalysts-investors-conference/q3-2025_investor-presentation-final_version-%281%29-2046935582.pdf#page=7).
- **Projects.** Progress and expected opening dates reflect [Mabanee’s Q3 2026 presentation](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q3-2026_compressed-%281%29-2041646128.pdf#page=10), regardless of the earnings period selected.
- **Workspace.** The language and watchlist are local to the browser. Opening a comparison link does not transfer a watchlist. External reports require an internet connection.

## Deployment scope · نطاق الاستخدام

يقرأ الموقع العام بيانات جُمعت يدوياً من الإفصاحات. افتح الملف المحمول في المتصفح دون اتصال، واتصل بالإنترنت لعرض التقارير الأصلية. يتيح الخادم الاختياري قراءة البيانات نفسها عبر واجهة برمجية. قبل الاعتماد المؤسسي، تحتاج الجهة إلى تحديد مسؤولية التحديث والمراجعة، وضبط الوصول، واختبار التشغيل والاستعادة في بيئتها.

Atlas supports historical analysis and demonstrations. The figures are manually curated, with no live market feed. Open the downloaded HTML file in a browser to work offline. An internal deployment would need owners for data updates and review, access controls appropriate to the organization, and monitoring and recovery tests in its environment.

## Run the project

GitHub Pages serves the [HTML, CSS and JavaScript app](web/) with the checked-in JSON. The optional [ASP.NET Core 10 host](server/README.md) validates the snapshot, imports it into SQLite in one transaction and serves the same interface with a read-only API. If the API request fails, the interface displays a notice and uses the bundled JSON.

### Run the packaged API

Download the [v2.0.0 API package](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/Kuwait-Company-Atlas-2-API.zip) and extract the entire ZIP. With the ASP.NET Core 10 runtime installed, run this command from the folder containing `Atlas.Api.dll`.

```sh
dotnet Atlas.Api.dll --urls http://127.0.0.1:5080
```

Open the [dashboard](http://127.0.0.1:5080/) or [check the API](http://127.0.0.1:5080/api/v1/health). The server needs write access to its `App_Data` folder for SQLite.

### Run from source

| Edition | Command from the repository root |
| --- | --- |
| Static site | `python -m http.server 8080 --bind 127.0.0.1` then open [localhost](http://127.0.0.1:8080/) |
| Web app with API | `dotnet run --project server/Atlas.Api -- --urls http://127.0.0.1:5080` then open [the app](http://127.0.0.1:5080/) or [the comparison endpoint](http://127.0.0.1:5080/api/v1/compare?ids=nbk,kfh&period=m9) |
| Portable HTML | `node scripts/offline.mjs` with Node 22 or later creates `dist/Kuwait-Company-Atlas-2.html` with embedded data, fonts and images. |

Run `dotnet test server/Atlas.slnx -c Release` for the API. For [browser tests](tests/README.md), run `npm ci`, `npx playwright install chromium --only-shell`, then `npm test`. [Automated checks](https://github.com/Mubalshammari/kuwait-company-atlas/actions/workflows/atlas-checks.yml) cover deep links, missing values, local preferences, Arabic and English layouts, printing, keyboard controls and CSV output.

## Credits

Built by [Mubarak Alshammari](https://github.com/Mubalshammari) as an independent project. [Photo credit](web/assets/PHOTO-CREDIT.md) · [Company marks](web/assets/brands/sources.txt) · [Illustrations](docs/illustrations.md) · [Lucide icons](web/assets/Lucide-LICENSE.txt) · [Font licenses](web/assets/fonts)
