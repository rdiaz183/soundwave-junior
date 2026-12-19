const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'adult-dashboard.html'), 'utf8');
const match = source.match(/  \(function syncScreenFit\(\) \{[\s\S]*?\n  \}\)\(\);/);
assert.ok(match, 'viewport synchronizer exists');
const syncScreenFit = match[0];

test('header preserves whole labels and wraps instead of truncating on narrow screens', () => {
  const header = source.match(/\.header-inner\s*\{([^}]*)\}/)[1];
  const brand = source.match(/\.brand\s*\{([^}]*)\}/)[1];
  const pills = source.match(/\.header-pills\s*\{([^}]*)\}/)[1];
  const status = source.match(/\.pill\.status\s*\{([^}]*)\}/)[1];
  assert.match(header, /flex-wrap:\s*wrap/);
  assert.match(pills, /flex-wrap:\s*wrap/);
  assert.doesNotMatch(brand + status, /text-overflow|overflow:\s*hidden/);
  assert.match(source, /SOUNDWAVE OS/);
  assert.match(source, /ADULT MODE/);
  assert.doesNotMatch(source, /<nav\b|tab-setup|host-input/);
});

function setupViewport(withVisualViewport = true, withOrientation = true) {
  const events = {};
  const values = {};
  const viewport = { height: 800, offsetTop: 0, scale: 1, addEventListener: (name, fn) => { events['viewport:' + name] = fn; } };
  const orientation = { addEventListener: (name, fn) => { events['orientation:' + name] = fn; } };
  const window = {
    innerHeight: withVisualViewport ? 800 : 700,
    visualViewport: withVisualViewport ? viewport : undefined,
    addEventListener: (name, fn) => { events['window:' + name] = fn; },
  };
  const document = { documentElement: { style: { setProperty: (name, value) => { values[name] = value; } } } };
  vm.runInNewContext(syncScreenFit, { window, document, screen: withOrientation ? { orientation } : {} });
  return { events, values, viewport, window };
}

test('viewport height follows keyboard, rotation and visual viewport scrolling without a minimum clamp', () => {
  const { events, values, viewport } = setupViewport();
  assert.equal(values['--app-h'], '800px');
  viewport.height = 215.7;
  events['viewport:resize']();
  assert.equal(values['--app-h'], '216px');
  assert.equal(values['--viewport-bottom'], '584px');
  viewport.height = 300;
  viewport.offsetTop = 100;
  events['viewport:scroll']();
  assert.equal(values['--app-h'], '300px');
  assert.equal(values['--viewport-bottom'], '400px');
  viewport.scale = 2;
  events['viewport:resize']();
  assert.equal(values['--viewport-bottom'], '0px');
  viewport.scale = 1;
  viewport.height = 393;
  events['orientation:change']();
  assert.equal(values['--app-h'], '393px');
  viewport.height = 412;
  events['window:orientationchange']();
  assert.equal(values['--app-h'], '412px');
});

test('falls back to window height when viewport or orientation APIs are unavailable', () => {
  const { events, values, window } = setupViewport(false, false);
  assert.equal(values['--app-h'], '700px');
  assert.equal(values['--viewport-bottom'], '0px');
  window.innerHeight = 320;
  events['window:resize']();
  assert.equal(values['--app-h'], '320px');
});
