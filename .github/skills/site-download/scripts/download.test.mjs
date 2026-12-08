import test from 'node:test';
import assert from 'node:assert/strict';
import { allowed, externalReference, localPath, transform } from './download.mjs';
import { classify, workspacePath } from '../../site-merge/scripts/compare.mjs';

test('grens van website en externe assets', () => {
  assert.equal(allowed(new URL('https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/lab-1.html'), 'page'), true);
  assert.equal(allowed(new URL('https://www.skills4-it.nl/online-leeromgeving/github-copilot/github-copilot-customization.html'), 'page'), true);
  assert.equal(allowed(new URL('https://www.skills4-it.nl/online-leeromgeving/other/'), 'page'), false);
  assert.equal(allowed(new URL('http://fonts.googleapis.com/css'), 'asset'), false);
  assert.equal(allowed(new URL('https://fonts.googleapis.com/css'), 'asset'), true);
  assert.equal(allowed(new URL('https://fonts.googleapis.com:444/css'), 'asset'), false);
});

test('unieke paden voor querystrings, veilige bestandsnamen', () => {
  const first = new URL('https://fonts.googleapis.com/css?family=One');
  const second = new URL('https://fonts.googleapis.com/css?family=Two');
  assert.notEqual(localPath(first), localPath(second));
  assert.throws(() => localPath(new URL('https://www.skills4-it.nl/a%2Fb')), /Ongeldig pad/);
});

test('links buiten scope blijven als absolute online verwijzing werken', () => {
  const base = 'https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/examen.html';
  assert.equal(externalReference('../../oefenexamens/gh-600/', base, 'page'), 'https://www.skills4-it.nl/oefenexamens/gh-600/');
  assert.equal(externalReference('#onderdeel', base, 'page'), null);
  assert.equal(externalReference('lab-1.html', base, 'page'), null);
});

test('HTML, CSS en dynamisch menu ontdekken en herschrijven verwijzingen', () => {
  const seen = [];
  const visit = (value, base, kind) => { seen.push([value, kind]); return `local-${value}`; };
  const base = 'https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/';
  const html = transform('<a href="lab-1.html">L</a><script src="lab.js"></script><style>x{background:url(img.png)}</style>', 'html', base, visit);
  assert.match(html, /href="local-lab-1.html"/);
  assert.match(html, /src="local-lab.js"/);
  assert.match(html, /url\(local-img.png\)/);
  const js = transform("const menu = [{href:'../github-copilot/github-copilot-customization.html'}];", 'js', base, visit);
  assert.match(js, /local-\.\.\/github-copilot/);
  assert.deepEqual(seen.map(item => item[1]), ['page', 'asset', 'asset', 'page']);
});

test('vergelijking beschermt lokale wijzigingen zonder bekende basis', () => {
  assert.equal(classify('new', 'local', null), 'onbekende-basis');
  assert.equal(classify('new', null, null), 'nieuw-bovenstrooms');
  assert.equal(classify('new', 'changed', { upstream: 'old', local: 'old' }), 'beide-gewijzigd');
  assert.equal(classify('old', 'changed', { upstream: 'old', local: 'old' }), 'lokaal-gewijzigd');
  assert.equal(workspacePath('https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/lab.js?v=11'), 'lab-files/js/app.js');
  assert.equal(workspacePath('https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/app/'), 'app/index.html');
  assert.equal(workspacePath('https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/img/outlook-uitnodiging-skills4-it.png'), 'lab-files/images/outlook-invitation.png');
  assert.equal(workspacePath('https://www.skills4-it.nl/online-leeromgeving/github-copilot/github-copilot-customization.html'), 'github-copilot-customization.html');
});
