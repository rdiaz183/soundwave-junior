const { app, BrowserWindow, session } = require('electron');
const path = require('path');

function createWindow() {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, callback) => {
    callback(true);
  });
  const win = new BrowserWindow({
    width: 460,
    height: 860,
    minWidth: 340,
    minHeight: 580,
    title: 'Soundwave Junior',
    icon: path.join(__dirname, 'decepticon-logo.png'),
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  win.loadFile(path.join(__dirname, 'index.html'));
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
