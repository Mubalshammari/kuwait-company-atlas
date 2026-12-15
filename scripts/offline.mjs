// Build the portable edition directly from web/. No browser, server or npm
// dependencies are needed. The external links to disclosures stay intact.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const web = join(root, 'web');
const out = resolve(root, 'dist');
const text = file => readFile(join(web, file), 'utf8');
const modules = ['icons', 'shell', 'charts', 'pages', 'edition', 'main'];
const mime = {
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2'
};

const [template, snapshot, scripts, entries] = await Promise.all([
  text('index.html'),
  text('data/atlas.json').then(JSON.parse),
  Promise.all(modules.map(name => text(`js/${name}.js`))),
  readdir(join(web, 'assets'), { recursive: true, withFileTypes: true })
]);

const stylesheet = /<link rel="stylesheet" href="([\w.-]+\.css)">/g;
const names = [...template.matchAll(stylesheet)].map(match => match[1]);
const files = entries.filter(e => e.isFile()).map(e =>
  join(e.parentPath ?? e.path, e.name).slice(web.length + 1).replaceAll('\\', '/')
).sort();

const [styles, resources] = await Promise.all([
  Promise.all(names.map(text)),
  Promise.all(files.map(file => readFile(join(web, file))))
]);
const credits = [];
const media = new Map();
for (const [i, file] of files.entries()) {
  const type = mime[extname(file)];
  if (type) {
    media.set(file, `data:${type};base64,${resources[i].toString('base64')}`);
  } else if (/\.(txt|md)$/i.test(file)) {
    // Inert, verbatim copies keep the license text readable in View Source.
    const notice = resources[i].toString('utf8');
    if (/<\/script/i.test(notice)) throw new Error(`Cannot inline ${file} as plain text`);
    credits.push(`<script type="text/plain" data-credit="${file}">${notice}</script>`);
  }
}

function mediaURL(path) {
  const value = media.get(path);
  if (!value) throw new Error(`Missing local media: ${path}`);
  return value;
}

// Large background illustrations can occur in multiple rules. Share them
// through custom properties, but keep font URLs directly in @font-face.
const backgrounds = new Map();
function inlineStyle(css) {
  const rules = css.replace(/url\(["']?(assets\/[^)'"]+)["']?\)/g, (_, path) => {
    if (path.endsWith('.woff2')) return `url("${mediaURL(path)}")`;
    if (!backgrounds.has(path)) backgrounds.set(path, `--atlas-media-${backgrounds.size}`);
    return `var(${backgrounds.get(path)})`;
  });
  return `<style>\n${rules}\n</style>`;
}
const styleTags = styles.map(inlineStyle);
const declarations = [...backgrounds].map(([path, name]) => `${name}:url("${mediaURL(path)}");`);
styleTags[0] = `<style>:root{${declarations.join('')}}</style>\n${styleTags[0]}`;

// Convert app templates, including the computed company logo filename, to
// lookups in a single map. Repeated cards share one copy of each source.
const images = new Map([...media].filter(([file]) => file.startsWith('assets/brands/')));
function inlineImages(source) {
  return source.replace(/src="(assets\/[^"]+)"/g, (_, path) => {
    if (!path.includes('${')) images.set(path, mediaURL(path));
    return 'src="${window.ATLAS_IMAGES[`' + path + '`]}"';
  });
}
const [icons, ...app] = scripts.map(inlineImages);
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const init = [
  "window.ATLAS_ORIGIN = 'offline';",
  `window.ATLAS = ${json(snapshot)};`,
  'window.ATLAS_COMPANIES = window.ATLAS.companies;',
  `window.ATLAS_IMAGES = ${json(Object.fromEntries(images))};`
].join('\n');
const bundle = [icons, init, ...app, "document.getElementById('app').removeAttribute('aria-busy');"]
  .map(code => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');

const boot = '<script src="js/boot.js"></script>';
if (!template.includes(boot) || !names.includes('atlas.css') || !names.includes('edition.css'))
  throw new Error('Unexpected Atlas entry point. Check scripts/offline.mjs.');

const html = template
  .replace('name="atlas-data" content="static"', 'name="atlas-data" content="offline"')
  .replace(/\b(src|href)="(assets\/[^"]+)"/g, (_, attr, path) => `${attr}="${mediaURL(path)}"`)
  .replace(stylesheet, (_, name) => styleTags[names.indexOf(name)])
  .replace(boot, () => [bundle, ...credits].join('\n'));

await mkdir(out, { recursive: true });
const result = join(out, 'Kuwait-Company-Atlas-2.html');
await writeFile(result, html);
console.log(`${result} (${Buffer.byteLength(html)} bytes)`);
