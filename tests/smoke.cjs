// Offline checks. Pass --browser to sample the two newest scenes in Chrome or Edge.
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const code = html.split('<script>')[1].split('</script>')[0];
new Function(code); // Parse the complete bundle without starting a WebGL context.
const metadata = require('../src/themes.json');
const registry = new Function(code.slice(0, code.indexOf('let index=')) +
  'return {engines, thumbs, names}')();
assert.equal(metadata.length, 11);
assert.deepEqual(registry.names, metadata.map(x => x.name));
assert.deepEqual(registry.engines.map(f => f.name), metadata.map(x => x.id));
assert.equal(registry.thumbs.length, metadata.length);
for (const [i, entry] of metadata.entries()) {
  const jpeg = fs.readFileSync(path.join(root,'film','thumbs', entry.id + '.jpg'));
  assert.ok(jpeg[0] === 255 && jpeg[1] === 216);
  assert.equal(registry.thumbs[i], jpeg.toString('base64'));
}
for (const f of registry.engines.slice(-2)) {
  assert.match(String(f), /dv=clamp\(dot\(N,V\),0\.,1\.\)/);
  assert.match(String(f), /any\(isnan\(c\)\) \|\| any\(isinf\(c\)\)/);
}
const bytes = fs.readFileSync(path.join(root, 'film', 'song.m4a'));
assert.ok(html.includes('boot("' + bytes.toString('base64') + '");'));
const { audio } = require('../film/music.json');
assert.equal(audio.length, 705);
assert.ok(audio.every(([start, size]) => start >= 0 && size > 0 && start + size <= bytes.length));
assert.doesNotMatch(html, /file:\/\/\/|fetch\s*\(|<script[^>]+src=/i);
console.log('OK: script, 11 scenes, opening guards, previews, AAC payload and sample offsets');
if (!process.argv.includes('--browser')) process.exit(0);

// Use a disposable profile and an instrumented copy. Never export the entire film.
const browser = process.env.CHROME_PATH || 'chrome';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'winter-nocturne-'));
const test = path.join(dir, 'test.html');
const probe = function () {
  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  try {
    check(themes().length === 11 && card.layout === 'left', 'Initial layout');
    $('sender').value = 'Winter';
    $('sender').dispatchEvent(new Event('input'));
    for (const i of [9,10]) {
      themes()[i].click();
      check(scene === i && typeof engine === 'function', 'Load scene ' + i);
      check(card.layout === 'bottom' && $('sender').value === 'Winter', 'Greeting');
      for (const t of [0.5, 2.4]) {
        $('seek').value = t;
        $('seek').dispatchEvent(new Event('input'));
        const gl = glCanvas.getContext('webgl2');
        check(!$('status').textContent && gl.getError() === 0, 'Frame ' + t);
        const sample = document.createElement('canvas');
        sample.width = 64; sample.height = 36;
        const c = sample.getContext('2d');
        c.drawImage($('view'), 0, 0, 64, 36);
        const data = c.getImageData(0,0,64,36).data;
        check(data.some((v,j) => j % 4 !== 3 && v > 70), 'Empty frame');
      }
      modes()[1].click(); check(card.layout === 'left', 'Left mode');
      modes()[3].click(); check(card.layout === 'none', 'Hidden mode');
      modes()[0].click();
    }
    document.documentElement.dataset.result = 'pass';
  } catch (e) {
    document.documentElement.dataset.result = 'fail ' + e.message;
  }
};
try {
  fs.writeFileSync(test, html.replace('</body>', () => '<script>(' + probe + ')()</script></body>'));
  const p = spawnSync(browser, ['--headless=new','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--enable-unsafe-swiftshader','--user-data-dir='+path.join(dir,'profile'),
    '--dump-dom',pathToFileURL(test).href], {encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024,windowsHide:true});
  if (p.error) throw p.error;
  const result = p.stdout.match(/<html[^>]*data-result="([^"]+)"/)?.[1];
  assert.equal(result,'pass',result || p.stderr.slice(-350));
  console.log('OK: browser startup, greeting, layouts and two opening frames per new theme');
} finally {
  fs.rmSync(dir,{force:true,recursive:true,maxRetries:5,retryDelay:200});
}
