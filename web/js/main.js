'use strict';
const modal = $('#dialog');
function render() {
  document.documentElement.lang = t('ar', 'en');
  document.documentElement.dir = t('rtl', 'ltr');
  document.title =
    (page === 'company' ? nameOf(get(sub)) : navItems().find(([k]) => k === page)[2]) +
    ' | ' +
    t('أطلس الشركات الكويتية', 'Kuwait Company Atlas');
  const display = {
    home,
    companies: directory,
    sectors,
    assets: assetsPage,
    company: () => companyPage(get(sub)),
    compare,
    reports: library,
    watch: () => directory(true),
    brief,
  };
  $('#app').innerHTML =
    `<a href="#contents" class="skip">${t('انتقل للمحتوى', 'Skip to content')}</a>${sidebar()}<div class="workspace">${header()}<main tabindex="-1" id="contents" data-page="${page}">${display[page]()}${footer()}</main></div>`;
  enhancePage();
}
function route() {
  if (modal.open) modal.close();
  document.body.classList.remove('menu-open');
  const [path, ...args] = location.hash.slice(1).split('/');
  page = routes.includes(path) ? path : 'home';
  sub = args[0];
  if (page === 'company' && !get(sub)) page = 'companies';
  if (page === 'assets') {
    assetTab = sub === 'projects' ? 'projects' : 'current';
    selectedAsset = assets.find((a) => a.id === sub) || assets[0];
  }
  if (page === 'compare') {
    const picks = [...new Set(args.filter(get))].slice(0, 3);
    if (picks.length > 1) compareIds = picks;
  }
  companyQuery = '';
  sectorFilter = 'all';
  reportFilter = reportYear = 'all';
  render();
  window.scrollTo(0, 0);
}
function showDialog(title, body) {
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>${icoBtn('close', 'x', t('إغلاق', 'Close'))}</div><div class="modal-content">${body}</div>`;
  modal.setAttribute('aria-labelledby', 'modal-title');
  if (!modal.open) modal.showModal();
}
function searchResults(s = '') {
  const has = (v) => normalize(v).includes(normalize(s));
  const firms = companies.filter((c) => matches(c, s));
  const items = [
    ...firms.map((c) => [`company/${c.id}`, miniCompany(c), t('شركة', 'Company')]),
    ...assets
      .filter((a) => has(a.ar + a.en))
      .map((a) => [`assets/${a.id}`, nameOf(a), t('أصل', 'Asset')]),
    ...projects
      .filter((p) => has(p.ar + p.en))
      .map((p) => ['assets/projects/' + p.id, nameOf(p), t('مشروع', 'Project')]),
  ];
  const reports = documentsData().filter((d) =>
    has(`${d.title} ${d.company.ar} ${d.company.en} ${d.company.ticker} ${d.label}`)
  );
  return (
    items
      .map(
        ([k, text, type]) => `<a href="#${k}" class="result">${text}<small>${type}</small>${arrow()}</a>`
      )
      .join('') +
      reports
        .slice(0, 8)
        .map((d) => out(d.url, `${d.title} · ${nameOf(d.company)}<small>${d.label}</small>`, 'result'))
        .join('') || empty(t('لا توجد نتائج مطابقة', 'No matching results'))
  );
}
function searchDialog() {
  showDialog(
    t('البحث في أطلس', 'Search Atlas'),
    `<label class="filter-search">${icon('search')}<input id="query" type="search" placeholder="${t('اسم الشركة، الرمز، الأصل أو التقرير', 'Company, ticker, asset or report')}"></label><div id="matches">${searchResults()}</div>`
  );
  $('#query').focus();
}
function alerts() {
  seen = true;
  save('seen', true);
  $('.bell').classList.remove('unseen');
  const list = sortedByProfit(companies.filter((c) => watch.has(c.id)));
  showDialog(
    t('أبرز تغيّرات قائمتك', 'Watchlist highlights'),
    `<p>${periodName()} · ${t('مقارنة بالفترة المماثلة', 'Year-on-year')}</p>` +
      (list
        .map(
          (c) =>
            `<a class="result" href="#company/${c.id}">${miniCompany(c)}<small>${badge(change(c))}</small>${arrow()}</a>`
        )
        .join('') || titleLink('companies', t('اختيار الشركات', 'Choose companies')))
  );
}
function about() {
  showDialog(
    t('عن أطلس', 'About Atlas'),
    `<div class="about-copy"><p>${t('أطلس منصة مستقلة لاستكشاف أداء الشركات الكويتية. تغطي البيانات التاريخية خمس شركات حتى سبتمبر 2026. النتائج تخص الشركات المشمولة فقط.', 'Atlas is an independent interface for exploring Kuwaiti companies. Historical data covers five companies through September 2026. Results refer only to these companies.')}</p><p>${t('المتابعة واللغة محفوظتان في هذا المتصفح فقط. تحتاج اتصالاً بالإنترنت لفتح المصادر.', 'Your watchlist and language are stored in this browser only. Source links require an internet connection.')}</p>
  ${action('method', icon('calculator') + t('طريقة احتساب الأرقام', 'Financial methodology'), 'btn')}
  <p>${out(publicApp + 'classic.html?lang=' + t('ar', 'en'), t('لوحة الأفنيوز الأصلية', 'Classic Avenues dashboard'))} · ${out('https://github.com/Mubalshammari/kuwait-company-atlas', 'GitHub')}</p>
  <p>${t('الرسوم المعمارية توضيحية ومنشأة بالذكاء الاصطناعي.', 'Architectural illustrations were created with generative AI.')}</p>
  <p>${t('تطوير مبارك الشمري. شعارات الشركات ملك لأصحابها. صورة الأفنيوز بعدسة ثنيان المزيّد.', 'Built by Mubarak Alshammari. Company logos belong to their respective owners. The Avenues photo by Thunayan Almazyad.')}</p>
  ${out('https://commons.wikimedia.org/wiki/File:2ndave.jpg', t('الصورة الأصلية', 'Original image'))} · ${out('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}
  </div>`
  );
}
function method() {
  showDialog(
    t('طريقة احتساب الأرقام', 'How figures are calculated'),
    `<div class="about-copy">
    <p>${t('تعرض البطاقات صافي الربح العائد لمساهمي الشركة الأم بالمليون دينار كويتي منذ بداية السنة حتى نهاية الفترة المختارة. الإجمالي هو مجموع الشركات الخمس فقط.', 'Cards show year-to-date net profit attributable to parent company shareholders, in millions of Kuwaiti dinars. Totals cover the five companies only.')}</p>
    <p>${t('نحسب التغيّر السنوي من الفرق بين الفترتين مقسوماً على نتيجة الفترة المماثلة في 2025. نقرّب الأرقام بعد الحساب.', 'Annual growth is the difference divided by profit for the equivalent 2025 period. Rounding is applied after calculation.')}</p>
    <p>${t('يعرض الرسم أرباح كل ربع منفرداً بطرح الفترة التراكمية السابقة. الربع الرابع 2025 تقديري، محسوب بطرح التسعة أشهر من السنة الكاملة. تشمل أرقام زين المقارنة تعديلات معيار IAS 29، لذلك قد تختلف النتائج المشتقّة عن الأرقام المنشورة سابقاً.', 'Quarterly charts subtract the previous cumulative period. Q4 2025 is estimated as the annual total less nine months. Zain’s comparatives include IAS 29 restatements, so derived values can differ from earlier releases.')}</p>
    ${titleLink('reports', t('مراجعة المصادر', 'Browse sources'))}</div>`
  );
}
function exportDialog() {
  showDialog(
    t('تصدير', 'Export'),
    `${action('print', icon('printer') + t('طباعة الصفحة أو حفظها PDF', 'Print this page or save as PDF'), 'result')}
  ${action('csv', icon('sheet') + t('تنزيل البيانات بصيغة CSV', 'Download data as CSV'), 'result')}
  ${['company', 'compare', 'assets', 'sectors', 'home'].includes(page) ? action('share', icon('share-2') + t('نسخ رابط العرض', 'Copy view link'), 'result') : ''}
  <p>${page === 'assets' ? t('بيانات الأصول أو المشاريع المعروضة', 'Current assets or projects') : page === 'reports' ? t('التقارير المعروضة', 'Visible reports') : periodName() + ' · ' + money()}</p>`
  );
}
function downloadCSV() {
  let records;
  if (page === 'reports') {
    records = [
      [t('الشركة', 'Company'), t('التقرير', 'Report'), t('الفترة', 'Period'), 'URL'],
      ...reportItems().map((d) => [nameOf(d.company), d.title, d.label, d.url]),
    ];
  } else if (page === 'assets') {
    const c = selectedAsset;
    records =
      assetTab === 'projects'
        ? [
            [
              t('المشروع', 'Project'),
              t('الإنجاز %', 'Progress %'),
              t('الافتتاح المتوقع', 'Expected opening'),
              'URL',
            ],
            ...projects.map((p) => [
              nameOf(p),
              p.progress,
              t(p.openingAr, p.openingEn),
              periods[6].url + '#page=' + p.page,
            ]),
          ]
        : [
            [t('الأصل', 'Asset'), t('الفترة', 'Period'), t('الإشغال %', 'Occupancy %'), 'URL'],
            ...periods.map((p, i) => [
              nameOf(c),
              p.date,
              c.occupancy[i] ?? '',
              p.url + '#page=' + c.pages[i],
            ]),
          ];
  } else {
    const list =
      page === 'company'
        ? [get(sub)]
        : page === 'compare'
          ? compareIds.map(get)
          : page === 'brief'
            ? briefList()
            : ['companies', 'watch'].includes(page)
              ? directoryList()
              : companies;
    records = [
      [
        t('الرمز', 'Ticker'),
        t('الشركة', 'Company'),
        t('القطاع', 'Sector'),
        periodName() + ' (KWD M)',
        '2025 (KWD M)',
        t('التغيّر السنوي %', 'YoY %'),
        'URL',
      ],
      ...list.map((c) => [
        c.ticker,
        nameOf(c),
        sector(c),
        val(c),
        val(c, 'previous'),
        change(c)?.toFixed(2),
        c.profits[period].url,
      ]),
    ];
  }
  const blob = new Blob(
    [
      '\ufeff',
      records
        .map((row) => row.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
        .join('\r\n'),
    ],
    { type: 'text/csv;charset=utf-8' }
  );
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Atlas-${page}-${page === 'assets' ? 'Q3-2026' : period}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function setPicks(ids) {
  compareIds = ids;
  history.replaceState(null, '', '#compare/' + ids.join('/'));
  render();
}
function handle(actionName) {
  const [key, arg] = actionName.split(':');
  if (key !== 'menu') document.body.classList.remove('menu-open');
  switch (key) {
    case 'about':
      about();
      break;
    case 'method':
      method();
      break;
    case 'export':
      exportDialog();
      break;
    case 'print':
      modal.close();
      window.print();
      break;
    case 'share':
      copyViewURL();
      break;
    case 'csv':
      modal.close();
      downloadCSV();
      break;
    case 'search':
      searchDialog();
      break;
    case 'alerts':
      alerts();
      break;
    case 'profile':
      showDialog(
        t('مساحة العمل', 'Workspace'),
        `<p>${t('تُحفظ قائمتك ولغتك في هذا المتصفح.', 'This browser stores your watchlist and language.')}</p>
        <a class="result" href="#watch">${icon('star')}${t('قائمة المتابعة', 'Watchlist')} (${watch.size})</a>
        <a class="result" href="#brief">${icon('presentation')}${t('موجز الإدارة', 'Executive brief')}</a>
        ${action('lang', icon('globe') + t('English', 'العربية'), 'result')}${action('about', icon('info') + t('مصادر البيانات', 'Data sources'), 'result')}`
      );
      break;
    case 'lang':
      modal.close();
      ar = !ar;
      save('ar', ar);
      updatePreferencesURL();
      render();
      break;
    case 'menu':
      document.body.classList.toggle('menu-open');
      break;
    case 'close':
      modal.close();
      break;
    case 'star':
      if (watch.has(arg)) watch.delete(arg);
      else watch.add(arg);
      save('watch', [...watch]);
      render();
      toast(
        watch.has(arg)
          ? t('تمت الإضافة لقائمة المتابعة', 'Added to watchlist')
          : t('تمت الإزالة من القائمة', 'Removed from watchlist')
      );
      break;
    case 'clearFilter':
      sectorFilter = 'all';
      companyQuery = '';
      render();
      break;
    case 'clearReport':
      reportFilter = reportYear = 'all';
      render();
      break;
    case 'chartType':
      chartType = chartType === 'area' ? 'bars' : 'area';
      render();
      break;
    case 'remove':
      setPicks(compareIds.filter((_, i) => i !== +arg));
      break;
    case 'add':
      setPicks([...compareIds, companies.find((c) => !compareIds.includes(c.id)).id]);
      break;
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    if (a.classList.contains('skip')) {
      e.preventDefault();
      $('#contents').focus();
      return;
    }
    document.body.classList.remove('menu-open');
    if (modal.open) modal.close();
    if (a.hash === location.hash) {
      e.preventDefault();
      route();
    }
    return;
  }
  if (e.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      modal.close();
  }
  const button = e.target.closest('[data-do]');
  if (button) {
    handle(button.dataset.do);
    return;
  }
  const row = e.target.closest('[data-company]');
  if (row) location.hash = 'company/' + row.dataset.company;
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'query') $('#matches').innerHTML = searchResults(e.target.value);
  if (e.target.id === 'firm-query') {
    companyQuery = e.target.value;
    $('#company-rows').innerHTML = companyRows(directoryList());
  }
});
document.addEventListener('change', (e) => {
  const k = e.target.dataset.select,
    v = e.target.value;
  if (!k) return;
  if (k.startsWith('compare')) return setPicks(compareIds.map((id, i) => (i === +k.at(-1) ? v : id)));
  switch (k) {
    case 'period':
      period = v;
      updatePreferencesURL();
      break;
    case 'start':
    case 'end':
      changeAssetPeriod(k, v);
      return;
    case 'chartFirm':
      chartFirm = v;
      break;
    case 'sort':
      sortBy = v;
      break;
    case 'reportFirm':
      reportFilter = v;
      break;
    case 'year':
      reportYear = v;
      break;
    case 'sector':
      sectorFilter = v;
      break;
    case 'asset':
      location.hash = 'assets/' + v;
      return;
  }
  render();
});
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
    e.preventDefault();
    searchDialog();
  }
  if (e.key === 'Escape') document.body.classList.remove('menu-open');
  if (e.key === 'Enter' && e.target.id === 'query') $('#matches a')?.click();
});
window.addEventListener('hashchange', route);
route();
