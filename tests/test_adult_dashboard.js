const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'adult-dashboard.html'), 'utf8');
const slice = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));

test('studio starts without setup controls and keeps quick actions usable offline', async () => {
  assert.match(source, /<section class="studio-panel" id="tab-studio">/);
  assert.doesNotMatch(source, /<nav\b|tab-setup|Phone Setup|PC Host Address|openAndroidApp|host-input|switchTab/);
  assert.match(source, /padding-bottom:\s*max\(env\(safe-area-inset-bottom,\s*8px\),\s*8px\)/);
  assert.doesNotMatch(source, /--nav-h/);

  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const elements = Object.fromEntries(ids.map((id) => [id, {
    value: '', textContent: '', style: {}, addEventListener() {},
  }]));
  const requests = [];
  const location = new URL('http://127.0.0.1:4700/adult');
  const context = {
    URL, location, AbortController,
    window: { addEventListener() {}, innerHeight: 800, location },
    screen: {},
    localStorage: { getItem: () => null },
    document: {
      documentElement: { style: { setProperty() {} } },
      getElementById: (id) => elements[id] || null,
    },
    fetch: async (url) => { requests.push(url); throw new Error('offline'); },
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval() {},
  };
  const script = source.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
  vm.createContext(context);
  vm.runInContext(script, context);
  await new Promise(setImmediate);
  assert.equal(elements['engine-label'].textContent, '127.0.0.1:4700');
  assert.equal(elements['live-step-pill'].textContent, 'OFFLINE');
  assert.ok(requests.includes('http://127.0.0.1:4700/health'));
  assert.ok(!requests.includes('http://127.0.0.1:4700/v1/audio/voices'));
  vm.runInContext('sendCmd = () => { globalThis.sent = document.getElementById("chat-in").value; }; quickAction("Create a test");', context);
  assert.equal(context.sent, 'Create a test');
});

test('only local origins and preview URLs are used', () => {
  const functions = slice('  function isHomeHost(host) {', '  async function connectEngine()');
  const render = slice('  function renderMediaInViewport(', '  function appendMsg(');
  const location = new URL('https://example.com/adult');
  const viewport = { innerHTML: '', appendChild() {} };
  const context = {
    URL, location,
    window: {},
    localStorage: { getItem: () => 'http://192.168.1.42:4700' },
    document: {
      getElementById: () => viewport,
      createElement: () => ({ setAttribute() {} }),
    },
  };
  vm.createContext(context);
  vm.runInContext('let connectedEngineBase = "";\n' + functions + render, context);
  assert.equal(vm.runInContext('getEngineBase()', context), 'http://192.168.1.42:4700');
  assert.throws(() => vm.runInContext('renderMediaInViewport("https://example.com/a.png")', context), /local HTTP/);
  assert.throws(() => vm.runInContext('renderMediaInViewport("//example.com/a.png")', context), /local HTTP/);
  assert.throws(() => vm.runInContext('renderMediaInViewport("http://user:pass@192.168.1.42/a.png")', context), /local HTTP/);
  assert.doesNotThrow(() => vm.runInContext('renderMediaInViewport("/a.png")', context));
  assert.doesNotThrow(() => vm.runInContext('renderMediaInViewport("http://192.168.1.42/a.png")', context));
});

test('packaged origin never resolves as the PC host', () => {
  const functions = slice('  function isHomeHost(host) {', '  async function connectEngine()');
  const location = new URL('https://localhost/index.html');
  const context = {
    URL, location,
    window: { SOUNDWAVE_RELAY_URL: 'https://localhost/' },
    localStorage: { getItem: () => 'https://localhost/' },
  };
  vm.createContext(context);
  vm.runInContext('let connectedEngineBase = "";\n' + functions, context);
  assert.equal(vm.runInContext('getEngineBase()', context), 'http://192.168.0.252:4700');
});

test('automatic discovery tries local version candidates after unavailable hosts', async () => {
  const functions = slice('  function isHomeHost(host) {', '  async function swFetch(');
  const attempts = [];
  const label = {};
  const steps = [];
  const location = new URL('https://localhost/index.html');
  const context = {
    URL, location, AbortController, setTimeout, clearTimeout, console,
    window: { SOUNDWAVE_RELAY_URL: 'http://192.168.1.1:4700' },
    localStorage: { getItem: () => 'http://192.168.1.2:4700' },
    document: { getElementById: () => label },
    setStep: (step) => steps.push(step),
    fetch: async (url) => {
      attempts.push(url);
      if (url === 'version.json') return { ok: true, json: async () => ({
        lan_url: 'http://192.168.1.20:4700',
        active_tunnel_url: 'https://example.com',
      }) };
      return { ok: url === 'http://192.168.1.20:4700/health' };
    },
  };
  vm.createContext(context);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + functions, context);
  assert.equal(await vm.runInContext('connectEngine()', context), true);
  assert.deepEqual(attempts, [
    'http://192.168.1.1:4700/health',
    'http://192.168.1.2:4700/health',
    'http://192.168.0.252:4700/health',
    'version.json',
    'http://192.168.1.20:4700/health',
  ]);
  assert.equal(vm.runInContext('getEngineBase()', context), 'http://192.168.1.20:4700');
  assert.equal(label.textContent, '192.168.1.20:4700');
  assert.equal(steps.at(-1), 'ONLINE');
});

