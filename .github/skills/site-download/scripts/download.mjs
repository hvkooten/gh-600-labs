import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse, serialize } from 'parse5';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import postcss from 'postcss';
import valueParser from 'postcss-value-parser';

const ROOT = 'https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/';
const origin = new URL(ROOT).origin;
const externalHosts = new Set(['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.tailwindcss.com']);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const maxFiles = 250;
const maxBytes = 10 * 1024 * 1024;
const deniedPaths = new Set([
  '/online-leeromgeving/gh-600-lab/docs/Trainersnotities.md',
  '/online-leeromgeving/gh-600-lab/docs/Eindcheck.md',
  '/online-leeromgeving/gh-600-lab/docs/Fallbacks.md',
]);
const htmlPaths = [
  '/online-leeromgeving/gh-600-lab/',
  '/online-leeromgeving/github-copilot/github-copilot-customization.html',
  '/online-leeromgeving/github-copilot/github-copilot-customization-backend.html',
];

export function allowed(url, kind) {
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
  if (url.origin === origin) {
    if (kind === 'page') {
      return url.pathname.startsWith(htmlPaths[0]) || htmlPaths.slice(1).includes(url.pathname);
    }
    return url.pathname.startsWith(htmlPaths[0]) ||
      url.pathname.startsWith('/online-leeromgeving/github-copilot/') || url.pathname === '/favicon.ico';
  }
  return kind === 'asset' && externalHosts.has(url.hostname);
}

