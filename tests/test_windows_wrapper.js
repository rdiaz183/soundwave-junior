const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

function startWrapper(args = [], environment = {}) {
  const handlers = {};
  const webHandlers = {};
  const loads = [];
  let menu;
  let requestFilter;
  let permissionRequest;
  let permissionCheck;
  class BrowserWindow {
    constructor() {
      this.webContents = {
        on: (name, handler) => { webHandlers[name] = handler; },
        setWindowOpenHandler: (handler) => { webHandlers.popup = handler; },
        getURL: () => 'http://127.0.0.1:4700/kids',
      };
    }
    loadURL(url) { loads.push(url); return Promise.resolve(); }
    once() {}
    show() {}
    isDestroyed() { return false; }
    close() {}
    static getAllWindows() { return []; }
  }
  const electron = {
    app: { whenReady: () => Promise.resolve(), on: (name, handler) => { handlers[name] = handler; }, quit() {} },
    BrowserWindow,
    Menu: { buildFromTemplate: (template) => template, setApplicationMenu: (template) => { menu = template; } },
    dialog: { showMessageBox: async () => ({ response: 0 }) },
    screen: { getPrimaryDisplay: () => ({ workAreaSize: { width: 1920, height: 1080 } }) },
    session: { defaultSession: {
      webRequest: { onBeforeRequest: (handler) => { requestFilter = handler; } },
      setPermissionRequestHandler: (handler) => { permissionRequest = handler; },
      setPermissionCheckHandler: (handler) => { permissionCheck = handler; },
    } },
  };
  const source = fs.readFileSync(path.join(root, 'electron-main.js'), 'utf8');
  const context = {
    require: (name) => name === 'electron' ? electron : name === './package.json' ? { version: 'test' } : require(name),
    __dirname: root,
    process: { argv: args, env: environment, platform: 'win32' },
    console,
    URL,
  };
  vm.runInNewContext(source, context);
  return new Promise((resolve) => setImmediate(() => resolve({
    loads, menu, webHandlers, requestFilter, permissionRequest, permissionCheck,
  })));
}

test('defaults to Adult, supports Kids startup and switches both ways', async () => {
  const adult = await startWrapper();
  assert.equal(adult.loads[0], 'http://127.0.0.1:4700/adult');
  adult.menu[0].submenu[1].click();
  adult.menu[0].submenu[0].click();
  assert.deepEqual(adult.loads.slice(1), ['http://127.0.0.1:4700/kids', 'http://127.0.0.1:4700/adult']);
  const kids = await startWrapper(['--edition=kids']);
  assert.equal(kids.loads[0], 'http://127.0.0.1:4700/kids');
});

test('blocks non-server network requests, external navigation and popups', async () => {
  const wrapper = await startWrapper();
  function cancelled(url) {
    let result;
    wrapper.requestFilter({ url }, (value) => { result = value.cancel; });
    return result;
  }
  assert.equal(cancelled('http://127.0.0.1:4700/api/chat'), false);
  assert.equal(cancelled('ws://127.0.0.1:4700/socket'), false);
  assert.equal(cancelled('https://example.com/'), true);
  assert.equal(cancelled('http://127.0.0.1:4701/'), true);
  assert.equal(cancelled('file:///C:/private.txt'), true);
  let prevented = false;
  wrapper.webHandlers['will-navigate']({ preventDefault: () => { prevented = true; } }, 'https://example.com/');
  assert.equal(prevented, true);
  assert.equal(wrapper.webHandlers.popup().action, 'deny');
});

test('permits media only for the local server', async () => {
  const wrapper = await startWrapper();
  const webContents = { getURL: () => 'http://127.0.0.1:4700/kids' };
  function allowed(permission, requestingUrl) {
    let result;
    wrapper.permissionRequest(webContents, permission, (value) => { result = value; }, { requestingUrl });
    return result;
  }
  assert.equal(allowed('media', 'http://127.0.0.1:4700/kids'), true);
  assert.equal(allowed('media', 'https://example.com/'), false);
  assert.equal(allowed('geolocation', 'http://127.0.0.1:4700/kids'), false);
  assert.equal(wrapper.permissionCheck(webContents, 'media', 'http://127.0.0.1:4700'), true);
  assert.equal(wrapper.permissionCheck(webContents, 'media', 'https://example.com'), false);
});