test('automatic discovery rejects public and packaged version endpoints', async () => {
  const functions = slice('  function isHomeHost(host) {', '  async function swFetch(');
  const attempts = [];
  const steps = [];
  const location = new URL('https://localhost/index.html');
  const context = {
    URL, location, AbortController, setTimeout, clearTimeout, console,
    window: {}, localStorage: { getItem: () => '' },
    document: { getElementById: () => ({}) }, setStep: (step) => steps.push(step),
    fetch: async (url) => {
      attempts.push(url);
      if (url === 'version.json') return { ok: true, json: async () => ({
        lan_url: 'https://localhost',
        active_tunnel_url: 'https://example.com',
      }) };
      return { ok: false };
    },
  };
  vm.createContext(context);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + functions, context);
  assert.equal(await vm.runInContext('connectEngine()', context), false);
  assert.deepEqual(attempts, ['http://192.168.0.252:4700/health', 'version.json']);
  assert.equal(steps.at(-1), 'OFFLINE');
});

test('automatic discovery can use a local version tunnel but desktop stays on its own host', async () => {
  const functions = slice('  function isHomeHost(host) {', '  async function swFetch(');
  const attempts = [];
  const location = new URL('https://localhost/index.html');
  const context = {
    URL, location, AbortController, setTimeout, clearTimeout, console,
    window: {}, localStorage: { getItem: () => '' },
    document: { getElementById: () => ({}) }, setStep: () => {},
    fetch: async (url) => {
      attempts.push(url);
      if (url === 'version.json') return { ok: true, json: async () => ({
        lan_url: 'http://192.168.1.20:4700',
        active_tunnel_url: 'http://192.168.1.21:4700',
      }) };
      return { ok: url === 'http://192.168.1.21:4700/health' };
    },
  };
  vm.createContext(context);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + functions, context);
  assert.equal(await vm.runInContext('connectEngine()', context), true);
  assert.equal(vm.runInContext('getEngineBase()', context), 'http://192.168.1.21:4700');
  assert.deepEqual(attempts, [
    'http://192.168.0.252:4700/health', 'version.json',
    'http://192.168.1.20:4700/health', 'http://192.168.1.21:4700/health',
  ]);
  attempts.length = 0;
  context.location = new URL('http://127.0.0.1:4700/adult');
  vm.runInContext('connectedEngineBase = ""', context);
  assert.equal(await vm.runInContext('connectEngine()', context), false);
  assert.deepEqual(attempts, ['http://127.0.0.1:4700/health']);
});

