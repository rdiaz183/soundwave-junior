const { app, BrowserWindow, Menu, dialog, screen, session } = require('electron');
const path = require('path');
const appVersion = require('./package.json').version;

const SERVER_ORIGIN = 'http://127.0.0.1:4700';

function resolveEdition() {
  const arg = process.argv.find((a) => String(a).startsWith('--edition='));
  const raw = (arg ? arg.slice('--edition='.length) : (process.env.SOUNDWAVE_MOBILE_EDITION || '')).trim().toLowerCase();
  return raw === 'kids' || raw === 'junior' ? 'kids' : 'adult';
}

function isLocalRequest(address) {
  try {
    const url = new URL(address);
    if (url.protocol === 'data:') return true;
    if (url.protocol === 'blob:') return url.origin === SERVER_ORIGIN;
    return (url.protocol === 'http:' || url.protocol === 'ws:') &&
      url.hostname === '127.0.0.1' && url.port === '4700';
  } catch {
    return false;
  }
}

function createWindow() {
  const { width: workW, height: workH } = screen.getPrimaryDisplay().workAreaSize;
  const win = new BrowserWindow({
    width: Math.min(1280, Math.max(420, Math.round(workW * 0.88))),
    height: Math.min(860, Math.max(580, Math.round(workH * 0.90))),
    minWidth: 340,
    minHeight: 540,
    center: true,
    show: false,
    title: 'Soundwave OS (v' + appVersion + ')',
    icon: path.join(__dirname, 'decepticon-logo.png'),
    backgroundColor: '#050811',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  let edition = resolveEdition();
  let errorDialogOpen = false;
  function loadEdition(nextEdition) {
    edition = nextEdition;
    win.loadURL(`${SERVER_ORIGIN}/${edition}`).catch((error) => {
      console.error('Unable to load Soundwave dashboard:', error.message);
    });
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'Dashboard',
      submenu: [
        { label: 'Adult', accelerator: 'CmdOrCtrl+Shift+A', click: () => loadEdition('adult') },
        { label: 'Kids', accelerator: 'CmdOrCtrl+Shift+K', click: () => loadEdition('kids') },
        { type: 'separator' },
        { role: 'reload' },
        { role: 'quit' },
      ],
    },
  ]));

  win.webContents.on('will-navigate', (event, url) => {
    if (!isLocalRequest(url) || !url.startsWith(SERVER_ORIGIN + '/')) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('did-fail-load', async (_event, code, description, _url, isMainFrame) => {
    if (!isMainFrame || code === -3 || errorDialogOpen || win.isDestroyed()) return;
    errorDialogOpen = true;
    win.show();
    const result = await dialog.showMessageBox(win, {
      type: 'error',
      title: 'Soundwave server unavailable',
      message: `Could not load the ${edition} dashboard from ${SERVER_ORIGIN}.`,
      detail: `${description} (${code}). Start the local Soundwave server, then retry.`,
      buttons: ['Retry', 'Close'],
      defaultId: 0,
      cancelId: 1,
    });
    errorDialogOpen = false;
    if (win.isDestroyed()) return;
    if (result.response === 0) loadEdition(edition);
    else win.close();
  });
  win.once('ready-to-show', () => win.show());
  loadEdition(edition);
}

app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    callback({ cancel: !isLocalRequest(details.url) });
  });
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    callback(permission === 'media' && isLocalRequest(details.requestingUrl || webContents.getURL()));
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
    return permission === 'media' && requestingOrigin === SERVER_ORIGIN;
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
