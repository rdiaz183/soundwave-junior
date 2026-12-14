const { app, BrowserWindow, session } = require('electron');
const path = require('path');

function resolveEdition() {
  const arg = process.argv.find((a) => String(a).startsWith('--edition='));
  const envEd = process.env.SOUNDWAVE_MOBILE_EDITION || '';
  const raw = (arg ? arg.split('=')[1] : envEd).trim().toLowerCase();
  if (raw === 'adult') return 'adult';
  if (raw === 'kids' || raw === 'junior') return 'kids';
  return 'adult';
}

function createWindow() {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => {
    callback(true);
  });
  const edition = resolveEdition();
  const isAdult = edition === 'adult';
  const win = new BrowserWindow({
    width: 460,
    height: 860,
    minWidth: 340,
    minHeight: 580,
    title: isAdult ? 'Soundwave Mobile — Adult Command Edition' : 'Soundwave Junior — Kid-Safe Studio',
    icon: path.join(__dirname, 'decepticon-logo.png'),
    backgroundColor: '#050811',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  win.loadFile(path.join(__dirname, isAdult ? 'adult-dashboard.html' : 'junior-dashboard.html'));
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
