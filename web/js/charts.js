'use strict';
// Derive standalone quarters from consecutive reported cumulative figures.
const quarters = (c) => {
  const diff = (a, b) => (a == null || b == null ? null : a - b);
  const series = (k) => {
    const [first, half, nine] = financePeriods.map((p) => val(c, k, p));
    return [first, diff(half, first), diff(nine, half)];
  };
  return [
    ...series('previous'),
    diff(c.fy25?.value, val(c, 'previous', 'm9')),
    ...series('current'),
  ].slice(0, 5 + financePeriods.indexOf(period));
};
function totals(list) {
  return quarters(list[0]).map((_, i) => {
    const q = list.map((c) => quarters(c)[i]);
    return q.some((v) => v == null) ? null : q.reduce((s, v) => s + v, 0);
  });
}
// Cubic segments preserve the endpoint range. Gaps are never interpolated.
function curve(pts) {
  return pts
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = pts[i - 1],
        shift = (x - px) * 0.42;
      return `C${px + shift} ${py} ${x - shift} ${y} ${x} ${y}`;
    })
    .join(' ');
}
function sparkline(c) {
  const data = quarters(c);
  if (data.some((v) => v == null)) return '';
  const min = Math.min(...data),
    max = Math.max(...data);
  const pts = data.map((v, i) => [
    (i * 84) / (data.length - 1),
    24 - (21 * (v - min)) / (max - min || 1),
  ]);
  const path = curve(pts),
    color = change(c) < 0 ? 'var(--chart-loss, #bc6664)' : 'var(--chart-gain, #268574)';
  return `<svg aria-hidden="true" class="spark" viewBox="-2 -1 88 30" fill="none"><path d="${path} L84 29 H0Z" fill="${color}" opacity=".07"/><path d="${path}" stroke="${color}" stroke-width="1.9" stroke-linecap="round"/></svg>`;
}
function quarterName(i) {
  const year = 2025 + Math.floor(i / 4),
    q = i % 4;
  return t('الربع ' + ['الأول', 'الثاني', 'الثالث', 'الرابع'][q] + ' ' + year, `Q${q + 1} ${year}`);
}
function pointInfo(data, i, unit) {
  const v = data[i],
    occupancy = unit === '%',
    prior = data[i - 4];
  const label = occupancy ? nameOf(periods[i]) : quarterName(i);
  const value =
    v == null
      ? t('غير معلن', 'Not reported')
      : occupancy
        ? num(v, Number.isInteger(v) ? 0 : 1) + '%'
        : num(v, 2) + ' ' + unit;
  const rate = !occupancy ? growth(v, prior) : null;
  // Compare standalone profit quarters. Hotel occupancy disclosures may
  // cover different windows and must not be treated as quarterly averages.
  const previous =
    occupancy || prior == null || v == null
      ? ''
      : `<small>${quarterName(i - 4)} · <bdi dir="ltr">${num(prior, 2)}</bdi></small>`;
  const delta =
    rate == null
      ? ''
      : `<em class="${rate < 0 ? 'lower' : 'higher'}"><bdi dir="ltr">${rate > 0 ? '+' : ''}${num(rate, 2)}%</bdi> ${t('سنويًا', 'YoY')}</em>`;
  const description = [
    label,
    value,
    prior != null && !occupancy ? quarterName(i - 4) + ' ' + num(prior, 2) + ' ' + unit : '',
    rate == null ? '' : num(rate, 2) + '% ' + t('سنويًا', 'YoY'),
  ]
    .filter(Boolean)
    .join(' · ');
  return {
    description,
    body: `<span class="tooltip" aria-hidden="true" dir="${t('rtl', 'ltr')}">${label}<strong><bdi dir="ltr">${value}</bdi></strong>${previous}${delta}</span>`,
  };
}
function chart(data, labels, unit, mode = 'area') {
  const values = data.filter((v) => v != null);
  if (!values.length) return empty(t('لا تتوفر بيانات لهذه الفترة', 'No data for this period'));
  const min = Math.min(...values),
    max = Math.max(...values);
  const spread = max - min || Math.max(1, Math.abs(max) * 0.1);
  let low = mode === 'bars' ? Math.min(min, 0) : min - spread * 0.1;
  let high = mode === 'bars' ? Math.max(max, 0) : max + spread * 0.09;
  const rough = (high - low) / 4,
    size = Math.pow(10, Math.floor(Math.log10(rough || 1)));
  const step =
    ([1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].find((v) => v * size >= rough) || 10) * size;
  low = Math.floor(low / step) * step;
  const count = Math.max(1, Math.ceil((high - low) / step));
  high = low + count * step;
  const stepX = 100 / Math.max(1, mode === 'bars' ? data.length : data.length - 1);
  const X = (i) => stepX * (mode === 'bars' ? i + 0.5 : i),
    Y = (v) => ((high - v) * 100) / (high - low);
  const grid = Array.from({ length: count + 1 }, (_, i) => {
    const tick = +(low + step * i).toFixed(3);
    return `<span aria-hidden="true" class="gridline ${tick === 0 ? 'baseline' : ''}" style="top:${Y(tick)}%"><i>${tick}${unit === '%' ? '%' : ''}</i></span>`;
  }).join('');
  const lines = [];
  data.forEach((v, i) => {
    if (v == null) return;
    if (!i || data[i - 1] == null) lines.push([]);
    lines.at(-1).push([X(i) * 6, Y(v) * 2]);
  });
  const baseline = Math.min(200, Math.max(0, Y(0) * 2));
  const paths = lines
    .map(
      (pts) =>
        `<path d="${curve(pts)}L${pts.at(-1)[0]} ${baseline} H${pts[0][0]}Z" fill="url(#shade)"/><path d="${curve(pts)}" stroke="var(--chart-line, #22587a)" vector-effect="non-scaling-stroke" fill="none" stroke-width="2.9"/>`
    )
    .join('');
  return `<div class="graph ${mode}" dir="ltr" role="group" aria-label="${unit === '%' ? t('نسب الإشغال', 'Occupancy by disclosure') : t('صافي الربح لكل ربع', 'Quarterly net profit')}">
    ${grid}
    ${mode === 'bars' ? '' : `<svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--chart-line, #5288ad)" stop-opacity=".25"/><stop offset="1" stop-color="var(--chart-line, #78a5bd)" stop-opacity=".035"/></linearGradient></defs>${paths}</svg>`}
    ${data
      .map((v, i) => {
        const y = v == null ? 48 : Y(v),
          info = pointInfo(data, i, unit);
        const x = X(i),
          edge = i === 0 ? 'first' : i === data.length - 1 ? 'last' : '';
        const label =
          unit === '%' ? ['Mar', 'Jun', 'Sep', 'Dec'][i % 4] + ' ' + (25 + Math.floor(i / 4)) : labels[i];
        const arLabel =
          unit === '%'
            ? ['مارس', 'يونيو', 'سبتمبر', 'ديسمبر'][i % 4]
            : ['الأول', 'الثاني', 'الثالث', 'الرابع'][i % 4];
        // The plot has slightly more space above it than below its last row.
        return `<div class="point ${edge} ${v < 0 ? 'negative' : ''} ${y < 47 ? 'high-point' : ''}" style="left:${x}%;--range:${stepX}%;--y:${y}%;--anchor:${x}%;" tabindex="0" role="img" aria-label="${esc(info.description)}">
        ${v == null ? '' : mode === 'bars' ? `<i class="column" style="top:${Math.min(y, Y(0))}%;height:${Math.abs(y - Y(0))}%"></i>` : '<i class="dot"></i>'}
        <span class="graph-label" dir="${t('rtl', 'ltr')}">${t(arLabel, label.split(' ')[0])} <span>${2025 + Math.floor(i / 4)}</span></span>
        ${info.body}
      </div>`;
      })
      .join('')}
  </div>`;
}
function profitGraph(list = companies, allowPicker = true) {
  const set = allowPicker && get(chartFirm) ? [get(chartFirm)] : list;
  const data = totals(set),
    labels = data.map((_, i) => `Q${(i % 4) + 1} ${i > 3 ? '26' : '25'}`);
  const firmSelect = select(
    'chartFirm',
    [['all', t('كل الشركات', 'All companies')], ...companies.map((c) => [c.id, nameOf(c)])],
    chartFirm,
    '',
    t('الشركة', 'Company')
  );
  const last = data.length - 1,
    rate = growth(data[last], data[last - 4]);
  return `<section class="panel graph-card">
    <div class="panel-top"><div><h2>${t('تطوّر صافي الأرباح', 'Net profit trend')} ${icoBtn('method', 'info', t('طريقة الاحتساب', 'Methodology'), 'info-btn', 15)}</h2>
    <p>${t('لكل ربع على حدة', 'By quarter')} · ${money()}</p></div>
    <div class="inline">${allowPicker ? firmSelect : ''}
    ${icoBtn('chartType', chartType === 'area' ? 'chart-column' : 'chart-spline', chartType === 'area' ? t('عرض بالأعمدة', 'Bar chart') : t('عرض بالخط', 'Line chart'), 'type-btn', 18)}</div></div>
    <div class="chart-summary"><span>${quarterName(last)}</span><strong class="${data[last] < 0 ? 'rose' : ''}">${fmt(data[last], 2)}</strong>${rate == null ? '' : badge(rate) + '<span>' + t('مقارنةً بـ', 'vs') + ' ' + quarterName(last - 4) + '</span>'}</div>
    ${chart(data, labels, money(), chartType)}
  </section>`;
}
document.addEventListener('keydown', (event) => {
  const point = event.target.closest?.('.point');
  if (!point || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const points = Array.from(point.parentElement.querySelectorAll('.point'));
  const i = points.indexOf(point);
  const next = {
    ArrowLeft: Math.max(0, i - 1),
    ArrowRight: Math.min(points.length - 1, i + 1),
    Home: 0,
    End: points.length - 1,
  };
  points[next[event.key]].focus({ preventScroll: true });
});
