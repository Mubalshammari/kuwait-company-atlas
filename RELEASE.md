## أطلس الشركات الكويتية v2.1.0

**[افتح أطلس بالعربية](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)** · **[Open in English](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en)**

يضيف هذا الإصدار خيار المظهر إلى الموقع والملف المحمول وواجهة الخادم. افتح قائمة **المظهر** بجوار زر اللغة واختر **فاتح** أو **داكن** أو **حسب الجهاز**. يتبع أطلس إعداد جهازك تلقائيًا ما لم تختر مظهرًا ثابتًا.

يحفظ المتصفح اختيارك محليًا عند إتاحة التخزين ويطبّقه قبل ظهور اللوحة. يحتفظ مستلم رابط المقارنة بمظهره الخاص. تُطبع التقارير وتُحفظ ملفات PDF بخلفية فاتحة. بقيت بيانات الشركات الخمس حتى سبتمبر 2026 ومصادرها كما هي.

- [النسخة المحمولة](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2.html) ملف HTML واحد. نزّله وافتحه في متصفح حديث للعمل دون اتصال. يتطلب فتح التقارير الأصلية اتصالًا بالإنترنت.
- [حزمة الخادم](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2-API.zip) اختيارية. فك الضغط في مجلد قابل للكتابة وشغّل الأمر أدناه من المجلد بعد تثبيت بيئة تشغيل ASP.NET Core 10.

## Kuwait Company Atlas v2.1.0

Choose **Light**, **Dark** or **System** from **Theme** beside the language button on the website, in the offline file or on the server-hosted dashboard. System follows your device settings automatically and is the default.

When storage is available, the browser remembers your choice and applies it before the dashboard appears. [Shared comparisons](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&p=m9#compare/nbk/kfh) use the recipient’s theme. Printed reports and PDFs keep a light background. The figures and sources for all five companies through September 2026 are unchanged.

- Open [Kuwait-Company-Atlas-2.html](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2.html) in a modern browser for offline use. Original disclosures require internet access.
- For the optional read-only API, extract [Kuwait-Company-Atlas-2-API.zip](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/Kuwait-Company-Atlas-2-API.zip) to a writable folder. With the ASP.NET Core 10 runtime installed, run the following command from that folder.

```sh
dotnet Atlas.Api.dll --urls http://127.0.0.1:5080
```

Open [Atlas locally](http://127.0.0.1:5080/) or [check the API](http://127.0.0.1:5080/api/v1/health). The server builds SQLite from the included snapshot on startup.

[SHA-256 checksums](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.1.0/SHA256SUMS.txt) · [API documentation](https://github.com/Mubalshammari/kuwait-company-atlas/blob/v2.1.0/server/README.md)
