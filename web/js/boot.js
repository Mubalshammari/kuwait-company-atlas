'use strict';
(async () => {
  const app = document.getElementById('app');
  const expectsApi = document.querySelector('meta[name="atlas-data"]').content === 'api';
  async function loadData(url) {
    const result = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!result.ok) throw new Error(`Atlas data unavailable (${result.status})`);
    const data = await result.json();
    for (const key of ['companies', 'periods', 'assets', 'projects']) {
      if (!Array.isArray(data[key]) || !data[key].length) throw new Error('Incomplete Atlas dataset');
    }
    return data;
  }
  const loadScript = (file) =>
    new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.async = false;
      s.src = `js/${file}.js`;
      s.onload = resolve;
      s.onerror = reject;
      document.body.append(s);
    });
  try {
    let data;
    if (expectsApi) {
      try {
        data = await loadData('/api/v1/atlas');
        window.ATLAS_ORIGIN = 'api';
      } catch {
        window.ATLAS_ORIGIN = 'fallback';
      }
    }
    data ??= await loadData('data/atlas.json');
    window.ATLAS = data;
    window.ATLAS_COMPANIES = data.companies;
    // A missing dependency must never leave a partially working dashboard.
    // Start the router only after all the page functions are available.
    for (const group of [['icons', 'shell'], ['charts', 'pages', 'edition'], ['main']]) {
      await Promise.all(group.map((file) => loadScript(file).catch(() => loadScript(file))));
    }
    if (!app.querySelector('main')) throw new Error('Atlas failed to start');
  } catch (e) {
    console.error(e);
    const english = new URLSearchParams(location.search).get('lang') === 'en';
    app.innerHTML = `<div class="boot"><img src="assets/mark.svg" width="54" height="53" alt="">
      <p role="alert">${english ? 'We could not load the company data.' : 'تعذّر تحميل بيانات الشركات.'}</p>
      <button class="btn primary">${english ? 'Try again' : 'إعادة المحاولة'}</button>
      <a href="https://mubalshammari.github.io/kuwait-company-atlas/web/">${english ? 'Open the public site' : 'فتح الموقع العام'}</a></div>`;
    app.querySelector('button').onclick = () => location.reload();
  } finally {
    app.removeAttribute('aria-busy');
  }
})();
