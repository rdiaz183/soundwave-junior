const { app, BrowserWindow, screen, session } = require('electron');
const fs = require('fs');
const path = require('path');
const appVersion = require('./package.json').version;

function resolveEdition() {
  const arg = process.argv.find((a) => String(a).startsWith('--edition='));
  const envEd = process.env.SOUNDWAVE_MOBILE_EDITION || '';
  const raw = (arg ? arg.split('=')[1] : envEd).trim().toLowerCase();
  if (raw === 'adult') return 'adult';
  if (raw === 'kids' || raw === 'junior') return 'kids';
  return 'adult';
}

function attachAutoReloadWatcher(win, watchedPaths) {
  let reloadTimer = null;
  watchedPaths.forEach((filePath) => {
    try {
      fs.watchFile(filePath, { interval: 1000 }, (curr, prev) => {
        if (curr.mtimeMs === prev.mtimeMs || curr.size === 0) return;
        if (reloadTimer) clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => {
          if (win && !win.isDestroyed()) {
            win.webContents.reloadIgnoringCache();
          }
        }, 400);
      });
    } catch (_e) {}
  });
  win.on('closed', () => {
    if (reloadTimer) clearTimeout(reloadTimer);
    watchedPaths.forEach((filePath) => {
      try { fs.unwatchFile(filePath); } catch (_e) {}
    });
  });
}

function createWindow() {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => {
    callback(true);
  });
  const edition = resolveEdition();
  const isAdult = edition === 'adult';
  const targetFile = path.join(__dirname, isAdult ? 'adult-dashboard.html' : 'junior-dashboard.html');
  const { width: workW, height: workH } = screen.getPrimaryDisplay().workAreaSize;
  const winW = Math.min(1280, Math.max(420, Math.round(workW * 0.88)));
  const winH = Math.min(860, Math.max(580, Math.round(workH * 0.90)));
  const win = new BrowserWindow({
    width: winW,
    height: winH,
    minWidth: 340,
    minHeight: 540,
    center: true,
    show: false,
    title: (isAdult ? 'Soundwave Mobile — Adult Command Edition' : 'Soundwave Junior — Kid-Safe Studio') + ' (v' + appVersion + ')',
    icon: path.join(__dirname, 'decepticon-logo.png'),
    backgroundColor: '#050811',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  win.center();
  win.once('ready-to-show', () => {
    win.center();
    win.show();
  });
  win.loadFile(targetFile);
  attachAutoReloadWatcher(win, [targetFile, path.join(__dirname, 'index.html')]);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
