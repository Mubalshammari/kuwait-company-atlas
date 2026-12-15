'use strict';
const { assets, projects, periods } = window.ATLAS;
const companies = window.ATLAS_COMPANIES;
const get = (id) => companies.find((c) => c.id === id);
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const read = (k, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('atlas2:' + k)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (k, value) => {
  try {
    localStorage.setItem('atlas2:' + k, JSON.stringify(value));
  } catch {}
};
let ar = read('ar', true);
const storedWatch = read('watch', null);
let watch = new Set((Array.isArray(storedWatch) ? storedWatch : companies.map((c) => c.id)).filter(get));
let period = 'm9',
  chartType = 'area',
  chartFirm = 'all',
  reportFilter = 'all',
  reportYear = 'all';
let sectorFilter = 'all',
  sortBy = 'size',
  companyQuery = '',
  assetTab = 'current',
  selectedAsset = assets[0];
let page,
  sub,
  compareIds = ['nbk', 'kfh'],
  seen = read('seen', false);
let noticeTimer;
const routes = [
  'home',
  'companies',
  'sectors',
  'assets',
  'compare',
  'reports',
  'watch',
  'brief',
  'company',
];
const financePeriods = ['q1', 'h1', 'm9'];
const t = (a, b) => (ar ? a : b);
const nameOf = (o) => t(o.ar, o.en);
const sector = (c) => t(c.sectorAr, c.sectorEn);
const periodName = (p = period) =>
  ({
    q1: t('الربع الأول 2026', 'Q1 2026'),
    h1: t('النصف الأول 2026', 'H1 2026'),
    m9: t('أول 9 أشهر من 2026', '9M 2026'),
  })[p];
const comparisonPeriod = () => periodName().replace('2026', '2025');
const money = () => t('مليون د.ك', 'KWD M');
const num = (n, d = 1) =>
  n == null ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const fmt = (n, d = 1) => `<bdi dir="ltr">${num(n, d)}</bdi>`;
const val = (c, k = 'current', p = period) => c.profits[p]?.[k] ?? null;
const sum = (list, k = 'current', p = period) => list.reduce((n, c) => n + (val(c, k, p) ?? 0), 0);
const growth = (a, b) => (b > 0 && a != null ? ((a - b) / b) * 100 : null);
const change = (c) => growth(val(c), val(c, 'previous'));
const groups = () => [...new Set(companies.map((c) => c.sectorEn))];
const sectorGroup = (code) => companies.filter((c) => c.sectorEn === code);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]
  );
const icon = (id, size = 19, cls = '') =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="ico ${cls}" width="${size}" height="${size}">${window.ICONS[id] ?? ''}</svg>`;
const arrow = () => icon(t('arrow-left', 'arrow-right'), 16);
const logo = (c, size = 37) =>
  `<img class="company-logo ${c.id}" src="assets/brands/${c.id === 'jazeera' ? 'jazeera-app.webp' : c.id + '.png'}" width="${size}" height="${size}" alt="">`;
const miniCompany = (c, size = 37) =>
  `<span class="firm">${logo(c, size)}<span><strong>${nameOf(c)}</strong><small dir="ltr">${c.ticker}</small></span></span>`;
const out = (url, label, cls = 'text-link') =>
  `<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${label}${icon('external-link', 14)}</a>`;
const action = (a, label, cls = 'btn', more = '') =>
  `<button type="button" class="${cls}" data-do="${a}" ${more}>${label}</button>`;
const icoBtn = (a, ic, title, cls = 'icon-btn', size = 20) =>
  action(a, icon(ic, size), cls, `title="${title}" aria-label="${title}"`);
const badge = (x, cls = '') =>
  x == null
    ? '—'
    : `<span class="delta ${x > 0 ? 'up' : x < 0 ? 'down' : 'flat'} ${cls}" dir="ltr" role="img" aria-label="${num(x)}%" title="${t('التغيّر السنوي', 'Year-on-year change')} ${num(x)}%">${icon(x > 0 ? 'arrow-up-right' : x < 0 ? 'arrow-down-right' : 'minus', 15)}${num(Math.abs(x))}%</span>`;
// The visible choice can wrap without clipping. The full native select stays
// over it so touch screens, keyboards and screen readers use the platform UI.
function select(id, opts, v, ic = '', label = '') {
  const choice = opts.find(([key]) => key === v) || opts[0];
  return `<label class="select">${ic ? icon(ic, 17) : ''}
    <span aria-hidden="true" class="choice">${esc(choice[1])}</span>
    <select aria-label="${esc(label || id)}" data-select="${id}">${opts.map(([key, value]) => `<option value="${esc(key)}" ${key === v ? 'selected' : ''}>${esc(value)}</option>`).join('')}</select>
    ${icon('chevron-down', 15)}</label>`;
}
const picker = () =>
  select(
    'period',
    financePeriods
      .slice()
      .reverse()
      .map((p) => [p, periodName(p)]),
    period,
    'calendar-days',
    t('فترة التقرير', 'Reporting period')
  );
const star = (c) =>
  icoBtn(
    'star:' + c.id,
    'star',
    watch.has(c.id)
      ? t(`إزالة ${esc(c.ar)} من المتابعة`, `Unfollow ${esc(c.en)}`)
      : t(`متابعة ${esc(c.ar)}`, `Follow ${esc(c.en)}`),
    'icon-btn star ' + (watch.has(c.id) ? 'selected' : ''),
    19
  );
const titleLink = (hash, text) => `<a href="#${hash}" class="text-link">${text}${arrow()}</a>`;
const pageHead = (title, desc, extra = '') =>
  `<div class="page-head"><div><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;
