import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import postcss from 'postcss';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const cssDir = path.join(root, 'lab-files', 'css');
const bundlePath = path.join(cssDir, 'styles.css');
const check = process.argv.includes('--check');
const sourceUpdates = [];
for (let index = 2; index < process.argv.length; index += 1) {
  const argument = process.argv[index];
  if (argument === '--check') continue;
  const mapping = argument === '--source-css' ? process.argv[++index] : null;
  const separator = mapping?.indexOf('=');
  if (!mapping || separator < 1 || separator === mapping.length - 1) {
    throw new Error('Gebruik: presentation.mjs [--check] [--source-css logisch/pad.css=goedgekeurd/bestand.css]');
  }
  sourceUpdates.push([mapping.slice(0, separator), mapping.slice(separator + 1)]);
}
const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const originalBundle = await readFile(bundlePath, 'utf8');
const generated = originalBundle.startsWith('/* site-presentation v1');
const sources = new Map();
const pages = new Map();

if (generated) {
  const layer = postcss.parse(originalBundle).nodes.find(node => node.type === 'atrule' && node.name === 'layer');
  for (const scope of layer.nodes.filter(node => node.type === 'atrule')) {
    const marker = scope.nodes[0];
    if (marker?.type !== 'comment') throw new Error('CSS-bundel mist herkomstmetadata.');
    const metadata = JSON.parse(marker.text);
    const css = scope.nodes.slice(1).map(node => node.toString()).join('\n');
    if (metadata.source) sources.set(metadata.source, css);
    else if (metadata.page) pages.set(metadata.page, { ...metadata, css });
  }
} else {
  sources.set('lab-files/css/styles.css', originalBundle);
}

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes || []) walk(child, visit);
}

function attr(node, name) {
  return node.attrs?.find(attribute => attribute.name === name)?.value;
}

