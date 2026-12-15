'use strict';
function difference(c) {
  return val(c) - val(c, 'previous');
}
function briefList() {
  return companies
    .filter((c) => watch.has(c.id))
    .sort((a, b) => Math.abs(difference(b)) - Math.abs(difference(a)));
}
function signed(x) {
  return `<bdi dir="ltr" class="${x < 0 ? 'rose' : 'green'}">${x > 0 ? '+' : ''}${num(x, 2)}</bdi>`;
}
function briefHeadline(current, previous) {
  const rate = growth(current, previous);
  if (current === previous) return t('لم تتغيّر النتيجة الصافية', 'Net result was unchanged');
  if (rate == null) {
    if (current === 0) return t('بلغت الشركات نقطة التعادل', 'Break-even result');
    if (current > 0) return t('تحقّق صافي ربح', 'Net profit recorded');
    if (previous === 0) return t('سُجّلت خسارة صافية', 'Net loss recorded');
    return current > previous ? t('تقلّص صافي الخسائر', 'Net loss narrowed') : t('زاد صافي الخسائر', 'Net loss widened');
  }
  const direction = rate < 0 ? t('تراجع صافي الأرباح بنسبة', 'Net profit fell') : t('ارتفع صافي الأرباح بنسبة', 'Net profit rose');
  return `${direction} <bdi dir="ltr">${num(Math.abs(rate))}%</bdi>`;
}
function brief() {
  const list = briefList(),
    main = list[0],
    overall = sum(list),
    prev = sum(list, 'previous'),
    y = overall - prev;
  const heading = pageHead(
    t('موجز الإدارة', 'Executive brief'),
    t('ملخص نتائج الشركات في قائمة المتابعة', 'Financial results for your watchlist'),
    `<div class="inline">${picker()}${action('print', icon('printer', 17) + t('طباعة', 'Print'), 'btn primary')}</div>`
  );
  if (!list.length)
    return (
      heading +
      empty(
        t('أضف شركة إلى قائمة المتابعة لإعداد الموجز', 'Follow a company to build your brief'),
        titleLink('companies', t('دليل الشركات', 'Companies'))
      )
    );
  const max = Math.abs(difference(main)) || 1;
  return `${heading}<article class="brief-sheet panel"><div class="brief-title"><div>
    <div class="eyebrow">${t('نتائج الأعمال', 'Business results')} <span> / </span> ${periodName()}</div>
    <h2>${briefHeadline(overall, prev)}</h2>
    <p>${t(`بلغ صافي ${overall < 0 ? 'الخسائر' : 'الأرباح'} ${num(Math.abs(overall), 2)} مليون د.ك مقابل ${prev < 0 ? 'خسارة' : 'ربح'} قدره ${num(Math.abs(prev), 2)} مليون د.ك في الفترة المماثلة من 2025.`, `Net ${overall < 0 ? 'loss' : 'profit'} was KWD ${num(Math.abs(overall), 2)}m versus ${prev < 0 ? 'a loss' : 'a profit'} of KWD ${num(Math.abs(prev), 2)}m for the same period in 2025.`)}</p>
    </div><div class="brief-logo"><img src="assets/mark.svg" alt="" width="43"><b>ATLAS</b></div></div>
    <div class="brief-body">
    <div class="brief-facts">
    <div><small>${t('صافي التغيّر', 'Net change')}</small><strong>${signed(y)} <small>${money()}</small></strong></div>
    <div><small>${t('الأكثر تأثيرًا في التغيّر', 'Largest contribution')}</small><strong>${logo(main, 28)} ${nameOf(main)}</strong></div>
    <div><small>${t('الشركات التي زادت أرباحها', 'Companies with higher profit')}</small><strong>${list.filter((c) => difference(c) > 0).length} ${t('من', 'of')} ${list.length}</strong></div></div>
    <div class="panel-top"><h2>${t('مساهمة كل شركة في التغيّر', 'Change by company')} <small>(${money()})</small></h2>${titleLink('companies', t('تعديل القائمة', 'Edit list'))}</div>
    ${list
      .map((c) => {
        const x = difference(c);
        return `<div class="contribution"><a href="#company/${c.id}">${miniCompany(c, 32)}</a><div class="diverge" dir="ltr"><div class="${x < 0 ? 'neg' : 'pos'}" style="width:${(Math.abs(x) / max) * 49}%"></div></div>${signed(x)} ${out(c.profits[period].url, t('المصدر', 'Source'))}</div>`;
      })
      .join('')}
    <p class="brief-foot">${t('الشركات مرتّبة حسب القيمة المطلقة للتغيّر في أرباحها. يعرض الموجز بيانات قائمة المتابعة فقط.', 'Ranked by absolute change in net profit. The brief covers the watchlist only.')}</p></div>
  </article>`;
}
const currentCompanies = () => companies.filter((c) => val(c) != null);
const sortedByProfit = (list) => [...list].sort((a, b) => val(b) - val(a));
function metric(href, ic, title, number, caption, color = 'blue') {
  return `<a class="panel metric ${color}" href="#${href}"><div class="metric-title">${title}<span>${icon(ic, 21)}</span></div><div class="stat">${number}</div><div class="caption">${caption}</div></a>`;
}
function kpis() {
  const set = currentCompanies(),
    total = sum(set),
    rate = growth(total, sum(set, 'previous'));
  const lead = set.filter((c) => change(c) != null).sort((a, b) => change(b) - change(a))[0];
  return `<div class="metrics">
  ${metric('companies', 'building-2', t('الشركات المشمولة', 'Companies covered'), fmt(set.length, 0), `${t('موزّعة على', 'Across')} ${groups().length} ${t('قطاعات', 'sectors')} ${arrow()}`)}
  ${metric('sectors', 'wallet', t('إجمالي صافي الأرباح', 'Total net profit'), `${fmt(total)} <small>${money()}</small>`, `${badge(rate)} ${t('على أساس سنوي', 'YoY')}`, 'teal')}
  ${metric(lead ? 'company/' + lead.id : 'companies', 'trending-up', t('أعلى نمو سنوي', 'Top YoY growth'), lead ? `<bdi dir="ltr">${num(change(lead))}%</bdi>` : '—', lead ? `${logo(lead, 21)} ${nameOf(lead)}` : t('لا توجد نسبة قابلة للمقارنة', 'No comparable rate'), 'gold')}
  ${metric('assets', 'landmark', t('الأصول والمشاريع', 'Assets & projects'), fmt(assets.length + projects.length, 0), `${assets.length} ${t('قائمة', 'operating')} <i></i> ${projects.length} ${t('قيد التطوير', 'in progress')}`, 'slate')}
  </div>`;
}
function home() {
  const list = sortedByProfit(companies.filter((c) => watch.has(c.id)));
  return `<section class="hero"><div class="skyline"></div><div class="hero-copy"><h1>${t('نظرة عامة', 'Overview')}</h1>
  <p>${t('أداء الشركات الكويتية ومشاريعها', 'Kuwaiti companies and projects at a glance')}</p>
  ${picker()}</div></section>
  ${kpis()}
  <div class="dashboard-grid">
    ${profitGraph()}
    <section class="panel watch-card"><div class="panel-top"><div><h2>${t('قائمة المتابعة', 'Watchlist')}</h2><p>${t('التغيّر السنوي في صافي الأرباح', 'Year-on-year change in net profit')}</p></div>${titleLink('watch', t('عرض الكل', 'View all'))}</div>
    <div class="watch-rows">${list.map((c) => `<a class="watch-row" href="#company/${c.id}">${miniCompany(c, 35)}${sparkline(c)}${badge(change(c))}</a>`).join('') || empty(t('اضغط على النجمة بجوار الشركة لمتابعتها', 'Star a company to follow it'), titleLink('companies', t('دليل الشركات', 'Companies')))}</div></section>
  </div>
  <div class="dashboard-grid lower">
    <section class="panel"><div class="panel-top"><h2>${t('التقارير والإفصاحات', 'Reports & disclosures')}</h2>${titleLink('reports', t('مكتبة التقارير', 'All reports'))}</div>
    ${reportsList(
      documentsData()
        .filter((d) => d.id === period)
        .slice(0, 3),
      true
    )}</section>
    <section class="panel project-summary"><div class="panel-top"><div><h2>${t('تقدّم المشاريع', 'Project progress')}</h2><p>${t('إفصاح المباني · الربع الثالث 2026', 'Mabanee disclosure · Q3 2026')}</p></div>${titleLink('assets/projects', t('عرض الكل', 'View all'))}</div>
    <div class="mini-rows">${projects
      .slice(0, 3)
      .map((pr) => `<a href="#assets/projects/${pr.id}">${progress(pr)}</a>`)
      .join('')}</div></section>
  </div>`;
}
function companyRows(list) {
  if (!list.length)
    return empty(
      t('لا توجد شركات مطابقة', 'No matching companies'),
      action('clearFilter', t('إعادة ضبط البحث', 'Clear filters'))
    );
  return `<div class="table-scroll"><table class="company-table"><thead><tr>
  <th>${t('الشركة', 'Company')}</th><th>${t('القطاع', 'Sector')}</th><th>${t('صافي الأرباح', 'Net profit')} <small>(${money()})</small></th>
  <th>${t('التغيّر السنوي', 'YoY change')}</th><th>${t('الأداء ربع السنوي', 'Quarterly trend')}</th><th>${t('متابعة', 'Follow')}</th>
  </tr></thead><tbody>${list
    .map(
      (c) => `<tr data-company="${c.id}">
    <td><a href="#company/${c.id}">${miniCompany(c, 40)}</a></td>
    <td><span class="tag">${sector(c)}</span></td>
    <td><b class="${val(c) < 0 ? 'rose' : ''}">${fmt(val(c), 2)}</b></td><td>${badge(change(c))}</td><td>${sparkline(c)}</td><td>${star(c)}</td>
  </tr>`
    )
    .join('')}</tbody></table></div>`;
}
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[أآإ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[\u064b-\u065f]/g, '')
    .trim();
