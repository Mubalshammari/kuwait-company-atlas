'use strict';
(() => {
  // Match the app canvas while a saved link redirects to the web edition.
  let preference;
  try { preference = localStorage.getItem('atlas2:theme'); } catch {}
  if (preference === 'dark' || (preference !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.style.colorScheme = 'dark';
    document.documentElement.style.backgroundColor = '#0b1621';
  }
  const target = new URL('web/', location.href);
  target.search = location.search;
  target.hash = location.hash;
  const params = target.searchParams;
  const oldKeys = ['year', 'period', 'from', 'to', 'desktop'];
  const oldEntry = location.pathname.endsWith('/classic.html') || oldKeys.some(key => params.has(key));
  if (target.hash === '#sources') {
    target.hash = 'reports';
  } else if (['#analysis', '#main'].includes(target.hash) || (!target.hash && oldEntry)) {
    // Preserve the defaults of saved Avenues comparisons, including the
    // previous quarter for links to the first quarter of a year.
    const dates = ['2025-Q1', '2025-Q2', '2025-Q3', '2025-FY', '2026-Q1', '2026-Q2', '2026-Q3'];
    const pick = (key, fallback) => dates.includes(params.get(key)) ? params.get(key) : fallback;
    const active = pick('period', params.get('year') === '2025' ? '2025-FY' : '2026-Q3');
    const first = active.endsWith('Q1')
      ? dates[Math.max(0, dates.indexOf(active) - 1)]
      : active.slice(0, 4) + '-Q1';
    params.set('start', pick('from', first));
    params.set('end', pick('to', active));
    target.hash = 'assets/avenues-kw';
  }
  for (const key of oldKeys) params.delete(key);
  location.replace(target.href);
})();