const empty = (text, buttons = '') =>
  `<div class="empty">${icon('folder-search', 36)}<p>${text}</p>${buttons}</div>`;
function navItems() {
  return [
    ['home', 'layout-dashboard', t('نظرة عامة', 'Overview')],
    ['companies', 'building-2', t('دليل الشركات', 'Companies')],
    ['sectors', 'chart-pie', t('القطاعات', 'Sectors')],
    ['assets', 'landmark', t('الأصول والمشاريع', 'Assets & projects')],
    ['compare', 'columns-2', t('مقارنة الشركات', 'Compare')],
    ['reports', 'files', t('مكتبة التقارير', 'Reports')],
    ['watch', 'star', t('قائمة المتابعة', 'Watchlist')],
    ['brief', 'presentation', t('موجز الإدارة', 'Executive brief')],
  ];
}
function sidebar() {
  const active = page === 'company' ? 'companies' : page;
  const renderItem = ([k, ic, title]) =>
    `<a class="nav-item ${active === k ? 'active' : ''}" ${active === k ? 'aria-current="page"' : ''} href="#${k}" title="${title}">${icon(ic, 20)}<span>${title}</span>${k === 'watch' ? `<i>${watch.size}</i>` : ''}</a>`;
  return `<div class="scrim" data-do="menu"></div>
  <aside id="sidebar" class="sidebar" aria-label="${t('القائمة الرئيسية', 'Main menu')}">
    ${icoBtn('menu:close', 'x', t('إغلاق القائمة', 'Close menu'), 'close-menu icon-btn')}
    <a class="brand" href="#home" aria-label="${t('أطلس الشركات الكويتية', 'Kuwait Company Atlas')}"><img src="assets/mark.svg" alt="" width="46" height="46"><span><b>${t('أطلس', 'ATLAS')}</b><em>KUWAIT COMPANY ATLAS</em></span></a>
    <nav><h4>${t('الاستكشاف', 'Explore')}</h4>${navItems().slice(0, 4).map(renderItem).join('')}
    <h4>${t('أدوات التحليل', 'Analysis')}</h4>${navItems().slice(4).map(renderItem).join('')}</nav>
    <div class="side-end">
    <div class="contours" aria-hidden="true"><svg viewBox="0 0 240 130" preserveAspectRatio="none">${Array.from({ length: 24 }, (_, i) => `<path d="M-20 ${40 + i * 5} C60 ${10 + i * 7} 120 ${182 - i * 4} 260 ${i * 6 - 8}"/>`).join('')}</svg></div>
    ${action('about', icon('info', 19) + `<span>${t('عن أطلس', 'About Atlas')}</span><i dir="ltr">${version}</i>`, 'nav-item about', `title="${t('عن أطلس', 'About Atlas')}"`)}
    ${action('profile', `<span class="avatar">${icon('layout-dashboard', 19)}</span><span>${t('مساحة العمل', 'Workspace')}<small>${t('محفوظة على الجهاز', 'Saved on device')}</small></span>${icon('chevrons-up-down', 16)}`, 'profile', `aria-label="${t('مساحة العمل', 'Workspace')}"`)}
    </div>
  </aside>`;
}
function themePicker() {
  const label = t('المظهر', 'Theme');
  const preference = document.documentElement.dataset.preference;
  const options = [
    ['system', t('حسب الجهاز', 'System')],
    ['light', t('فاتح', 'Light')],
    ['dark', t('داكن', 'Dark')],
  ];
  return `<span class="theme-picker" title="${label}">${select('theme', options, preference, preference, label)}</span>`;
}
function header() {
  return `<header class="top"><div>
    ${action('menu', icon('menu', 20), 'icon-btn menu', `aria-label="${t('القائمة', 'Navigation')}" aria-controls="sidebar" aria-expanded="false"`)}
    <a href="#home" class="small-brand" aria-label="${t('أطلس', 'Atlas')}"><img width="27" height="29" alt="" src="assets/mark.svg"><span>${t('أطلس', 'ATLAS')}</span></a>
    <button class="search-start" data-do="search" aria-label="${t('البحث', 'Search')}">${icon('search', 19)}<span>${t('ابحث', 'Search')}<em>${t(' عن شركة أو أصل أو تقرير', ' companies, assets or reports')}</em>…</span><kbd dir="ltr">Ctrl &nbsp;K</kbd></button>
    <div class="top-tools">
      ${themePicker()}
      ${action('lang', icon('globe', 18) + `<span>${t('English', 'العربية')}</span>`, 'lang')}
      <span class="rule"></span>
      ${icoBtn('alerts', 'bell', t('أبرز التغيّرات', 'Highlights'), 'icon-btn bell ' + (seen ? '' : 'unseen'), 20)}
      <span class="rule"></span>
      ${action('export', icon('download', 17) + `<span>${t('تصدير', 'Export')}</span>` + icon('chevron-down', 14), 'btn primary export', `aria-label="${t('تصدير', 'Export')}"`)}
    </div></div></header>`;
}
function footer() {
  return `<footer><span>${t('أطلس الشركات الكويتية', 'Kuwait Company Atlas')} <bdi>© 2026</bdi></span>
    ${action('about', `${icon('circle-help', 15)} ${t('نطاق البيانات ومصادرها', 'Coverage and sources')}`, 'muted-link')}</footer>`;
}
function toast(s) {
  $('#notice').innerHTML = icon('check', 18) + s;
  $('#notice').classList.add('open');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('#notice').classList.remove('open'), 2300);
}