export function localPath(url) {
  const parts = url.pathname.split('/').filter(Boolean).map(part => {
    const decoded = decodeURIComponent(part);
    if (decoded === '.' || decoded === '..' || /[<>:"/\\|?*\x00-\x1f]/.test(decoded) || /[. ]$/.test(decoded)) {
      throw new Error(`Ongeldig pad in URL: ${url.href}`);
    }
    return decoded;
  });
  if (url.pathname.endsWith('/') || parts.length === 0) parts.push('index.html');
  if (url.search) {
    const name = parts.pop();
    const ext = path.posix.extname(name);
    const hash = createHash('sha256').update(url.search).digest('hex').slice(0, 12);
    parts.push(`${name.slice(0, name.length - ext.length)}~${hash}${ext}`);
  }
  return path.posix.join(url.origin === origin ? 'origin' : `external/${url.hostname}`, ...parts);
}

function reference(value, base, kind, add) {
  if (!value || /^(#|data:|mailto:|tel:|javascript:)/i.test(value)) return null;
  let url;
  try { url = new URL(value, base); } catch { return null; }
  if (!allowed(url, kind)) return null;
  const fragment = url.hash;
  url.hash = '';
  add(url.href, kind);
  return { url, fragment };
}

export function externalReference(value, base, kind) {
  if (!value || /^(#|data:|mailto:|tel:|javascript:)/i.test(value)) return null;
  let url;
  try { url = new URL(value, base); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || allowed(url, kind)) return null;
  return url.href;
}

function relative(from, to, fragment) {
  const result = path.posix.relative(path.posix.dirname(localPath(from)), localPath(to)) || 'index.html';
  return result.split('/').map(segment => encodeURIComponent(segment)).join('/') + fragment;
}

function traverse(node, fn) {
  fn(node);
  for (const child of node.childNodes || []) traverse(child, fn);
  if (node.content) traverse(node.content, fn);
}

function htmlTransform(text, base, visit) {
  const doc = parse(text);
  traverse(doc, node => {
    if (!node.attrs) return;
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    for (const attr of node.attrs) {
      let kind;
      if (attr.name === 'href' && node.tagName === 'a') kind = 'page';
      if (attr.name === 'href' && node.tagName === 'link' && /(?:stylesheet|icon)/i.test(attrs.rel || '')) kind = 'asset';
      if (attr.name === 'src' && ['script', 'img', 'source', 'video', 'audio'].includes(node.tagName)) kind = 'asset';
      if (attr.name === 'href' && node.tagName === 'a' && ('download' in attrs || /\.(?:zip|pdf)(?:[?#]|$)/i.test(attr.value))) kind = 'asset';
      if (kind) attr.value = visit(attr.value, base, kind);
      if (attr.name === 'srcset') {
        attr.value = attr.value.split(',').map(part => part.replace(/^(\s*)(\S+)/, (_, spaces, url) => spaces + visit(url, base, 'asset'))).join(',');
      }
      if (attr.name === 'style') attr.value = cssValues(attr.value, base, visit);
    }
    if (node.tagName === 'style' && node.childNodes?.[0]) {
      node.childNodes[0].value = cssTransform(node.childNodes[0].value, base, visit);
    }
    if (node.tagName === 'script' && !attrs.src && node.childNodes?.[0] && (!attrs.type || /javascript|module/i.test(attrs.type))) {
      node.childNodes[0].value = jsTransform(node.childNodes[0].value, base, visit);
    }
  });
  return serialize(doc);
}

function cssValues(text, base, visit) {
  const parsed = valueParser(text);
  parsed.walk(node => {
    if (node.type !== 'function' || node.value.toLowerCase() !== 'url') return;
    const item = node.nodes.find(n => n.type === 'string' || n.type === 'word');
    if (item) item.value = visit(item.value, base, 'asset');
  });
  return parsed.toString();
}

function cssTransform(text, base, visit) {
  const root = postcss.parse(text);
  root.walkDecls(decl => { decl.value = cssValues(decl.value, base, visit); });
  root.walkAtRules('import', rule => {
    const value = valueParser(rule.params);
    const first = value.nodes.find(n => n.type !== 'space' && n.type !== 'comment');
    if (first?.type === 'string') first.value = visit(first.value, base, 'asset');
    else rule.params = cssValues(rule.params, base, visit);
    if (first?.type === 'string') rule.params = value.toString();
  });
  return root.toString();
}

function jsTransform(text, base, visit) {
  let ast;
  try { ast = acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); }
  catch (error) { throw new Error(`JavaScript kan niet worden geanalyseerd in ${base}: ${error.message}`); }
  const edits = [];
  function change(node, kind) {
    if (node?.type !== 'Literal' || typeof node.value !== 'string') return;
    const result = visit(node.value, base, kind);
    if (result !== node.value) edits.push({ start: node.start, end: node.end, value: JSON.stringify(result) });
  }
  walk.simple(ast, {
    Property(node) {
      if (!node.computed && (node.key.name === 'href' || node.key.value === 'href')) change(node.value, 'page');
    },
    ImportDeclaration(node) { change(node.source, 'asset'); },
    ExportNamedDeclaration(node) { change(node.source, 'asset'); },
    ExportAllDeclaration(node) { change(node.source, 'asset'); },
    ImportExpression(node) { change(node.source, 'asset'); },
  });
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    text = text.slice(0, edit.start) + edit.value + text.slice(edit.end);
  }
  return text;
}

export function transform(text, type, url, visit) {
  if (type === 'html') return htmlTransform(text, url, visit);
  if (type === 'css') return cssTransform(text, url, visit);
  if (type === 'js') return jsTransform(text, url, visit);
  return text;
}

function contentType(response, url) {
  const type = response.headers.get('content-type') || '';
  if (type.includes('text/html')) return 'html';
  if (type.includes('text/css')) return 'css';
  if (/javascript|ecmascript/.test(type)) return 'js';
  if (/\.html?$/i.test(url.pathname) || url.pathname.endsWith('/')) return 'html';
  if (/\.css$/i.test(url.pathname)) return 'css';
  if (/\.m?js$/i.test(url.pathname)) return 'js';
  return 'binary';
}

async function download() {
  const run = `${new Date().toISOString().replace(/[:.]/g, '-')}-${process.pid}`;
  const dir = path.join(repo, '.site-sync', 'runs', run);
  await mkdir(dir, { recursive: false });
  const queue = [];
  const records = new Map();
  const failures = [];
  const external = new Map();
  function add(url, kind) {
    if (records.has(url)) return;
    if (records.size >= maxFiles) throw new Error(`Meer dan ${maxFiles} bestanden; download gestopt.`);
    const record = { url, kind, path: localPath(new URL(url)), status: 'pending' };
    records.set(url, record);
    if (new URL(url).origin === origin && deniedPaths.has(new URL(url).pathname)) {
      record.status = 'skipped';
      record.reason = 'HTTP 403 bij eerdere poging; uitgesloten op verzoek van de gebruiker';
      return;
    }
    queue.push(record);
  }
  function discover(value, base, kind) {
    if (!reference(value, base, kind, add)) {
      const url = externalReference(value, base, kind);
      if (url) external.set(url, kind);
    }
    return value;
  }
  add(ROOT, 'page');
  for (const record of queue) {
    try {
      let address = new URL(record.url);
      let response;
      for (let redirects = 0; ; redirects++) {
        if (address.origin === origin && deniedPaths.has(address.pathname)) throw new Error('Redirect naar uitgesloten document');
        response = await fetch(address, { redirect: 'manual', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'GH600-SiteSync/1.0' } });
        if (response.status < 300 || response.status >= 400) break;
        const location = response.headers.get('location');
        if (!location || redirects >= 5) throw new Error('Ongeldige of te veel redirects');
        address = new URL(location, address);
        if (!allowed(address, record.kind)) throw new Error(`Redirect buiten toegestane scope: ${address.href}`);
      }
      if (response.status === 401 || response.status === 403) {
        const error = new Error(`HTTP ${response.status}: toegang geweigerd; download gestopt`);
        error.denied = true;
        throw error;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const length = Number(response.headers.get('content-length'));
      if (length > maxBytes) throw new Error(`Bestand groter dan ${maxBytes} bytes`);
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > maxBytes) throw new Error(`Bestand groter dan ${maxBytes} bytes`);
        chunks.push(chunk);
      }
      const bytes = Buffer.concat(chunks);
      const type = contentType(response, new URL(record.url));
      const rawPath = path.join(dir, 'raw', ...record.path.split('/'));
      await mkdir(path.dirname(rawPath), { recursive: true });
      await writeFile(rawPath, bytes, { flag: 'wx' });
      record.type = type;
      record.sha256 = createHash('sha256').update(bytes).digest('hex');
      record.status = 'downloaded';
      if (type !== 'binary' && (new URL(record.url).origin === origin || type === 'css')) {
        const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        transform(text, type, record.url, discover);
      }
    } catch (error) {
      record.status = 'failed';
      record.error = error.message;
      failures.push({ url: record.url, error: error.message });
      console.error(`FOUT ${record.url}: ${error.message}`);
      if (error.denied) break;
    }
  }
  const { readFile } = await import('node:fs/promises');
  for (const record of records.values()) {
    if (record.status !== 'downloaded') continue;
    try {
      const bytes = await readFile(path.join(dir, 'raw', ...record.path.split('/')));
      let output = bytes;
      if (record.type !== 'binary' && (new URL(record.url).origin === origin || record.type === 'css')) {
        const visit = (value, base, kind) => {
          const found = reference(value, base, kind, () => {});
          if (!found) return externalReference(value, base, kind) || value;
          const status = records.get(found.url.href)?.status;
          if (status === 'downloaded') return relative(new URL(record.url), found.url, found.fragment);
          if (status === 'skipped') return found.url.href + found.fragment;
          return value;
        };
        output = transform(new TextDecoder('utf-8', { fatal: true }).decode(bytes), record.type, record.url, visit);
      }
      const dest = path.join(dir, 'site', ...record.path.split('/'));
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, output, { flag: 'wx' });
    } catch (error) {
      record.status = 'failed';
      record.error = error.message;
      failures.push({ url: record.url, error: error.message });
      console.error(`FOUT bij lokaliseren ${record.url}: ${error.message}`);
    }
  }
  await writeFile(path.join(dir, 'manifest.json'), JSON.stringify({
    root: ROOT, run, files: [...records.values()], failures,
    external: [...external].map(([url, kind]) => ({ url, kind })),
  }, null, 2) + '\n');
  console.log(`Download: ${dir}`);
  console.log(`Bestanden: ${records.size}; uitgesloten: ${[...records.values()].filter(record => record.status === 'skipped').length}; externe verwijzingen: ${external.size}; fouten: ${failures.length}`);
  if (failures.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  mkdir(path.join(repo, '.site-sync', 'runs'), { recursive: true }).then(download).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
