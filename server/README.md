# Kuwait Company Atlas v2.1.0 API

This optional .NET 10 service hosts the bilingual Atlas interface and its read-only HTTP API on one origin. The static edition and the server share [the same editorial snapshot](../web/data/atlas.json). The server imports that file into SQLite. It makes no requests to market feeds or paid services.

The dashboard now offers Light, Dark and System in the **Theme** menu beside the language button. The browser applies the preference before the first render and stores it locally when available. SQLite contains only the editorial data. Theme changes leave the `/api/v1` contract and the light print layout unchanged.

## Run locally

For a prebuilt server, download the [v2.1.0 API ZIP](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2-API.zip) and verify its [SHA-256 checksum](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/SHA256SUMS.txt). Extract it to a writable directory. Install the ASP.NET Core 10 runtime and run `dotnet Atlas.Api.dll --urls http://127.0.0.1:5080` from that directory.

To build from source, install the .NET 10 SDK and run these commands from the repository root.

```sh
dotnet test server/Atlas.slnx -c Release
dotnet run --project server/Atlas.Api -- --urls http://127.0.0.1:5080
```

Open [Atlas](http://127.0.0.1:5080/) or [check the API](http://127.0.0.1:5080/api/v1/health). The first build restores packages from NuGet. The integration suite starts Kestrel on a temporary loopback port and uses a separate SQLite file for each test.

## HTTP contract

The following routes accept GET requests under `/api/v1`. Queries can use either Arabic or English. All returned arrays retain editorial order unless you specify a comparison order.

| Request | Response |
| --- | --- |
| `/health` | A database check with `status` and a company count |
| `/atlas` | All four collections, including period dates, observations and links to disclosures |
| `/companies` | The full list of companies with profits, comparatives and sources |
| `/companies?sector=Banking&search=bank` | Exact sector and literal substring search across ID, ticker and both names. Both filters are optional |
| `/companies/NBK` | A company by ID or ticker, case-insensitive for ASCII |
| `/compare?ids=nbk,kfh&period=m9` | A comparison in the requested order, with period, unit and company rows |

Comparison takes 2 to 10 distinct IDs or tickers. The periods are `q1` (three months), `h1` (six months) and `m9` (nine months, the default). Figures in the 2026 edition show cumulative profit attributable to parent shareholders in millions of Kuwaiti dinars. The prior year uses the corresponding 2025 comparative in the same filing, including any restatements.

Each row carries `id`, `ticker`, `ar`, `en`, `current`, `previous`, `change`, `yoyPercent` and `url`. The service uses decimal arithmetic for `current − previous`. It divides this difference by the prior result and rounds the percentage to two decimal places. A nonpositive baseline produces a null percentage. The source link points to the disclosure page.

Unknown companies return HTTP 404. Invalid comparison periods, repeated companies and invalid list lengths return HTTP 400. These errors use Problem Details JSON. A directory search with no matches returns an empty list.

## Import and deployment

Builds copy the contents of [web](../web/) into the server's `wwwroot`. When the server returns `/` or `/index.html`, it switches the page's data marker from `static` to `api` in memory. The source file stays usable on static hosting. Requests to `/web/` and `/web/index.html` redirect to the hosted root.

At startup, the server checks the snapshot's structure, financial inputs, disclosure links, dates, percentage ranges and chart series lengths. The default comparison needs the IDs `nbk` and `kfh`. The portfolio and report views need `mabanee` and consecutive quarter ends from March 2025 through at least September 2026. Occupancy may be absent for some periods. Each asset needs two published observations for comparison.

A single SQLite transaction replaces all rows. An invalid edition prevents startup and leaves an existing database untouched. The database stores one JSON document per item with generated lookup columns. This preserves decimal literals, absent observations and the original source URLs across both editions. HTTP queries use read-only connections.

After updating the canonical JSON or web files, rebuild and restart the app. A publish build includes the UI, data and SQLite dependencies.

```sh
dotnet publish server/Atlas.Api -c Release -o server/Atlas.Api/bin/published
dotnet server/Atlas.Api/bin/published/Atlas.Api.dll --urls http://127.0.0.1:5080
```

The published directory can be moved as a unit to a host with the ASP.NET Core 10 runtime. All relative paths resolve from the directory containing `Atlas.Api.dll`. The process needs write access to `App_Data/atlas.db` there, or configure an absolute path with the `Atlas__Database` environment variable. Keep the database outside `wwwroot`. Use one database file per instance so deploying one revision leaves other instances unchanged. The database is rebuilt from the snapshot on restart and does not contain user state.

GitHub Pages serves the static edition. Running this service on the web requires a host capable of running ASP.NET Core.
