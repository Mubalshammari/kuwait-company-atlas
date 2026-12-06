# Kuwait Company Atlas | شركات الكويت بالأرقام

An independent, bilingual dashboard for **The Avenues Kuwait**, a shopping centre operated by Mabanee. Explore seven reporting dates from March 2025 through September 2026, compare two periods and open the exact page of the investor presentation behind a figure.

**[افتح الداشبورد بالعربي](https://mubalshammari.github.io/kuwait-company-atlas/?lang=ar) · [Open the dashboard in English](https://mubalshammari.github.io/kuwait-company-atlas/?lang=en)**

[![Arabic desktop dashboard showing occupancy, a photograph of The Avenues Kuwait, the trend chart and the reporting-period controls](docs/screenshots/desktop.webp)](https://mubalshammari.github.io/kuwait-company-atlas/?lang=ar)

## A question to try

**When did occupancy return to 98%?** Select the first and second quarters of 2026 in the comparison. The first report lists 97% and the next lists 98%, a rise of **one percentage point**. Select the third quarter to see that it held at 98%. The original reports show the figures for this individual property. [Q1 presentation, p. 8](https://mabanee.com/storage/storagekuwait-archive/investor-presentation-q1-2026-final-906418727.pdf#page=8) · [H1 presentation, p. 6](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q2-2026---v3-1974881649.pdf#page=6) · [Q3 presentation, p. 6](https://www.mabanee.com/storage/storageanalysts-investors-conference/mabanee-investor-presentation-q3-2026_compressed-%281%29-2041646128.pdf#page=6)

| View | What you can do |
| --- | --- |
| Overview | Select a reporting period to read the occupancy rate, gross leasable area and reported unit count. Open the property details from the photo. |
| Occupancy trend | Select a point to inspect the reporting period and follow its link to Mabanee’s presentation. |
| Period comparison | Pick two dates to see the reported values side by side and the difference between them. |
| Meeting view | Present the selected period, key figures and occupancy history on a single screen. |

### Meeting view

![The dashboard in meeting view, with the selected reporting period, three operating metrics and the occupancy chart](docs/screenshots/meeting.webp)

<details>
<summary><strong>Mobile view</strong></summary>

The figures, chart and comparison controls reflow for smaller screens. Arabic and English are available throughout the dashboard.

<img src="docs/screenshots/mobile.webp" width="320" alt="Mobile dashboard showing the property, selected period and occupancy reading">

</details>

## بالعربي

تعرض اللوحة أداء **الأفنيوز الكويت** من إفصاحات شركة المباني. اختر فترة لعرض نسبة الإشغال والمساحة التأجيرية وعدد الوحدات المعلن، أو قارن فترتين وافتح صفحة المصدر للتأكد من الرقم. تقدر تستخدم **وضع الاجتماع** لعرض النتائج مباشرة على شاشة كبيرة.

للتجربة، قارن الربع الأول والثاني من ٢٠٢٦، ثم اختَر الربع الثالث. يوضح الرسم متى ارتفع الإشغال ومتى استقر.

## Reading the data

- **Scope.** The three measures describe The Avenues Kuwait. The data is a manually curated snapshot of seven public disclosures.
- **Reporting dates.** June values come from the half-year disclosures. December 2025 is the year-end reading. Each point represents the value presented for that reporting date.
- **Units.** Occupancy is a percentage. Gross leasable area is in square metres. A count such as **1,100+** is a published lower bound, so two identical labels cannot establish the exact change in units.
- **Sources.** Each period in [data.js](data.js) includes a direct PDF link and its page number. Further reports are available from [Mabanee Investor Relations](https://www.mabanee.com/en/investor-relations).

## Run locally

Run the following command from the repository directory.

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. The interface uses HTML, CSS and vanilla JavaScript. The data, fonts and photograph are served with the site. GitHub Pages publishes the static files from the root of the main branch.

Built by [Mubarak Alshammari](https://github.com/Mubalshammari) as an independent portfolio project. Interior photograph by Thunayan Almazyad, available under CC BY-SA 4.0. [Photo details](assets/PHOTO-CREDIT.md) · [Font license](assets/fonts/OFL.txt)
