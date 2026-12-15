**English** · [العربية](README.ar.md)

# Kuwait Company Atlas

Compare the earnings of five Kuwaiti companies, check each figure against the original disclosure and print an executive brief in Arabic or English. Atlas covers published results through September 2026.

**[Open Atlas in English](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en)** · [Open in Arabic](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar) · [Download the offline HTML](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2.html)

[Release v2.1.0](https://github.com/Mubalshammari/kuwait-company-atlas/releases/tag/v2.1.0) · [SHA-256 checksums](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/SHA256SUMS.txt) · [Source data](web/data/atlas.json) · [API documentation](server/README.md)

<a name="film"></a>

## [Watch “Five minutes before the meeting” · 39 seconds](https://mubalshammari.github.io/kuwait-company-atlas/docs/films/watch.html?project=atlas&lang=en)

Both banks reported higher profits. Which one contributed more to the increase? Follow an analyst from a two-bank watchlist to the exact page in a financial statement, then see the brief that goes to management.

[Download the English film (MP4)](https://github.com/Mubalshammari/kuwait-company-atlas/raw/refs/heads/main/docs/films/EN.mp4)

## Explore the dashboard

| [Light](docs/screenshots/v2-overview.webp) | [Dark](docs/screenshots/v2-overview-dark.webp) |
| --- | --- |
| ![Atlas in Arabic with quarterly net profit and a five-company watchlist](docs/screenshots/v2-overview.webp) | ![The same overview in dark mode](docs/screenshots/v2-overview-dark.webp) |

Choose **Light**, **Dark** or **System** under **Theme** next to the language button. **System** follows your device by default. The website, offline file and server dashboard all support these settings. Printed reports and PDFs always use a light background.

### Compare the same nine months in two years

[Compare National Bank of Kuwait and Kuwait Finance House](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&p=m9#compare/nbk/kfh) for the first nine months of 2026 against the same period in 2025. Open the source for either bank, add a third company or export the table as CSV.

### Prepare a brief for management

Your watchlist initially includes all five companies. Changing the comparison leaves that list intact. To reproduce the film, use the stars in the [company directory](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#companies) to keep only the two banks.

The [executive brief](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#brief) ranks contributions by the size of each change in net profit, regardless of sign. It shows each bank’s contribution in millions of Kuwaiti dinars. To get the **68.2%** shown in the film, divide the increase at Kuwait Finance House by the combined increase at both banks. Print the brief or save it as a PDF.

| [Compare three companies](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#compare/nbk/kfh/zain) | [Executive brief](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#brief) |
| --- | --- |
| ![Net profit for three companies across two comparable periods](docs/screenshots/v2-comparison.webp) | ![Executive brief in Arabic showing the contribution of each company](docs/screenshots/v2-brief.webp) |

### Check occupancy against the disclosures

[The Avenues Kuwait](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&start=2026-Q1&end=2026-Q2#assets/avenues-kw) saw occupancy rise from 97% in March 2026 to 98% in June. Check the one percentage point increase on [page 8 of the first-quarter presentation](https://mabanee.com/storage/storagekuwait-archive/investor-presentation-q1-2026-final-906418727.pdf#page=8) and [page 6 of the first-half presentation](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q2-2026---v3-1974881649.pdf#page=6). Atlas tracks occupancy for four operating assets and progress on five Mabanee projects.

<details>
<summary>Sector breakdown and mobile view</summary>

<img src="docs/screenshots/v2-sector.webp" alt="Sector shares of earnings for the five companies" width="65%"> <img src="docs/screenshots/v2-mobile.webp" alt="Arabic overview on a phone" width="27%">

</details>

## Coverage and interpretation

The sample comprises National Bank of Kuwait, Kuwait Finance House, Zain, Mabanee and Jazeera Airways. The figures are compiled manually from historical disclosures. There is no live market feed.

The [report library](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#reports) contains 27 references to 26 documents. Mabanee’s first-quarter 2026 presentation covers both financial results and occupancy. The [dataset](web/data/atlas.json) includes the source URLs.

- **Earnings** are cumulative profits attributable to shareholders of the parent company, in millions of Kuwaiti dinars. Sector totals include only the companies in this sample and make no adjustment for cross-holdings.
- **Quarterly charts** show the difference between successive cumulative results. For Q4 2025, Atlas subtracts the nine-month comparative from the annual result. Zain’s comparative figures include IAS 29 restatements, so derived quarters may differ from earlier announcements.
- **Occupancy** appears as a dash when an aggregate is unavailable. The corresponding CSV cell is blank. The Bahrain mall expanded during the period. For hotels, Mabanee’s [June 2025 presentation](https://mabanee.com/storage/storagequarterly-reports/h1-2025_investor-presentation-final-1445202259.pdf#page=7) covers Q2 alone, while the [September presentation](https://mabanee.com/storage/storageanalysts-investors-conference/q3-2025_investor-presentation-final_version-%281%29-2046935582.pdf#page=7) covers nine months.
- **Project progress and expected opening dates** come from [Mabanee’s Q3 2026 presentation](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q3-2026_compressed-%281%29-2041646128.pdf#page=10), whichever earnings period you select.

### Sharing and local preferences

When storage is available, the browser remembers your theme, language and watchlist locally. The website, local server and offline file can each have different preferences. Shared comparison links carry the language and selected periods. Your theme and watchlist stay on your device. The downloaded HTML works offline, although opening the publishers’ reports requires internet access.

## Deployment and verification

GitHub Pages serves the [web app](web/) directly from the repository with its JSON data. The optional [ASP.NET Core 10 server](server/README.md) validates the same dataset, imports it into SQLite in a single transaction and serves the dashboard with a read-only API. If the API request fails, the dashboard shows a notice and uses its bundled JSON.

Atlas supports historical analysis and demonstrations. Before an internal rollout, assign responsibility for updating and reviewing data, define access controls, and test monitoring and recovery in the target environment.

### Run the packaged server

Download the [v2.1.0 API package](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2-API.zip), check the [SHA-256 checksum](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/SHA256SUMS.txt) and extract the entire ZIP into a writable directory. Install the ASP.NET Core 10 runtime. From the directory containing `Atlas.Api.dll`, run

```sh
dotnet Atlas.Api.dll --urls http://127.0.0.1:5080
```

Open the [dashboard](http://127.0.0.1:5080/) or [check the API](http://127.0.0.1:5080/api/v1/health). SQLite needs write access to the server’s `App_Data` directory.

### Run from source

Run these commands from the repository root.

| Edition | Command | Result |
| --- | --- | --- |
| Static site | `python -m http.server 8080 --bind 127.0.0.1` | [Open the site](http://127.0.0.1:8080/) |
| Server with the .NET 10 SDK | `dotnet run --project server/Atlas.Api -- --urls http://127.0.0.1:5080` | [Open the app](http://127.0.0.1:5080/) or [query the comparison API](http://127.0.0.1:5080/api/v1/compare?ids=nbk,kfh&period=m9) |
| Offline HTML with Node.js 22 or later | `node scripts/offline.mjs` | `dist/Kuwait-Company-Atlas-2.html` includes the data, fonts and images. |

### Run the checks

Test the API with `dotnet test server/Atlas.slnx -c Release`. The [browser tests](tests/README.md) use Node.js 22 or later, npm and Python 3.

```sh
npm ci
npx playwright install chromium --only-shell
npm test
```

The [automated checks](https://github.com/Mubalshammari/kuwait-company-atlas/actions/workflows/atlas-checks.yml) cover deep links, missing values, local preferences, Arabic and English layouts, printing, keyboard navigation and CSV output.

## Credits

An independent project by [Mubarak Alshammari](https://github.com/Mubalshammari).

[Photo credit](web/assets/PHOTO-CREDIT.md) · [Company marks](web/assets/brands/sources.txt) · [Illustrations](docs/illustrations.md) · [Lucide icons](web/assets/Lucide-LICENSE.txt) · [Font licenses](web/assets/fonts)
