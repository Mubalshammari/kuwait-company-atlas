(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const periods = window.MABANEE_DATA?.periods || [];
  const requested = new URLSearchParams(location.search).get("lang");
  let saved;
  try {
    saved = localStorage.getItem("kuwait-atlas-language");
  } catch {}
  let lang = ["ar", "en"].includes(requested)
    ? requested
    : saved === "en"
      ? "en"
      : "ar";
  let active = periods.length - 1;
  const latestYear = periods[active]?.endDate.slice(0, 4);
  const firstInYear = periods.findIndex(
    (period) => period.endDate.slice(0, 4) === latestYear,
  );
  let first =
    firstInYear >= 0 && firstInYear < active
      ? firstInYear
      : Math.max(0, active - 1);
  let second = active;
  const dictionary = {
    ar: {
      brand: "شركات الكويت بالأرقام",
      navOverview: "نظرة عامة",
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
      ["metric", "first", "second", "difference"]
        .map((k) => '<th scope="col">' + t(k) + "</th>")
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
  function drawChart(host, interactive) {
    const width = Math.max(
        260,
        Math.round(host.getBoundingClientRect().width || 540),
      ),
      height = 156;
    const vals = periods.map((p) => p.occupancy).filter(Number.isFinite);
    if (!vals.length) {
      host.innerHTML = '<p class="empty">' + t("unavailable") + "</p>";
      return;
    }
    const low = Math.max(0, Math.floor(Math.min(...vals)) - 1),
      high = Math.min(100, Math.ceil(Math.max(...vals)) + 1);
    const left = 35,
      right = 20,
      top = 16,
      bottom = 113,
      span = Math.max(1, high - low);
    const dates = periods.map((p) => Date.parse(p.endDate + "T00:00:00Z"));
    const x = (i) =>
      left +
      (width - left - right) *
        (dates.length === 1
          ? 0.5
          : (dates[i] - dates[0]) / (dates[dates.length - 1] - dates[0] || 1));
    const y = (n) => bottom - ((bottom - top) * (n - low)) / span;
    const coords = periods.map((p, i) =>
      p.occupancy == null ? null : [x(i), y(p.occupancy)],
    );
    const ticks =
      high - low <= 4
        ? Array.from({ length: high - low + 1 }, (_, i) => high - i)
        : [...new Set([high, Math.round((high + low) / 2), low])];
    const grid = ticks
      .map(
        (tick) =>
          '<line x1="' +
          left +
          '" y1="' +
          y(tick) +
          '" x2="' +
          (width - right) +
          '" y2="' +
          y(tick) +
          '" stroke="#dce3de" stroke-dasharray="3 4"/><text x="' +
          (left - 6) +
          '" y="' +
          (y(tick) + 4) +
          '" text-anchor="end" font-size="10" fill="#526261">' +
          percentage(tick) +
          "</text>",
      )
      .join("");
    const segments = [];
    let segment = [];
    coords.forEach((c) => {
      if (c) segment.push(c);
      else if (segment.length) {
        segments.push(segment);
        segment = [];
      }
    });
    if (segment.length) segments.push(segment);
    const lines = segments
      .map((points) => {
        const start = points[0],
          end = points[points.length - 1],
          path = points.map((c) => c.join(",")).join(" ");
        return (
          '<polygon points="' +
          start[0] +
          "," +
          bottom +
          " " +
          path +
          " " +
          end[0] +
          "," +
          bottom +
          '" fill="#e5eeea" opacity=".82"/><polyline points="' +
          path +
          '" fill="none" stroke="#427b73" stroke-width="2.7" stroke-linejoin="round"/>'
        );
      })
      .join("");
    const dots = periods
      .map((p, i) => {
        const xp = x(i),
          year = p.endDate.slice(0, 4),
          period = p.id.split("-")[1];
        const ending =
          period === "FY"
            ? ar()
              ? "سنوي"
              : "FY"
            : ar()
              ? "ر" + num(Number(period.slice(1)))
              : period;
        const axis =
          '<text x="' +
          xp +
          '" y="133" text-anchor="middle" font-size="10.5" fill="#455655">' +
          ending +
          '</text><text x="' +
          xp +
          '" y="148" text-anchor="middle" font-size="10" fill="#637270">' +
          num(Number(year)).replace(/[٬,]/g, "") +
          "</text>";
        if (!coords[i]) return axis;
        const yp = y(p.occupancy),
          aria = label(p) + " · " + percentage(p.occupancy);
        return (
          (i === active
            ? '<line x1="' +
              xp +
              '" y1="' +
              top +
              '" x2="' +
              xp +
              '" y2="' +
              bottom +
              '" stroke="#788d87" stroke-dasharray="3 3"/>'
            : "") +
          '<g class="chart-hit" data-i="' +
          i +
          '" data-active="' +
          (i === active) +
          '"' +
          (interactive
            ? ' tabindex="0" role="button" aria-pressed="' +
              (i === active) +
              '"'
            : "") +
          ' aria-label="' +
          esc(aria) +
          '"><title>' +
          esc(aria) +
          '</title><circle class="chart-halo" cx="' +
          xp +
          '" cy="' +
          yp +
          '" r="10" fill="transparent"/><circle class="chart-dot" cx="' +
          xp +
          '" cy="' +
          yp +
          '" r="' +
          (i === active ? 5 : 3.7) +
          '"/><rect x="' +
          (xp - 13) +
          '" y="' +
          (top - 6) +
          '" width="26" height="' +
          (bottom - top + 20) +
          '" fill="transparent"/></g>' +
          axis
        );
      })
      .join("");
    host.innerHTML =
      '<svg viewBox="0 0 ' +
      width +
      " " +
      height +
      '" role="' +
      (interactive ? "group" : "img") +
      '" aria-label="' +
      esc(t("chartDesc")) +
      '">' +
      grid +
      lines +
      dots +
      "</svg>";
    if (!interactive) return;
    const clear = () => host.querySelector(".chart-tip")?.remove();
    const tip = (i) => {
      clear();
      if (!coords[i]) return;
      const el = document.createElement("div");
      el.className = "chart-tip";
      el.dir = ar() ? "rtl" : "ltr";
      el.textContent =
        label(periods[i], true) + " · " + percentage(periods[i].occupancy);
      el.style.left = Math.max(53, Math.min(width - 53, coords[i][0])) + "px";
      el.style.top = coords[i][1] - 5 + "px";
      host.append(el);
    };
    host.querySelectorAll(".chart-hit").forEach((hit) => {
      const i = Number(hit.dataset.i);
      hit.addEventListener("mouseenter", () => tip(i));
      hit.addEventListener("mouseleave", clear);
      hit.addEventListener("focus", () => tip(i));
      hit.addEventListener("blur", clear);
      hit.addEventListener("click", () => selectPeriod(i));
      hit.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectPeriod(i, true);
        } else if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
          e.preventDefault();
          const available = Array.from(host.querySelectorAll(".chart-hit"));
          available[
            Math.max(
              0,
              Math.min(
                available.length - 1,
                available.indexOf(hit) + (e.key === "ArrowRight" ? 1 : -1),
              ),
            )
          ]?.focus();
        }
      });
    });
  }
  function selectPeriod(index, focus = false) {
    active = index;
    first = Math.max(0, active - 1);
    second = active;
    setControls();
    renderHero();
    renderComparison();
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
    if (!periods.length) {
      byId("main").innerHTML = '<p class="empty">' + t("unavailable") + "</p>";
      return;
    }
    byId("period").innerHTML = options(false);
    byId("periodA").innerHTML = options(true);
    byId("periodB").innerHTML = options(true);
    setControls();
    renderHero();
    renderComparison();
    renderSources();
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
  byId("period").onchange = (e) => selectPeriod(Number(e.target.value));
  byId("periodA").onchange = (e) => {
    first = Number(e.target.value);
    renderComparison();
  };
  byId("periodB").onchange = (e) => {
    second = Number(e.target.value);
    renderComparison();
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