const matches = (c, s) =>
  normalize([c.ar, c.en, c.ticker, c.sectorAr, c.sectorEn].join(' ')).includes(normalize(s));
function directoryList(fav = page === 'watch') {
  const list = companies.filter(
    (c) =>
      (!fav || watch.has(c.id)) &&
      (fav || sectorFilter === 'all' || c.sectorEn === sectorFilter) &&
      matches(c, companyQuery)
  );
  return list.sort(
    sortBy === 'name'
      ? (a, b) => nameOf(a).localeCompare(nameOf(b), t('ar', 'en'))
      : sortBy === 'growth'
        ? (a, b) => (change(b) ?? -Infinity) - (change(a) ?? -Infinity)
        : (a, b) => val(b) - val(a)
  );
}
function directory(fav = false) {
  return (
    pageHead(
      fav ? t('قائمة المتابعة', 'Watchlist') : t('دليل الشركات', 'Companies'),
      fav
        ? t('الشركات التي تتابعها على هذا الجهاز', 'Companies you follow on this device')
        : t(
            'استكشف نتائج الشركات حسب القطاع والفترة المالية',
            'Explore business results by sector and reporting period'
          ),
      picker()
    ) +
    `<section class="panel"><div class="filter-bar"><label class="filter-search">${icon('search', 18)}<input id="firm-query" type="search" aria-label="${t('اسم الشركة أو رمزها', 'Company or ticker')}" placeholder="${t('اسم الشركة أو رمزها', 'Company or ticker')}" value="${esc(companyQuery)}"></label>
    ${fav ? titleLink('companies', t('إدارة المتابعة', 'Manage list')) : select('sector', [['all', t('كل القطاعات', 'All sectors')], ...groups().map((g) => [g, sector(sectorGroup(g)[0])])], sectorFilter, 'list-filter', t('القطاع', 'Sector'))}
    ${select(
      'sort',
      [
        ['size', t('الأعلى ربحاً', 'Highest profit')],
        ['growth', t('الأعلى نمواً', 'Highest growth')],
        ['name', t('حسب الاسم', 'By name')],
      ],
      sortBy,
      'arrow-down-wide-narrow',
      t('ترتيب', 'Sort')
    )}</div>
    <div class="directory-mobile-label">${t('صافي الربح بمليون د.ك والتغيّر السنوي', 'Net profit in KWD millions and YoY change')}</div><div id="company-rows">${fav && !watch.size ? empty(t('قائمتك فارغة', 'Your list is empty'), titleLink('companies', t('اختيار الشركات', 'Choose companies'))) : companyRows(directoryList(fav))}</div></section>
    <div class="line-note">${icon('info', 16)}${t('صافي الأرباح بمليون د.ك، والتغيّر السنوي مقارنة بالفترة نفسها من 2025.', 'Net profit in KWD millions. Changes compare the same period of 2025.')}</div>
    <a class="btn primary" href="#compare">${icon('columns-2', 17)} ${t('مقارنة الشركات', 'Compare companies')}</a>`
  );
}
function companyPage(c) {
  const p = c.profits[period];
  return `<div class="back">${titleLink('companies', t('دليل الشركات', 'Companies'))}</div>
  <section class="panel company-heading"><div class="company-identity">${logo(c, 62)}<div><h1>${nameOf(c)}</h1><p><bdi dir="ltr">${c.ticker}</bdi> · ${sector(c)} · ${t('صافي الأرباح', 'Net profit')}</p></div>${star(c)}</div>
  <div class="inline">${picker()}<a class="primary btn" href="#compare/${c.id}/${c.id === 'nbk' ? 'kfh' : 'nbk'}">${icon('columns-2', 17)} ${t('مقارنة', 'Compare')}</a></div></section>
  <section class="panel fact-strip">
    <div><p>${periodName()}</p><strong class="${p.current < 0 ? 'rose' : ''}">${fmt(p.current, 2)} <small>${money()}</small></strong></div>
    <div><p>${comparisonPeriod()}</p><strong class="${p.previous < 0 ? 'rose' : ''}">${fmt(p.previous, 2)} <small>${money()}</small></strong></div>
    <div><p>${t('التغيّر السنوي', 'YoY change')}</p><strong>${badge(change(c))}</strong></div>
    <div>${out(p.url, t('فتح المصدر', 'View source'), 'btn')}</div></section>
  <div class="dashboard-grid">${profitGraph([c], false)}<section class="panel"><div class="panel-top"><h2>${t('تقارير الشركة', 'Company reports')}</h2></div>
  ${reportsList(
    documentsData()
      .filter((d) => d.company.id === c.id && d.id !== 'asset')
      .slice(0, 4),
    true
  )}</section></div>
  ${c.id === 'mabanee' ? `<a href="#assets" class="cover-link panel"><img src="assets/avenues.jpg" alt=""><span>${t('استكشف أصول المباني ومشاريعها', 'Explore Mabanee assets and projects')}</span>${arrow()}</a>` : ''}`;
}
function sectors() {
  const total = sum(companies);
  return (
    pageHead(
      t('القطاعات', 'Sectors'),
      t(
        'حصة كل قطاع من أرباح الشركات المشمولة في أطلس فقط',
        'Share of profit within Atlas coverage only'
      ),
      picker()
    ) +
    `<div class="sector-layout">${groups()
      .map((g) => sectorGroup(g))
      .sort((a, b) => sum(b) - sum(a))
      .map((list, i) => {
        const value = sum(list),
          pct = total ? (value / total) * 100 : 0;
        return `<section class="panel sector"><div class="panel-top"><h2>${icon({ nbk: 'landmark', kfh: 'landmark', zain: 'radio-tower', mabanee: 'building-2', jazeera: 'plane' }[list[0].id], 21)}${sector(list[0])}</h2>${badge(growth(value, sum(list, 'previous')))}</div>
    <div class="sector-data"><div class="stat ${value < 0 ? 'rose' : ''}">${fmt(value, 2)} <small>${money()}</small></div><bdi dir="ltr" class="${pct < 0 ? 'rose' : ''}">${num(pct)}%</bdi></div><div class="track"><i class="${pct < 0 ? 'negative-share' : ''}" style="width:${Math.abs(pct)}%"></i></div>
    <div class="sector-companies">${list.map((c) => `<a href="#company/${c.id}">${logo(c, 28)} ${nameOf(c)}</a>`).join('')}</div></section>`;
      })
      .join('')}</div>
  <div class="line-note">${icon('info', 16)}${t('نسبة التغيّر بجانب اسم القطاع تقارن أرباح الشركات نفسها بالفترة المماثلة من 2025.', 'The change beside each sector compares the same firms with the corresponding period of 2025.')}</div>`
  );
}
function compare() {
  const list = compareIds.map(get);
  const values = list.flatMap((c) => [val(c), val(c, 'previous')]).filter((v) => v != null);
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  // A shared zero line keeps gain and loss lengths proportional. Labels sit
  // in a separate fixed gutter so the largest value always remains visible.
  const span = high - low || 1,
    origin = (-low / span) * 100;
  const col = (c, i) => `<div class="compare-choice">${logo(c, 37)}${select(
    'compare' + i,
    companies.filter((a) => a === c || !list.includes(a)).map((a) => [a.id, nameOf(a)]),
    c.id,
    '',
    t('اختيار الشركة', 'Choose company') + ' ' + (i + 1)
  )}
  ${list.length > 2 ? icoBtn('remove:' + i, 'x', t('إزالة', 'Remove') + ' ' + nameOf(c)) : ''}</div>`;
  const bar = (x, label) => `<div class="bar"><small>${label}</small><span class="bar-scale" dir="ltr">
    ${x == null ? '' : `<i class="${x < 0 ? 'loss' : ''}" style="left:${Math.min(origin, ((x - low) * 100) / span)}%;width:${(Math.abs(x) * 100) / span}%"></i>`}</span>
    <b class="${x < 0 ? 'rose' : ''}">${fmt(x, 2)}</b></div>`;
  const rows = [
    [t('القطاع', 'Sector'), sector],
    [periodName(), (c) => fmt(val(c), 2)],
    [comparisonPeriod(), (c) => fmt(val(c, 'previous'), 2)],
    [t('الفرق', 'Difference'), (c) => signed(difference(c))],
    [t('التغيّر السنوي', 'YoY change'), (c) => badge(change(c))],
    [t('المصدر', 'Source'), (c) => out(c.profits[period].url, t('التقرير', 'Report'))],
  ];
  return (
    pageHead(
      t('مقارنة الشركات', 'Compare companies'),
      t(
        'قارن نتائج شركتين أو ثلاث خلال الفترة نفسها',
        'Review two or three companies over the same reporting period'
      ),
      picker()
    ) +
    `<section class="panel compare" style="--origin:${origin}%"><div class="filter-bar">${list.map(col).join('')}${list.length < 3 ? action('add', icon('plus', 17) + t('إضافة شركة', 'Add company'), 'btn dashed') : ''}</div>
  <div class="panel-top"><h2>${t('صافي الأرباح', 'Net profit')} <small>(${money()})</small></h2><div class="key"><span>${periodName()}</span><span>${comparisonPeriod()}</span></div></div>
  ${list.map((c) => `<div class="bar-row"><a href="#company/${c.id}">${miniCompany(c, 37)}</a><div>${bar(val(c), '2026')}${bar(val(c, 'previous'), '2025')}</div></div>`).join('')}
  <div class="table-scroll"><table><thead><tr><th scope="col">${t('المؤشر', 'Metric')}</th>${list.map((c) => `<th scope="col"><span>${nameOf(c)}</span><bdi>${c.ticker}</bdi></th>`).join('')}</tr></thead>
    <tbody>${rows.map(([k, f]) => `<tr><td>${k}</td>${list.map((c) => `<td>${f(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div></section><div class="line-note">${icon('info', 16)} ${low < 0 ? t('القيم بمليون د.ك. تقع الخسائر على يسار خط الصفر وتظهر بإشارة سالبة.', 'Amounts in KWD millions. Losses appear left of zero with a minus sign.') : t('صافي الأرباح والفرق بمليون د.ك. يُحسب التغيّر السنوي مقارنةً بالفترة نفسها من 2025.', 'Net profit and differences in KWD millions. Changes compare the same period in 2025.')}</div>`
  );
}
function documentsData() {
  const docs = [];
  for (const p of financePeriods.slice().reverse())
    for (const company of sortedByProfit(companies)) {
      const rec = company.profits[p];
      if (rec)
        docs.push({
          company,
          year: '2026',
          id: p,
          url: rec.url,
          title: t('النتائج المالية', 'Financial results'),
          label: periodName(p),
        });
    }
  for (const company of companies)
    if (company.fy25)
      docs.push({
        company,
        year: '2025',
        id: 'fy25',
        url: company.fy25.url,
        title: t('النتائج السنوية', 'Annual results'),
        label: t('السنة المالية 2025', 'FY 2025'),
      });
  for (const p of [...periods].reverse())
    docs.push({
      company: get('mabanee'),
      year: p.date.slice(0, 4),
      id: 'asset',
      url: p.url,
      title: t('عرض المستثمرين', 'Investor presentation'),
      label: nameOf(p),
    });
  return docs;
}
function reportsList(list, compact = false) {
  return `<div class="reports ${compact ? 'compact' : ''}">${
    list
      .map(
        (d) => `<a href="${esc(d.url)}" class="report" target="_blank" rel="noopener noreferrer">
    ${logo(d.company, 35)}<div><strong>${nameOf(d.company)}</strong><small>${d.title}</small></div>
    <span>${d.label}</span>${compact ? '' : `<i>${t('فتح المصدر', 'Open source')}</i>`}${icon('external-link', 16)}
    </a>`
      )
      .join('') ||
    empty(
      t('لا توجد تقارير لهذه الفترة', 'No matching reports'),
      action('clearReport', t('عرض الكل', 'Show all'))
    )
  }</div>`;
}
function reportItems() {
  return documentsData().filter(
    (d) =>
      (reportFilter === 'all' || d.company.id === reportFilter) &&
      (reportYear === 'all' || d.year === reportYear)
  );
}
function library() {
  const docs = reportItems();
  return (
    pageHead(
      t('مكتبة التقارير', 'Report library'),
      t(
        'النتائج المالية وعروض المستثمرين من مصادر الشركات',
        'Financial results and investor presentations from corporate sources'
      )
    ) +
    `<section class="panel"><div class="filter-bar">${select('reportFirm', [['all', t('كل الشركات', 'All companies')], ...companies.map((c) => [c.id, nameOf(c)])], reportFilter, 'building-2', t('تصفية حسب الشركة', 'Filter by company'))}
    ${select(
      'year',
      [
        ['all', t('كل السنوات', 'All years')],
        ['2026', '2026'],
        ['2025', '2025'],
      ],
      reportYear,
      'calendar-days',
      t('السنة', 'Year')
    )}
    <b class="record-count">${t('عدد النتائج', 'Results')} ${docs.length}</b></div>${reportsList(docs)}</section>`
  );
}
function progress(p) {
  return `<div class="progress"><div><strong>${nameOf(p)}</strong><bdi dir="ltr">${p.progress}%</bdi></div><div class="track"><i style="width:${p.progress}%"></i></div></div>`;
}
function assetsPage() {
  const c = selectedAsset,
    active = assetTab === 'current',
    mall = c.type === 'mall';
  return (
    pageHead(
      t('الأصول والمشاريع', 'Assets & projects'),
      t('محفظة المباني · إفصاح الربع الثالث 2026', 'Mabanee portfolio · Q3 2026 disclosure'),
      `<a href="#company/mabanee" class="btn">${logo(get('mabanee'), 23)} ${t('ملف المباني', 'Mabanee profile')}${arrow()}</a>`
    ) +
    `<div class="tabs"><a ${active ? 'aria-current="page"' : ''} class="${active ? 'active' : ''}" href="#assets">${t('أصول قائمة', 'Operating assets')} <i>${assets.length}</i></a><a ${!active ? 'aria-current="page"' : ''} class="${!active ? 'active' : ''}" href="#assets/projects">${t('قيد التطوير', 'In development')} <i>${projects.length}</i></a></div>` +
    (active
      ? `<div class="asset-hero panel">${c === assets[0] ? `<img src="assets/avenues.jpg" alt="${nameOf(c)}">` : `<div class="arch">${icon(mall ? 'store' : 'hotel', 68)}<span>${t(c.country === 'KW' ? 'الكويت' : 'البحرين', c.country === 'KW' ? 'Kuwait' : 'Bahrain')}</span></div>`}
    <div><div class="panel-top">${select(
      'asset',
      assets.map((a) => [a.id, nameOf(a)]),
      c.id,
      'building-2',
      t('اختر الأصل', 'Choose asset')
    )}${out(periods[6].url + '#page=' + c.pages[6], t('المصدر', 'Source'))}</div>
    <div class="stat"><bdi dir="ltr">${c.occupancy[6] == null ? '—' : c.occupancy[6] + '%'}</bdi> <small>${t('نسبة الإشغال', 'Occupancy')}</small></div>
    <div class="line">${mall ? t('المساحة التأجيرية', 'Leasable area') : t('مساحة البناء', 'Built area')} <bdi>${num(c.area, 0)} ${t('م²', 'm²')}</bdi></div>
    <div class="line">${mall ? t('الوحدات التجارية', 'Retail units') : t('الغرف الفندقية', 'Hotel rooms')} <bdi dir="ltr">${num(c.units, 0)}${c.plus ? '+' : ''}</bdi></div></div></div>
    <div class="dashboard-grid"><section class="panel graph-card"><div class="panel-top"><div><h2>${t('تطوّر نسبة الإشغال', 'Occupancy trend')}</h2><p>${t('حسب إفصاحات المباني', 'As reported by Mabanee')}</p></div>${icoBtn('chartType', chartType === 'area' ? 'chart-column' : 'chart-spline', t('تغيير الرسم', 'Switch chart'), 'type-btn')}</div>
      ${chart(
        c.occupancy,
        periods.map((p, i) => `Q${(i % 4) + 1} ${25 + Math.floor(i / 4)}`),
        '%',
        chartType
      )}</section>
    <section class="panel asset-history"><h2>${t('أرقام الإشغال ومصادرها', 'Occupancy & sources')}</h2>${periods
      .map((p, i) =>
        out(
          p.url + '#page=' + c.pages[i],
          `<span>${nameOf(p)}</span><bdi>${c.occupancy[i] == null ? '—' : c.occupancy[i] + '%'}</bdi>`,
          'history-link'
        )
      )
      .reverse()
      .join('')}</section></div>
    <div class="line-note">${icon('info', 16)} ${c.id === 'avenues-bh' ? t('تخص نسبة الربع الأول 2025 مساحة أصغر قبل التوسّع. الشرطة تعني عدم نشر نسبة إجمالية.', 'Q1 2025 covers a smaller area before expansion. Dashes indicate no published aggregate.') : mall ? t('علامة + تشير إلى حد أدنى منشور لعدد الوحدات.', 'A plus sign marks a published lower bound.') : t('تشير التواريخ إلى الإفصاحات. يغطي إشغال الفندق في إفصاح يونيو 2025 الربع الثاني وحده، وفي إفصاح سبتمبر 2025 أول تسعة أشهر.', 'Dates refer to disclosures. The June 2025 hotel occupancy figure covers Q2 alone. The September 2025 figure covers nine months.')}</div>`
      : `<section class="panel project-list">${projects
          .map(
            (p) => `<div class="proj">${icon('construction', 23)}${progress(p)}
    <div><small>${t('الدولة', 'Country')}</small>${p.country === 'KW' ? t('الكويت', 'Kuwait') : t('السعودية', 'Saudi Arabia')}</div>
    <div><small>${t('الافتتاح المتوقع', 'Expected opening')}</small>${t(p.openingAr, p.openingEn)}</div>
    ${out(periods[6].url + '#page=' + p.page, t('ص. ', 'p. ') + p.page)}</div>`
          )
          .join(
            ''
          )}</section><div class="line-note">${icon('info', 16)}${t('نسب الإنجاز ومواعيد الافتتاح التقديرية كما وردت في تقرير الربع الثالث 2026.', 'Progress and expected openings as stated in the Q3 2026 report.')}</div>`)
  );
}