async function sourceCss(filename, input = filename, refresh = false) {
  if (!refresh && sources.has(filename)) return sources.get(filename);
  const absolute = path.resolve(root, input);
  const logical = path.resolve(root, filename);
  if (![absolute, logical].every(file => file.startsWith(root + path.sep))) throw new Error(`CSS buiten workspace: ${filename}`);
  const css = await readFile(absolute, 'utf8');
  const parsed = postcss.parse(css, { from: absolute });
  parsed.walkDecls(declaration => {
    declaration.value = declaration.value.replace(/url\((["']?)([^"')]+)\1\)/g, (match, quote, url) => {
      if (/^(?:[a-z]+:|\/\/|#|\/)/i.test(url)) return match;
      const target = path.resolve(path.dirname(logical), decodeURI(url));
      const relative = path.relative(cssDir, target).split(path.sep).join('/');
      return `url("${relative}")`;
    });
  });
  const result = parsed.toString();
  sources.set(filename, result);
  return result;
}

for (const [source, input] of sourceUpdates) {
  const previous = sources.get(source);
  const updated = await sourceCss(source, input, true);
  if (previous === undefined) continue;
  const marker = `/* stylesheet: ${source} */\n`;
  const before = marker + scopedCss(previous);
  const after = marker + scopedCss(updated);
  for (const page of pages.values()) {
    if (!page.css.includes(marker)) continue;
    if (!page.css.includes(before)) throw new Error(`Bronfragment wijkt af in ${page.page}: ${source}; inhoudelijke beoordeling vereist.`);
    page.css = page.css.replaceAll(before, after);
  }
}

const files = (await readdir(root)).filter(file => file.endsWith('.html')).sort();
let changed = 0;
const pendingWrites = new Map();
const pendingDeletes = [];
for (const filename of files) {
  const original = await readFile(path.join(root, filename), 'utf8');
  const tree = parse(original.replace(/^\uFEFF/, ' '), { sourceCodeLocationInfo: true });
  const nodes = [];
  walk(tree, node => nodes.push(node));
  const html = nodes.find(node => node.tagName === 'html');
  const head = nodes.find(node => node.tagName === 'head');
  const body = nodes.find(node => node.tagName === 'body');
  if (!html?.sourceCodeLocation?.startTag || !body) throw new Error(`Geen HTML-document: ${filename}`);
  const previous = pages.get(filename);
  const normalized = Boolean(attr(html, 'data-site-page'));
  if (normalized && !previous) throw new Error(`CSS-herkomst ontbreekt voor ${filename}; herstel de gegenereerde bundel vóór integratie.`);
  const id = `page-${hash(filename)}`;
  const inline = nodes.filter(node => node.tagName === 'style');
  const brown = inline.some(node => original.slice(node.sourceCodeLocation.startTag.endOffset, node.sourceCodeLocation.endTag.startOffset).includes('--pan:'));
  const family = brown ? 'brown' : (previous?.family || (filename.startsWith('github-copilot-customization') ? 'reference' : filename === 'gh600-lab-guide.html' ? 'guide' : 'blue'));
  const fragments = normalized && previous ? [previous.css] : [];
  const edits = [];
  const remove = node => {
    const location = node.sourceCodeLocation;
    if (location) edits.push({ start: location.startOffset, end: location.endOffset, text: '' });
  };
  for (const node of nodes) {
    if (node.tagName === 'style') {
      const location = node.sourceCodeLocation;
      fragments.push(`/* inline: ${filename} */\n${original.slice(location.startTag.endOffset, location.endTag.startOffset)}`);
      remove(node);
    }
    if (node.tagName === 'link' && attr(node, 'rel') === 'stylesheet') {
      const href = attr(node, 'href');
      if (href?.includes('fonts.googleapis.com') || href?.endsWith('/fonts.css')) {
        remove(node);
        continue;
      }
      if (normalized && ['./lab-files/css/styles.css', './lab-files/css/themes.css'].includes(href)) {
        remove(node);
        continue;
      }
      if (!href || /^[a-z]+:|^\/\//i.test(href)) throw new Error(`Niet-lokale CSS vereist beoordeling: ${filename}: ${href}`);
      let source = decodeURI(href).replace(/^\.\//, '').replaceAll('\\', '/');
      if (source.includes('GH-600 Agent lab-files/')) source = 'lab-files/css/styles.css';
      if (brown && source === 'lab-files/css/styles.css') source = 'labstijl.css';
      fragments.push(`/* stylesheet: ${source} */\n${await sourceCss(source)}`);
      remove(node);
    }
    if (node.tagName === 'link' && /(?:^|\s)(?:icon|apple-touch-icon)(?:\s|$)/.test(attr(node, 'rel') || '')) remove(node);
    if (node.tagName === 'script') {
      const src = attr(node, 'src');
      const text = node.childNodes?.map(child => child.value || '').join('') || '';
      if (src?.endsWith('resources/data.json') || /tailwind\.config\s*=/.test(text) || src?.endsWith('/index-layout.js') || src?.endsWith('/presentation.js')) remove(node);
      if (src?.includes('GH-600 Agent lab-files/')) {
        const location = node.sourceCodeLocation.attrs.src;
        edits.push({ start: location.startOffset, end: location.endOffset, text: 'src="./lab-files/js/app.js" defer' });
      }
      if (!src && text.includes('function renderQ()')) {
        const updated = text
          .replace(' style="color:var(${ok ? \'--ok\' : \'--acc\'})"', '')
          .replaceAll('style="width:${pct}%"', 'class="site-percent-${pct}"')
          .replaceAll('style="width:${w}%"', 'class="site-percent-${w}"');
        if (updated !== text) edits.push({
          start: node.sourceCodeLocation.startTag.endOffset,
          end: node.sourceCodeLocation.endTag.startOffset,
          text: updated,
        });
      }
      if (!src && text.includes("$('done').onchange") && !text.includes('site-guide-complete')) {
        const updated = text.replace('render();\n', `const allButton = document.createElement('button');
allButton.id = 'site-guide-complete';
allButton.className = 'complete-all-button';
allButton.type = 'button';
function updateAllButton(){allButton.textContent=steps.every((_,j)=>state.done[j])?'Alle vinkjes wissen':'Alles aanvinken'}
allButton.onclick=()=>{const done=!steps.every((_,j)=>state.done[j]);steps.forEach((_,j)=>{state.done[j]=done});save();render();updateAllButton()};
$('panel').after(allButton);
document.addEventListener('change',event=>{if(event.target.id==='done')updateAllButton()});
render();updateAllButton();
`);
        if (updated === text) throw new Error('Labgids-renderpunt niet gevonden.');
        edits.push({ start: node.sourceCodeLocation.startTag.endOffset, end: node.sourceCodeLocation.endTag.startOffset, text: updated });
      }
    }
    const style = node.sourceCodeLocation?.attrs?.style;
    if (style) {
      const css = attr(node, 'style');
      const className = `site-inline-${hash(css)}`;
      const classLocation = node.sourceCodeLocation.attrs.class;
      if (classLocation) {
        edits.push({ start: classLocation.startOffset, end: classLocation.endOffset, text: `class="${attr(node, 'class')} ${className}"` });
        edits.push({ start: style.startOffset, end: style.endOffset, text: '' });
      } else {
        edits.push({ start: style.startOffset, end: style.endOffset, text: `class="${className}"` });
      }
      fragments.push(`.${className}{${css}}`);
    }
    if (attr(node, 'data-layout-toggle') !== undefined) remove(node);
  }
  const css = fragments.join('\n').trim();
  postcss.parse(css, { from: filename });
  pages.set(filename, { page: filename, id, family, css });
  const start = html.sourceCodeLocation.startTag;
  const htmlTag = original.slice(start.startOffset, start.endOffset)
    .replace(/\sdata-(?:site-page|site-family|site-style|index-layout)="[^"]*"/g, '')
    .replace(/>$/, ` data-site-page="${id}" data-site-family="${family}" data-site-style="brown">`);
  edits.push({ start: start.startOffset, end: start.endOffset, text: htmlTag });
  const assets = '\n<link rel="icon" href="./lab-files/images/favicon.png" type="image/png">\n<link rel="stylesheet" href="./lab-files/css/fonts.css">\n<link rel="stylesheet" href="./lab-files/css/styles.css">\n<link rel="stylesheet" href="./lab-files/css/themes.css">\n<script src="./lab-files/js/presentation.js" defer></script>\n';
  const insertAt = head.sourceCodeLocation?.endTag?.startOffset
    ?? body.sourceCodeLocation?.startTag?.startOffset
    ?? nodes.find(node => node.tagName === 'header')?.sourceCodeLocation?.startOffset;
  if (insertAt === undefined) throw new Error(`Geen invoegpunt in ${filename}`);
  edits.push({ start: insertAt, end: insertAt, text: assets });
  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  let result = original;
  for (const edit of edits) result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  result = result.replace(/(?:[ \t]*\r?\n){3,}/g, '\n\n')
    .replace(/\n+(?=<link rel="icon" href="\.\/lab-files\/images\/favicon\.png")/g, '\n');
  if (result !== original) {
    changed += 1;
    if (check) console.error(`Niet bijgewerkt: ${filename}`);
    pendingWrites.set(path.join(root, filename), result);
  }
}

// Keep unused app CSS traceable without publishing the blocked app.
for (const filename of ['app/styles.css', 'app/lab.css']) {
  if (!sources.has(filename)) await sourceCss(filename);
}

const output = ['/* site-presentation v1: generated by npm run site:prepare. Preserve source classes. */\n@layer upstream {\n'];
function canonicalCss(css) {
  return postcss.parse(css).nodes.map(node => node.toString()).join('\n').trim();
}
function scopedCss(css) {
  const parsed = postcss.parse(css);
  parsed.walkRules(rule => {
    rule.selector = rule.selector.replace(/:root\b/g, ':scope')
      .replace(/(^|[,\s])html(?=[.#[:\s>+~]|$)/g, '$1:scope');
  });
  return canonicalCss(parsed.toString());
}
for (const [source, css] of [...sources].sort(([a], [b]) => a.localeCompare(b))) {
  output.push(`@scope (:root[data-site-page="source-${hash(source)}"]) {\n/* ${JSON.stringify({ source })} */\n${canonicalCss(css)}\n}\n`);
}
for (const [filename, { id, family, css }] of [...pages].sort(([a], [b]) => a.localeCompare(b))) {
  output.push(`@scope (:root[data-site-page="${id}"]) {\n/* ${JSON.stringify({ page: filename, id, family })} */\n${scopedCss(css)}\n}\n`);
}
output.push('}\n');
output.push('/* Discrete progress values avoid inline CSS in rendered pages. */\n');
for (let percent = 0; percent <= 100; percent += 1) output.push(`.site-percent-${percent}{width:${percent}%}\n`);
const bundle = output.join('');
if (bundle !== originalBundle) {
  changed += 1;
  if (check) console.error('Niet bijgewerkt: lab-files/css/styles.css');
  pendingWrites.set(bundlePath, bundle);
}
for (const filename of ['labstijl.css', 'lab-files/css/index-layouts.css', 'app/styles.css', 'app/lab.css']) {
  try {
    await readFile(path.join(root, filename));
    changed += 1;
    pendingDeletes.push(path.join(root, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}
if (check && changed) throw new Error(`${changed} presentatiebestanden zijn niet bijgewerkt. Voer npm run site:prepare uit.`);
if (!check) {
  for (const [filename, content] of pendingWrites) await writeFile(filename, content);
  for (const filename of pendingDeletes) await unlink(filename);
}
console.log(`${files.length} pagina's, ${sources.size} herleidbare CSS-bronnen; ${changed} ${check ? 'afwijkingen' : 'bijgewerkte bestanden'}.`);
