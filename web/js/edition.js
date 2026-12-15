'use strict';
const publicApp = 'https://mubalshammari.github.io/kuwait-company-atlas/';
const repository = 'https://github.com/Mubalshammari/kuwait-company-atlas';
const version = 'v2.1.0';
const releaseURL = `${repository}/releases/tag/${version}`;
const portableURL = `${repository}/releases/download/${version}/Kuwait-Company-Atlas-2.html`;
function readViewPreferences() {
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang');
  ar = ['ar', 'en'].includes(lang) ? lang === 'ar' : read('ar', true);
  period = financePeriods.includes(params.get('p')) ? params.get('p') : 'm9';
  chartType = params.get('chart') === 'bars' ? 'bars' : 'area';
  chartFirm = get(params.get('firm'))?.id ?? 'all';
}
function setChartParams(params, includeFirm) {
  if (chartType === 'bars') params.set('chart', chartType);
  else params.delete('chart');
  if (includeFirm && chartFirm !== 'all') params.set('firm', chartFirm);
  else params.delete('firm');
}
function updatePreferencesURL() {
  const url = new URL(location.href);
  url.searchParams.set('lang', t('ar', 'en'));
  if (period !== 'm9') url.searchParams.set('p', period);
  else url.searchParams.delete('p');
  setChartParams(url.searchParams, true);
  history.replaceState(null, '', url);
}

function comparisonPeriods() {
  const params = new URLSearchParams(location.search);
  const published = periods.map((p, i) => i).filter((i) => selectedAsset.occupancy[i] != null);
  const pick = (key) => published.find((i) => periods[i].id === params.get(key));
  const from = pick('start') ?? published.at(-2);
  let to = pick('end') ?? published.at(-1);
  if (from === to && (pick('start') == null || pick('end') == null))
    to = published.find((i) => i !== from);
  return { from, to, published };
}
function changeAssetPeriod(key, value) {
  const { from, to } = comparisonPeriods();
  const url = new URL(location.href);
  url.searchParams.set('start', key === 'start' ? value : periods[from].id);
  url.searchParams.set('end', key === 'end' ? value : periods[to].id);
  history.replaceState(null, '', url);
  render();
  document.querySelector(`[data-select="${key}"]`)?.focus({ preventScroll: true });
}
function occupancyComparison() {
  const { from, to, published } = comparisonPeriods();
  const asset = selectedAsset;
  const diff = Math.round((asset.occupancy[to] - asset.occupancy[from]) * 10) / 10;
  function column(i, other, key) {
    const options = published.filter((n) => n !== other || n === i).map((n) => [periods[n].id, nameOf(periods[n])]);
    const label =
      key === 'start' ? t('الفترة الأولى', 'First period') : t('الفترة الثانية', 'Second period');
    return `<div class="readout">${select(key, options, periods[i].id, 'calendar-days', label)}
    <div><strong dir="ltr">${asset.occupancy[i]}%</strong>
    ${out(periods[i].url + '#page=' + asset.pages[i], t('ص. ', 'p. ') + asset.pages[i])}</div></div>`;
  }
  return `<section class="panel asset-compare"><div class="panel-top"><h2>${t('قارن الإشغال بين فترتين', 'Compare occupancy across periods')}</h2>
  ${action('share', icon('share-2', 16) + t('نسخ رابط المقارنة', 'Copy comparison link'), 'btn')}</div>
  <div class="asset-change">
  ${column(from, to, 'start')}${column(to, from, 'end')}
  <div class="readout difference"><span>${t('الفرق بين الفترتين', 'Change between periods')}</span>
  <div><strong dir="ltr">${diff > 0 ? '+' : ''}${diff}</strong> <span>${t('نقطة مئوية', Math.abs(diff) === 1 ? 'percentage point' : 'percentage points')}</span></div></div>
  </div>
  ${asset.id === 'avenues-bh' && [from, to].includes(0) ? `<p>${t('تختلف مساحة المركز بين الفترتين بسبب التوسّع.', 'The centre changed size between these reporting dates.')}</p>` : ''}
  </section>`;
}
function copyViewURL() {
  const link = new URL(location.href);
  const shared = new URL('web/', publicApp);
  shared.searchParams.set('lang', t('ar', 'en'));
  shared.searchParams.set('p', period);
  shared.hash = page === 'home' ? '#home' : link.hash;
  if (page === 'home' || page === 'company' || (page === 'assets' && assetTab === 'current'))
    setChartParams(shared.searchParams, page === 'home');
  if (page === 'assets' && assetTab === 'current') {
    const { from, to } = comparisonPeriods();
    shared.searchParams.set('start', periods[from].id);
    shared.searchParams.set('end', periods[to].id);
    shared.hash = 'assets/' + selectedAsset.id;
  }
  if (page === 'compare') shared.hash = 'compare/' + compareIds.join('/');
  const fallback = () => {
    showDialog(
      t('نسخ الرابط', 'Copy link'),
      `<input id="copy-text" dir="ltr" readonly value="${esc(shared.href)}">`
    );
    $('#copy-text').select();
  };
  if (!navigator.clipboard?.writeText) {
    fallback();
    return;
  }
  navigator.clipboard
    .writeText(shared.href)
    .then(() => {
      modal.close();
      toast(t('نُسخ الرابط', 'Link copied'));
    })
    .catch(fallback);
}
function enhancePage() {
  // Keep alternate routes as real links and supply the dated scope of every asset.
  if (page === 'assets' && assetTab === 'current') {
    $('.asset-hero').dataset.kind = selectedAsset.type;
    const art = $('.asset-hero .arch span');
    if (art) art.textContent += ' · ' + t('رسم توضيحي', 'Illustration');
    $('.asset-history').parentElement.insertAdjacentHTML('afterend', occupancyComparison());
  }
  if (page === 'assets' && assetTab === 'projects') {
    const sources = $$('.project-list .proj');
    projects.forEach((p, i) => {
      if (sources[i]) sources[i].id = `project-${p.id}`;
    });
    const id = location.hash.split('/')[2];
    if (projects.some((p) => p.id === id)) {
      const highlighted = document.getElementById('project-' + id);
      highlighted?.classList.add('highlighted');
      requestAnimationFrame(() => highlighted?.scrollIntoView({ block: 'center' }));
    }
  }
  if (page === 'compare') {
    $('.compare .panel-top')?.insertAdjacentHTML(
      'afterend',
      `<div class="share-compare">${action('share', icon('share-2', 16) + t('نسخ رابط المقارنة', 'Copy comparison link'), 'text-link')}</div>`
    );
  }
  if (page === 'sectors') {
    const region = $('.page-head');
    region.classList.add('sector-mast');
    region.insertAdjacentHTML('afterbegin', '<div class="district" aria-hidden="true"></div>');
    const shell = region.querySelector('div:not(.district)');
    const selectBox = region.querySelector('.select');
    if (shell && selectBox) shell.append(selectBox);
  }
  if (window.ATLAS_ORIGIN === 'fallback') {
    $('main').insertAdjacentHTML(
      'afterbegin',
      `<p class="offline-note">${t('تعذّر الاتصال بخدمة البيانات. نعرض آخر نسخة محفوظة.', 'Data service unavailable. Showing the bundled snapshot.')}</p>`
    );
  }
}
