(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const periods = window.MABANEE_DATA?.periods || [];
  const initialQuery = new URLSearchParams(location.search);
  const requested = initialQuery.get("lang");
  const desktop = initialQuery.get("desktop") === "1" || Boolean(window.webkit?.messageHandlers?.atlasCopy);
  const canonical = "https://mubalshammari.github.io/kuwait-company-atlas/";
  const years = [...new Set(periods.map((p) => p.endDate.slice(0, 4)))];
  let saved;
  try {
    saved = localStorage.getItem("kuwait-atlas-language");
  } catch {}
  let lang = ["ar", "en"].includes(requested)
    ? requested
    : saved === "en"
      ? "en"
      : "ar";
  function indexFromQuery(key, fallback) {
    const index = periods.findIndex((p) => p.id === initialQuery.get(key));
    return index >= 0 ? index : fallback;
  }
  const requestedYear = initialQuery.get("year");
  const requestedYearEnd = years.includes(requestedYear)
    ? periods.map((p) => p.endDate.slice(0, 4)).lastIndexOf(requestedYear)
    : periods.length - 1;
  let active = indexFromQuery("period", requestedYearEnd);
  const latestYear = periods[active]?.endDate.slice(0, 4);
  const firstInYear = periods.findIndex(
    (period) => period.endDate.slice(0, 4) === latestYear,
  );
  let first =
    firstInYear >= 0 && firstInYear < active
      ? firstInYear
      : Math.max(0, active - 1);
  first = indexFromQuery("from", first);
  let second = indexFromQuery("to", active);
  let year =
    years.includes(requestedYear) && requestedYear === latestYear
      ? requestedYear
      : "all";
  const dictionary = {
    ar: {
      brand: "شركات الكويت بالأرقام",
      navOverview: "نظرة عامة",
      navDownloads: "تحميل التطبيق",
      allYears: "كل الفترات",
      filterYear: "تصفية الرسم حسب السنة",
      share: "نسخ رابط المقارنة",
      copied: "تم نسخ الرابط",
      copyManually: "انسخ رابط المقارنة من هذا الحقل",
      downloadHeading: "تطبيق سطح المكتب",
      downloadIntro:
        "احتفظ بنسخة على جهازك لعرض الأرقام ومقارنتها دون اتصال. تحتاج إلى الإنترنت لفتح التقارير الأصلية.",
      downloadWindows: "تحميل لويندوز",
      downloadMac: "تحميل للماك",
      navAnalysis: "تحليل الأداء",
      navSources: "المصادر",
      kicker: "المباني / العقار التجاري",
      title: "الأفنيوز الكويت",
      period: "فترة التقرير",
      meeting: "وضع الاجتماع",
      occupancy: "نسبة الإشغال",
      gla: "المساحة التأجيرية",
      units: "عدد الوحدات",
      location: "الري، الكويت",
      details: "تفاصيل المشروع",
      historyKicker: "الأداء عبر الزمن",
      trend: "اتجاه الإشغال",
      chartNote: "اختر نقطة لعرض أرقام الفترة.",
      compareKicker: "مقارنة مباشرة",
      compare: "بين فترتين",
      periodA: "الفترة الأولى",
      periodB: "الفترة الثانية",
      evidence: "الإفصاحات الرسمية",
      sources: "مصادر البيانات",
      credit: "مشروع مستقل من مبارك الشمري ببيانات منشورة من شركة المباني.",
      source: "التقرير الرسمي",
      first: "الأولى",
      second: "الثانية",
      difference: "التغيّر",
      metric: "المؤشر",
      noData: "غير متاح",
      noChange: "دون تغيّر",
      areaUnit: "م²",
      pp: "نقطة مئوية",
      moreUnits: "على الأقل",
      close: "إغلاق",
      project: "عن المشروع",
      detailText:
        "الأفنيوز مجمع تجاري في منطقة الري. يعرض هذا التقرير مؤشرات العقار في الكويت كما وردت في عروض المستثمرين لشركة المباني.",
      type: "نوع العقار",
      mall: "مجمع تجاري",
      company: "الشركة",
      mabanee: "المباني",
      footfall: "حركة الزوار",
      date: "نهاية الفترة",
      photo: "تصوير ثنيان المزيد",
      photoAlt:
        "صالات التسوق والسلالم المتحركة تحت سقف زجاجي في الأفنيوز الكويت",
      noReport: "لا تتوفر بيانات منشورة لهذه الفترة.",
      show: "عرض التقارير",
      hide: "إخفاء التقارير",
      page: "ص.",
      skip: "انتقل إلى التقرير",
      navLabel: "أقسام التقرير",
      brief: "موجز الإدارة",
      reportingPeriod: "بيانات الفترة المنتهية في",
      sourceEarlier: "المصدر الأول",
      sourceLater: "المصدر الثاني",
      countNote:
        "علامة + تعني أن الرقم حد أدنى منشور، لذلك لا يتوفر تغيّر دقيق في عدد الوحدات.",
      periodEnd: "نهاية أول فترة متاحة في هذه السلسلة.",
      same: "استقر الإشغال مقارنةً بالفترة السابقة",
      up: "ارتفاع الإشغال",
      down: "انخفاض الإشغال",
      since: "مقارنةً بـ",
      noPrevious: "لا تتوفر مقارنة مع الفترة السابقة.",
      unavailable: "لا تتوفر بيانات للعرض.",
      sameNote: "القيم كما وردت في التقارير المنشورة.",
      chartDesc: "نسبة الإشغال لكل فترة منشورة",
      detailAria: "تفاصيل الأفنيوز الكويت",
      closeMeeting: "الخروج من وضع الاجتماع",
      release: "عرض المستثمرين",
      measureDate: "بيانات في نهاية الفترة",
      creditLicense: "رخصة الصورة",
      detailLocation: "الموقع",
    },
    en: {
      brand: "Kuwait Company Atlas",
      navOverview: "Overview",
      navDownloads: "Desktop app",
      allYears: "All periods",
      filterYear: "Filter chart by year",
      share: "Copy comparison link",
      copied: "Link copied",
      copyManually: "Copy the comparison link from this field",
      downloadHeading: "Desktop app",
      downloadIntro:
        "Keep a copy on your computer to review and compare figures offline. Open the original reports when you’re online.",
      downloadWindows: "Download for Windows",
      downloadMac: "Download for Mac",
      navAnalysis: "Performance",
      navSources: "Sources",
      kicker: "Mabanee / Commercial real estate",
      title: "The Avenues, Kuwait",
      period: "Reporting period",
      meeting: "Meeting view",
      occupancy: "Occupancy rate",
      gla: "Gross leasable area",
      units: "Retail units",
      location: "Al Rai, Kuwait",
      details: "Property details",
      historyKicker: "Historical performance",
      trend: "Occupancy trend",
      chartNote: "Select a point to view that period.",
      compareKicker: "Period comparison",
      compare: "Compare two periods",
      periodA: "First period",
      periodB: "Second period",
      evidence: "Official disclosures",
      sources: "Data sources",
      credit:
        "An independent project by Mubarak Alshammari using disclosures published by Mabanee.",
      source: "Official report",
      first: "First",
      second: "Second",
      difference: "Change",
      metric: "Metric",
      noData: "Unavailable",
      noChange: "No change",
      areaUnit: "m²",
      pp: "pp",
      moreUnits: "at least",
      close: "Close",
      project: "Property profile",
      detailText:
        "The Avenues is a shopping centre in Al Rai. This report covers the Kuwait property using operating figures disclosed in Mabanee’s investor presentations.",
      type: "Property type",
      mall: "Shopping centre",
      company: "Company",
      mabanee: "Mabanee",
      footfall: "Footfall",
      date: "Period ended",
      photo: "Photo by Thunayan Almazyad",
      photoAlt:
        "Shopping galleries and escalators beneath a glazed roof at The Avenues, Kuwait",
      noReport: "No published figure for this period.",
      show: "View reports",
      hide: "Hide reports",
      page: "p.",
      skip: "Skip to report",
      navLabel: "Report sections",
      brief: "Executive brief",
      reportingPeriod: "Reporting period ended",
      sourceEarlier: "First source",
      sourceLater: "Second source",
      countNote:
        "A plus sign marks a reported lower bound. The exact change in retail units is unavailable.",
      periodEnd: "First available period in this series.",
      same: "Unchanged from the previous reporting period",
      up: "Occupancy rose",
      down: "Occupancy fell",
      since: "from",
      noPrevious: "No previous figure available.",
      unavailable: "No data available.",
      sameNote: "Figures as disclosed in the published reports.",
      chartDesc: "Reported occupancy by period",
      detailAria: "The Avenues property details",
      closeMeeting: "Exit meeting view",
      release: "Investor presentation",
      measureDate: "Period-end figures",
      creditLicense: "Image licence",
      detailLocation: "Location",
    },
  };
  const t = (key) => dictionary[lang][key];
  const ar = () => lang === "ar";
  const num = (value) =>
    new Intl.NumberFormat(ar() ? "ar-KW-u-nu-arab" : "en-GB", {
      maximumFractionDigits: 2,
    }).format(value);
  const percentage = (value) =>
    value == null ? "—" : num(value) + (ar() ? "٪" : "%");
  const label = (p, short = false) =>
    p[(short ? "short" : "label") + (ar() ? "Ar" : "En")];
  const date = (p) =>
    new Intl.DateTimeFormat(ar() ? "ar-KW-u-nu-arab" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(p.endDate + "T00:00:00Z"));
  const esc = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const pdf = (p) => p.source.split("#")[0] + "#page=" + p.page;
  const arrowIcon =
    '<svg class="out-icon" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
  const reportLink = (p, name) =>
    '<a class="text-link" href="' +
    esc(pdf(p)) +
    '" target="_blank" rel="noopener">' +
    esc(name) +
    " " +
    arrowIcon +
    "</a>";
  const area = (value) =>
    value == null
      ? "—"
      : "<bdi>" + num(value) + "</bdi> <small>" + t("areaUnit") + "</small>";
  const count = (p) =>
    p.units == null
      ? "—"
      : '<bdi dir="ltr">' + num(p.units) + (p.unitsPlus ? "+" : "") + "</bdi>";
  const options = (short) =>
    periods
      .map(
        (p, i) =>
          '<option value="' + i + '">' + esc(label(p, short)) + "</option>",
      )
      .join("");
  function ppChange(value, signed = false) {
    if (value === 0) return t("noChange");
    return (
      '<bdi dir="ltr">' +
      (signed ? (value > 0 ? "+" : "−") : "") +
      num(Math.abs(value)) +
      "</bdi> " +
      t("pp")
    );
  }
  function summary(index) {
    const p = periods[index],
      prev = periods[index - 1];
    if (p.occupancy == null) return t("noReport");
    if (!prev) return t("periodEnd");
    if (prev.occupancy == null) return t("noPrevious");
    const delta = p.occupancy - prev.occupancy;
    if (!delta) return t("same") + " (" + label(prev, true) + ").";
    if (ar())
      return (
        t(delta > 0 ? "up" : "down") +
        " بمقدار " +
        ppChange(delta) +
        " " +
        t("since") +
        " " +
        label(prev) +
        "."
      );
    return (
      t(delta > 0 ? "up" : "down") +
      " " +
      ppChange(delta) +
      " " +
      t("since") +
      " " +
      label(prev) +
      "."
    );
  }
  function renderComparison() {
    const a = periods[first],
      b = periods[second];
    const diff = (v1, v2, formatter) =>
      v1 == null || v2 == null ? "—" : formatter(v2 - v1);
    const absolute = (v) =>
      !v
        ? t("noChange")
        : '<bdi dir="ltr">' + (v > 0 ? "+" : "−") + num(Math.abs(v)) + "</bdi>";
    const occDelta = diff(a.occupancy, b.occupancy, (v) => ppChange(v, true));
    const exactUnits =
      a.unitsPlus || b.unitsPlus ? "—" : diff(a.units, b.units, absolute);
    const rows = [
      [
        t("occupancy"),
        percentage(a.occupancy),
        percentage(b.occupancy),
        occDelta,
      ],
      [t("gla"), area(a.gla), area(b.gla), diff(a.gla, b.gla, absolute)],
      [t("units"), count(a), count(b), exactUnits],
    ];
    byId("comparison").innerHTML =
      "<table><thead><tr>" +
      [t("metric"), label(a, true), label(b, true), t("difference")]
        .map((heading) => '<th scope="col">' + esc(heading) + "</th>")
        .join("") +
      "</tr></thead><tbody>" +
      rows
        .map(
          ([m, from, to, delta]) =>
            "<tr><td>" +
            m +
            "</td><td>" +
            from +
            "</td><td>" +
            to +
            '</td><td class="delta">' +
            delta +
            "</td></tr>",
        )
        .join("") +
      "</tbody></table>" +
      '<p class="threshold-note">' +
      t(a.unitsPlus || b.unitsPlus ? "countNote" : "sameNote") +
      '</p><div class="compare-sources">' +
      reportLink(a, t("sourceEarlier")) +
      reportLink(b, t("sourceLater")) +
      "</div>";
  }
  function renderHero() {
    const p = periods[active];
    byId("heroValue").innerHTML =
      p.occupancy == null
        ? "—"
        : "<span>" +
          num(p.occupancy) +
          "</span><small>" +
          (ar() ? "٪" : "%") +
          "</small>";
    byId("heroGla").innerHTML = area(p.gla);
    byId("heroUnits").innerHTML = count(p);
    byId("reading").innerHTML = summary(active);
    byId("activeSource").href = pdf(p);
    byId("activeSource").innerHTML = t("source") + " " + arrowIcon;
  }
  function renderSources() {
    byId("reports").innerHTML =
      '<ul class="source-list">' +
      periods
        .slice()
        .reverse()
        .map(
          (p) =>
            "<li><span><strong>" +
            esc(label(p)) +
            "</strong> · " +
            t("page") +
            " " +
            num(p.page) +
            "</span>" +
            reportLink(p, t("release")) +
            "</li>",
        )
        .join("") +
      "</ul>";
    byId("sourceToggleLabel").textContent =
      t(byId("reports").hidden ? "show" : "hide") +
      " (" +
      num(periods.length) +
      ")";
  }
  const yearOf = (period) => period.endDate.slice(0, 4);
  const visiblePeriods = () =>
    periods
      .map((period, index) => ({ period, index }))
      .filter(({ period }) => year === "all" || yearOf(period) === year);

  function renderYears() {
    const group = byId("yearFilter");
    group.setAttribute("aria-label", t("filterYear"));
    group.replaceChildren(
      ...["all", ...years].map((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.year = value;
        button.textContent =
          value === "all" ? t("allYears") : yearFormatter(value);
        button.setAttribute("aria-pressed", String(value === year));
        return button;
      }),
    );
    const items = visiblePeriods();
    const start = items[0]?.period;
    const end = items.at(-1)?.period;
    byId("chartRange").textContent = start && end ? chartDates(start, end) : "";
  }

  function yearFormatter(value) {
    return new Intl.NumberFormat(ar() ? "ar-KW-u-nu-arab" : "en-GB", {
      useGrouping: false,
    }).format(Number(value));
  }
  function chartDates(firstPeriod, lastPeriod) {
    const fmt = new Intl.DateTimeFormat(ar() ? "ar-KW-u-nu-arab" : "en-GB", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    const format = (p) => fmt.format(new Date(p.endDate + "T00:00:00Z"));
    return format(firstPeriod) + " – " + format(lastPeriod);
  }

  function drawChart(host, interactive) {
    const width = Math.max(
      240,
      Math.round(host.getBoundingClientRect().width || 540),
    );
    const entries = visiblePeriods();
    const values = periods.map((p) => p.occupancy).filter(Number.isFinite);
    if (
      !values.length ||
      !entries.some(({ period }) => Number.isFinite(period.occupancy))
    ) {
      host.innerHTML = '<p class="empty">' + t("unavailable") + "</p>";
      return;
    }
    const low = Math.max(0, Math.floor(Math.min(...values)) - 1);
    const high = Math.min(100, Math.ceil(Math.max(...values)) + 1);
    const span = Math.max(1, high - low);
    const left = 37,
      right = 20,
      top = 17,
      bottom = 125,
      height = 174;
    const dates = entries.map(({ period }) =>
      Date.parse(period.endDate + "T00:00:00Z"),
    );
    const elapsed = dates.at(-1) - dates[0];
    const xAt = (i) =>
      left +
      (width - left - right) *
        (elapsed ? (dates[i] - dates[0]) / elapsed : 0.5);
    const yAt = (value) => bottom - ((bottom - top) * (value - low)) / span;
    const ticks =
      high - low <= 4
        ? Array.from({ length: high - low + 1 }, (_, i) => high - i)
        : [...new Set([high, Math.round((high + low) / 2), low])];
    const grid = ticks
      .map(
        (
          tick,
        ) => `<line x1="${left}" y1="${yAt(tick)}" x2="${width - right}" y2="${yAt(tick)}" stroke="#dce3de" stroke-dasharray="3 4"/>
      <text x="${left - 6}" y="${yAt(tick) + 4}" text-anchor="end" font-size="11" fill="#526261">${percentage(tick)}</text>`,
      )
      .join("");

    const segments = [];
    const points = new Map();
    let segment = [];
    entries.forEach(({ period, index }, i) => {
      if (Number.isFinite(period.occupancy)) {
        const point = [xAt(i), yAt(period.occupancy)];
        segment.push(point);
        points.set(index, point);
      } else if (segment.length) {
        segments.push(segment);
        segment = [];
      }
    });
    if (segment.length) segments.push(segment);
    const lines = segments
      .map((line) => {
        const path = line.map(([x, y]) => `${x},${y}`).join(" ");
        return `<polygon points="${line[0][0]},${bottom} ${path} ${line.at(-1)[0]},${bottom}" fill="#e5eeea" opacity=".82"/>
        <polyline points="${path}" fill="none" stroke="#427b73" stroke-width="2.7" stroke-linejoin="round"/>`;
      })
      .join("");
    const dots = entries
      .map(({ period, index }, i) => {
        const x = xAt(i);
        const periodKey = period.id.split("-")[1];
        const quarter =
          periodKey === "FY"
            ? ar()
              ? "سنوي"
              : "FY"
            : ar()
              ? "ر" + num(Number(periodKey.slice(1)))
              : periodKey;
        const axis = `<text x="${x}" y="147" text-anchor="middle" font-size="11" fill="#405053">${esc(quarter)}</text>
        <text x="${x}" y="163" text-anchor="middle" font-size="10.5" fill="#536365">${yearFormatter(yearOf(period))}</text>`;
        const point = points.get(index);
        if (!point) return axis;
        const y = point[1];
        const isActive = index === active;
        const aria = esc(label(period) + " · " + percentage(period.occupancy));
        const widthPerPoint =
          (width - left - right) / Math.max(1, entries.length - 1);
        const targetWidth = Math.max(24, Math.min(44, widthPerPoint - 2));
        const guide = isActive
          ? `<line x1="${x}" y1="${top}" x2="${x}" y2="${bottom}" stroke="#788d87" stroke-dasharray="3 3"/>`
          : "";
        return `${guide}<g class="chart-hit" data-i="${index}" data-active="${isActive}" ${interactive ? `tabindex="0" role="button" aria-pressed="${isActive}"` : ""} aria-label="${aria}">
        <title>${aria}</title><circle class="chart-halo" cx="${x}" cy="${y}" r="10" fill="transparent"/>
        <circle class="chart-dot" cx="${x}" cy="${y}" r="${isActive ? 5 : 3.9}"/>
        <rect x="${x - targetWidth / 2}" y="${top - 6}" width="${targetWidth}" height="${bottom - top + 20}" fill="transparent"/></g>${axis}`;
      })
      .join("");
    host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="${interactive ? "group" : "img"}" aria-label="${esc(t("chartDesc"))}">${grid}${lines}${dots}</svg>`;
    if (!interactive) return;
    const hits = [...host.querySelectorAll(".chart-hit")];
    const clear = () => host.querySelector(".chart-tip")?.remove();
    for (const [position, hit] of hits.entries()) {
      const index = Number(hit.dataset.i);
      const show = () => {
        clear();
        const [x, y] = points.get(index);
        const el = document.createElement("div");
        el.className = "chart-tip";
        el.dir = ar() ? "rtl" : "ltr";
        el.textContent =
          label(periods[index], true) +
          " · " +
          percentage(periods[index].occupancy);
        el.style.left = Math.max(53, Math.min(width - 53, x)) + "px";
        el.style.top = y - 5 + "px";
        host.append(el);
      };
      hit.addEventListener("mouseenter", show);
      hit.addEventListener("mouseleave", clear);
      hit.addEventListener("focus", show);
      hit.addEventListener("blur", clear);
      hit.addEventListener("click", () => selectPeriod(index));
      hit.addEventListener("keydown", (event) => {
        const keys = {
          ArrowRight: position + 1,
          ArrowLeft: position - 1,
          Home: 0,
          End: hits.length - 1,
        };
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectPeriod(index, true);
        } else if (Object.hasOwn(keys, event.key)) {
          event.preventDefault();
          hits[Math.max(0, Math.min(hits.length - 1, keys[event.key]))].focus();
        }
      });
    }
  }
  function selectPeriod(index, focus = false) {
    active = index;
    if (year !== "all" && yearOf(periods[active]) !== year) year = "all";
    renderYears();
    setControls();
    renderHero();
    clearShareFeedback();
    drawChart(byId("chart"), true);
    const value = byId("heroValue");
    value.classList.remove("changing");
    void value.offsetWidth;
    value.classList.add("changing");
    byId("status").textContent =
      label(periods[index]) + " · " + percentage(periods[index].occupancy);
    if (focus)
      byId("chart")
        .querySelector('[data-i="' + index + '"]')
        ?.focus();
  }
  function setControls() {
    byId("period").value = String(active);
    byId("periodA").value = String(first);
    byId("periodB").value = String(second);
  }
  function facts(list) {
    return (
      '<dl class="detail-facts">' +
      list
        .map(([k, v]) => "<div><dt>" + t(k) + "</dt><dd>" + v + "</dd></div>")
        .join("") +
      "</dl>"
    );
  }
  function openDetails() {
    const p = periods[active],
      dia = byId("detailDialog");
    dia.setAttribute("aria-label", t("detailAria"));
    dia.innerHTML =
      '<img class="detail-picture" src="./assets/avenues.jpg" alt="' +
      esc(t("photoAlt")) +
      '"><div class="detail-content"><div class="modal-header"><div><p class="section-kicker">' +
      t("project") +
      "</p><h2>" +
      t("title") +
      '</h2></div><button class="close-button" type="button" autofocus data-close>' +
      t("close") +
      " ×</button></div><p>" +
      t("detailText") +
      "</p>" +
      facts([
        ["company", t("mabanee")],
        ["detailLocation", t("location")],
        ["type", t("mall")],
        ["date", date(p)],
        ["occupancy", percentage(p.occupancy)],
        ["gla", area(p.gla)],
        ["units", count(p)],
        ["footfall", p[ar() ? "footfallAr" : "footfallEn"] || t("noData")],
      ]) +
      reportLink(p, t("source") + " · " + t("page") + " " + num(p.page)) +
      '<p class="image-credit"><a href="https://commons.wikimedia.org/wiki/File:2ndave.jpg" target="_blank" rel="noopener">' +
      t("photo") +
      '</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p></div>';
    openDialog(dia);
  }
  function openMeeting() {
    const p = periods[active],
      dia = byId("meetingDialog");
    dia.setAttribute("aria-label", t("brief"));
    const metrics = [
      [t("occupancy"), percentage(p.occupancy)],
      [t("gla"), area(p.gla)],
      [t("units"), count(p)],
    ];
    dia.innerHTML =
      '<article class="meeting-content"><div class="modal-header"><strong>' +
      t("brand") +
      " · " +
      t("brief") +
      '</strong><button class="close-button" data-close type="button" autofocus>' +
      t("closeMeeting") +
      ' ×</button></div><div class="meeting-heading"><p class="section-kicker">' +
      esc(label(p)) +
      " · " +
      t("mabanee") +
      "</p><h2>" +
      t("title") +
      '</h2></div><div class="meeting-metrics">' +
      metrics
        .map(
          ([k, v]) =>
            "<div><span>" + k + "</span><strong>" + v + "</strong></div>",
        )
        .join("") +
      "</div><h3>" +
      t("trend") +
      '</h3><div class="meeting-chart"></div><p class="meeting-reading">' +
      summary(active) +
      '</p><div class="meeting-foot"><span>' +
      t("reportingPeriod") +
      " " +
      date(p) +
      "</span>" +
      reportLink(p, t("source")) +
      "</div></article>";
    openDialog(dia);
    drawChart(dia.querySelector(".meeting-chart"), false);
  }
  function openDialog(dia) {
    dia.querySelector("[data-close]").onclick = () => dia.close();
    dia.showModal();
  }
  function renderAll() {
    document.documentElement.lang = lang;
    document.documentElement.dir = ar() ? "rtl" : "ltr";
    document.title = t("title") + " · " + t("brand");
    document
      .querySelectorAll("[data-k]")
      .forEach((el) => (el.textContent = t(el.dataset.k)));
    byId("skip").textContent = t("skip");
    byId("nav").setAttribute("aria-label", t("navLabel"));
    document.querySelector(".brand").setAttribute("aria-label", t("brand"));
    byId("language").querySelector("span").textContent = ar()
      ? "English"
      : "العربية";
    byId("language").setAttribute("lang", ar() ? "en" : "ar");
    byId("language").setAttribute(
      "aria-label",
      ar() ? "Switch to English" : "التبديل إلى العربية",
    );
    byId("propertyImage").alt = t("photoAlt");
    byId("downloads").hidden = desktop;
    byId("downloadsNav").hidden = desktop;
    if (!periods.length) {
      byId("main").innerHTML = '<p class="empty">' + t("unavailable") + "</p>";
      return;
    }
    byId("period").innerHTML = options(false);
    byId("periodA").innerHTML = options(true);
    byId("periodB").innerHTML = options(true);
    setControls();
    renderYears();
    renderHero();
    renderComparison();
    renderSources();
    clearShareFeedback();
    drawChart(byId("chart"), true);
  }
  byId("language").onclick = () => {
    lang = ar() ? "en" : "ar";
    try {
      localStorage.setItem("kuwait-atlas-language", lang);
    } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    try {
      history.replaceState(null, "", url);
    } catch {}
    renderAll();
  };
  byId("yearFilter").onclick = (event) => {
    const button = event.target.closest("button[data-year]");
    if (!button || button.dataset.year === year) return;
    year = button.dataset.year;
    if (year !== "all" && yearOf(periods[active]) !== year) {
      selectPeriod(visiblePeriods().at(-1).index);
    } else {
      renderYears();
      drawChart(byId("chart"), true);
      clearShareFeedback();
    }
    byId("yearFilter")
      .querySelector('[aria-pressed="true"]')
      .focus({ preventScroll: true });
  };
  byId("yearFilter").addEventListener("keydown", (event) => {
    const current = event.target.closest("button[data-year]");
    if (!current) return;
    const buttons = [...byId("yearFilter").querySelectorAll("button")];
    const index = buttons.indexOf(current);
    const step = ar() ? -1 : 1;
    const next = {
      Home: 0,
      End: buttons.length - 1,
      ArrowRight: index + step,
      ArrowLeft: index - step,
    };
    if (Object.hasOwn(next, event.key)) {
      event.preventDefault();
      buttons[
        Math.max(0, Math.min(buttons.length - 1, next[event.key]))
      ].click();
    }
  });
  function clearShareFeedback() {
    byId("shareFeedback").textContent = "";
    byId("manualShare").hidden = true;
  }
  function comparisonUrl() {
    const url = new URL(canonical);
    const state = {
      lang,
      period: periods[active].id,
      from: periods[first].id,
      to: periods[second].id,
      year,
    };
    for (const [key, value] of Object.entries(state))
      url.searchParams.set(key, value);
    url.hash = "analysis";
    return url.href;
  }
  byId("shareButton").onclick = async () => {
    clearShareFeedback();
    const url = comparisonUrl();
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copied = true;
      }
    } catch {
      /* A native WebView may restrict browser clipboard access. */
    }
    if (!copied && desktop && window.webkit?.messageHandlers?.atlasCopy) {
      try {
        copied =
          (await window.webkit.messageHandlers.atlasCopy.postMessage(url)) ===
          true;
      } catch {
        /* Leave the selectable link available if the host cannot copy. */
      }
    }
    if (!copied) {
      const field = byId("shareUrl");
      byId("manualShare").hidden = false;
      field.value = url;
      field.focus();
      field.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        /* A selected field also supports manual copying. */
      }
      if (copied) {
        byId("manualShare").hidden = true;
        byId("shareButton").focus({ preventScroll: true });
      }
    }
    if (copied) byId("shareFeedback").textContent = t("copied");
  };
  byId("period").onchange = (e) => selectPeriod(Number(e.target.value));
  byId("periodA").onchange = (e) => {
    first = Number(e.target.value);
    renderComparison();
    clearShareFeedback();
  };
  byId("periodB").onchange = (e) => {
    second = Number(e.target.value);
    renderComparison();
    clearShareFeedback();
  };
  byId("sourcesToggle").onclick = () => {
    const box = byId("reports");
    box.hidden = !box.hidden;
    byId("sourcesToggle").setAttribute("aria-expanded", String(!box.hidden));
    renderSources();
  };
  byId("detailButton").onclick = openDetails;
  byId("meetingButton").onclick = openMeeting;
  ["detailDialog", "meetingDialog"].forEach((key) => {
    const d = byId(key);
    d.addEventListener("click", (e) => {
      if (e.target !== d) return;
      const b = d.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        d.close();
    });
  });
  renderAll();
  if (!periods.length) return;
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      drawChart(byId("chart"), true);
      if (byId("meetingDialog").open)
        drawChart(byId("meetingDialog").querySelector(".meeting-chart"), false);
    }, 120);
  });
  const navLinks = [...byId("nav").querySelectorAll("a")];
  function highlight(hash) {
    navLinks.forEach((a) => {
      if (a.hash === hash) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  function syncNav() {
    const current = location.hash;
    highlight(navLinks.some((a) => a.hash === current) ? current : "#main");
  }
  navLinks.forEach((a) => a.addEventListener("click", () => highlight(a.hash)));
  window.addEventListener("hashchange", syncNav);
  syncNav();
})();