test('concurrent jobs stay busy and retain the ID when polling fails', async () => {
  const send = slice('  async function sendCmd()', '  document.getElementById("chat-in").addEventListener');
  const input = { value: 'first' };
  const messages = [];
  const steps = [];
  const pending = [];
  let submissions = 0;
  const context = {
    document: { getElementById: () => input },
    appendMsg: (_sender, message) => messages.push(message),
    setStep: (step) => steps.push(step),
    setTimeout: (callback) => callback(),
    swFetch: async (url) => {
      if (url === '/api/chat/async') {
        submissions += 1;
        const job_id = 'job-' + submissions;
        return { ok: true, json: async () => ({ ok: true, job_id }) };
      }
      return new Promise((resolve, reject) => pending.push({ resolve, reject }));
    },
    Date,
    encodeURIComponent,
  };
  vm.createContext(context);
  vm.runInContext('const PROFILE_TYPE = "adult"; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + send, context);
  const first = vm.runInContext('sendCmd()', context);
  input.value = 'second';
  const second = vm.runInContext('sendCmd()', context);
  await new Promise(setImmediate);
  assert.equal(vm.runInContext('activeJobs', context), 2);
  pending[0].reject(new Error('offline'));
  await first;
  assert.match(messages.at(-1), /Job job-1 status is unknown: offline/);
  assert.equal(steps.at(-1), 'WORKING');
  pending[1].resolve({ ok: true, json: async () => ({ status: 'done', result: { reply: 'done' } }) });
  await second;
  assert.equal(vm.runInContext('activeJobs', context), 0);
  assert.equal(vm.runInContext('hasUnconfirmedJob', context), true);
  assert.equal(steps.at(-1), 'ONLINE');
});

test('update reload is prevented both during the check and during its delay', async () => {
  const watcher = slice('  (function initAutoUpdateWatcher()', '\n</script>');
  let interval;
  let resolveCheck;
  let timer;
  let reloads = 0;
  let toast = null;
  let calls = 0;
  const context = {
    document: {
      getElementById: () => toast,
      createElement: () => ({ style: {}, remove() { toast = null; } }),
      body: { appendChild(element) { toast = element; } },
    },
    swFetch: () => {
      calls += 1;
      if (calls === 1) return Promise.resolve({ ok: true, json: async () => ({ build_id: 'old' }) });
      if (calls === 2) return new Promise((resolve) => { resolveCheck = resolve; });
      return Promise.resolve({ ok: true, json: async () => ({ build_id: 'new', update_available: false }) });
    },
    setInterval: (callback) => { interval = callback; },
    setTimeout: (callback) => { timer = callback; },
    window: { location: { reload() { reloads += 1; } } },
  };
  vm.createContext(context);
  vm.runInContext('let activeJobs = 0; let hasUnconfirmedJob = false;\n' + watcher, context);
  await new Promise(setImmediate);
  const check = interval();
  vm.runInContext('activeJobs = 1', context);
  resolveCheck({ ok: true, json: async () => ({ build_id: 'new', update_available: false }) });
  await check;
  assert.equal(timer, undefined);
  vm.runInContext('activeJobs = 0', context);
  await interval();
  assert.equal(typeof timer, 'function');
  vm.runInContext('activeJobs = 1', context);
  timer();
  assert.equal(reloads, 0);
  vm.runInContext('activeJobs = 0', context);
  timer = undefined;
  vm.runInContext('hasUnconfirmedJob = true', context);
  await interval();
  assert.equal(timer, undefined);
  vm.runInContext('hasUnconfirmedJob = false', context);
  await interval();
  vm.runInContext('hasUnconfirmedJob = true', context);
  timer();
  assert.equal(reloads, 0);
  vm.runInContext('hasUnconfirmedJob = false', context);
  await interval();
  timer();
  assert.equal(reloads, 1);
});

test('service worker rejects and logs failed precache without activating early', async () => {
  const handlers = {};
  const errors = [];
  let skipped = false;
  let install;
  const context = {
    self: {
      addEventListener(name, callback) { handlers[name] = callback; },
      skipWaiting() { skipped = true; },
    },
    caches: { open: async () => ({ addAll: async () => { throw new Error('missing asset'); } }) },
    console: { error: (...args) => errors.push(args) },
  };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), context);
  handlers.install({ waitUntil(promise) { install = promise; } });
  await assert.rejects(install, /missing asset/);
  assert.equal(skipped, false);
  assert.match(errors[0][0], /Unable to precache/);
});


test('packaged APK hands off to live /adult on verified home host and stays offline on failure', async () => {
  const hostHelpers = slice('  function isHomeHost(host) {', '  async function connectEngine()');
  const handoff = slice('  async function maybeHandoffToLiveAdult(base) {', '  let connecting = false;');
  const replaced = [];
  const packaged = 'https:' + '//localhost/index.html';
  const lanBase = 'http:' + '//192.168.0.252:4700';
  const makeCtx = (origin, fetchOk) => {
    const location = new URL(origin);
    location.replace = (u) => replaced.push(u);
    return {
      URL, location, AbortController, setTimeout, clearTimeout,
      window: {}, localStorage: { getItem: () => '' },
      fetch: async () => ({ ok: fetchOk }),
    };
  };

  const ctxOk = makeCtx(packaged, true);
  vm.createContext(ctxOk);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + hostHelpers + handoff, ctxOk);
  assert.equal(await vm.runInContext('maybeHandoffToLiveAdult(' + JSON.stringify(lanBase) + ')', ctxOk), true);
  assert.deepEqual(replaced, [lanBase + '/adult']);

  replaced.length = 0;
  const ctxFail = makeCtx(packaged, false);
  vm.createContext(ctxFail);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + hostHelpers + handoff, ctxFail);
  assert.equal(await vm.runInContext('maybeHandoffToLiveAdult(' + JSON.stringify(lanBase) + ')', ctxFail), false);
  assert.deepEqual(replaced, []);

  const ctxLive = makeCtx(lanBase + '/adult', true);
  vm.createContext(ctxLive);
  vm.runInContext('let connectedEngineBase = ""; let activeJobs = 0; let hasUnconfirmedJob = false;\n' + hostHelpers + handoff, ctxLive);
  assert.equal(await vm.runInContext('maybeHandoffToLiveAdult(' + JSON.stringify(lanBase) + ')', ctxLive), false);
  assert.deepEqual(replaced, []);
});
