## أطلس الشركات الكويتية v2.0.0

**[افتح أطلس بالعربية](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=ar)** · **[Open in English](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en)**

قارن نتائج خمس شركات كويتية، وتتبّع إشغال أربعة أصول وتقدّم خمسة مشاريع للمباني. يمكنك فتح الإفصاحات الأصلية وتصدير المقارنة إلى CSV وطباعة موجز الإدارة أو حفظه بصيغة PDF. البيانات تاريخية جُمعت يدوياً حتى سبتمبر 2026.

- [النسخة المحمولة](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/Kuwait-Company-Atlas-2.html) ملف HTML واحد. نزّله وافتحه في متصفح حديث للعمل دون اتصال. يتطلب فتح التقارير الأصلية اتصالاً بالإنترنت.
- [حزمة الخادم](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/Kuwait-Company-Atlas-2-API.zip) اختيارية. فك الضغط وشغّل الأمر أدناه من مجلد الحزمة بعد تثبيت بيئة تشغيل ASP.NET Core 10.

## Kuwait Company Atlas v2.0.0

[Compare two banks](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en&p=m9#compare/nbk/kfh), follow a source to its report page or print an [executive brief](https://mubalshammari.github.io/kuwait-company-atlas/web/?lang=en#brief) for your watchlist. This edition covers five companies through September 2026. Figures come from a manually reviewed snapshot. Preferences stay in the browser.

- Open **Kuwait-Company-Atlas-2.html** in a modern browser for offline use. Original disclosures require internet access.
- For the optional read-only API, extract **Kuwait-Company-Atlas-2-API.zip** to a writable folder. With the ASP.NET Core 10 runtime installed, run the following command from that folder.

```sh
dotnet Atlas.Api.dll --urls http://127.0.0.1:5080
```

Open [Atlas locally](http://127.0.0.1:5080/) or [check the API](http://127.0.0.1:5080/api/v1/health). The server builds SQLite from the included snapshot on startup.

[SHA-256 checksums](https://github.com/Mubalshammari/kuwait-company-atlas/releases/download/v2.0.0/SHA256SUMS.txt) · [API documentation](https://github.com/Mubalshammari/kuwait-company-atlas/blob/v2.0.0/server/README.md)
