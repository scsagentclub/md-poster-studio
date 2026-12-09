const { app, BrowserWindow, ipcMain, dialog, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const win = new BrowserWindow({
    width: 1460,
    height: 920,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: '#09090b',
    title: '墨绘 Poster Studio · 离线 Markdown 海报工坊',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Allow Local Font Access API inside our offline desktop app
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'local-fonts' || permission === 'clipboard-sanitized-write') {
      callback(true);
    } else {
      callback(false);
    }
  });

  // Open external links in system browser instead of inside app
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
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

// ================= Native Offline File IPC =================

ipcMain.handle('poster:save-binary', async (event, { defaultPath, dataBase64, filters }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const res = await dialog.showSaveDialog(win, {
    defaultPath,
    filters: filters || [{ name: 'All Files', extensions: ['*'] }],
  });
  if (res.canceled || !res.filePath) {
    return { canceled: true };
  }
  const buffer = Buffer.from(dataBase64, 'base64');
  fs.writeFileSync(res.filePath, buffer);
  return { canceled: false, filePath: res.filePath };
});

ipcMain.handle('poster:save-text', async (event, { defaultPath, content, filters }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const res = await dialog.showSaveDialog(win, {
    defaultPath,
    filters: filters || [{ name: 'All Files', extensions: ['*'] }],
  });
  if (res.canceled || !res.filePath) {
    return { canceled: true };
  }
  fs.writeFileSync(res.filePath, content, 'utf-8');
  return { canceled: false, filePath: res.filePath };
});

ipcMain.handle('poster:open-text', async (event, { filters }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const res = await dialog.showOpenDialog(win, {
    properties: ['openFile'],
    filters: filters || [
      { name: 'Markdown / Poster Project', extensions: ['md', 'markdown', 'txt', 'json'] },
    ],
  });
  if (res.canceled || !res.filePaths?.[0]) {
    return { canceled: true };
  }
  const filePath = res.filePaths[0];
  const content = fs.readFileSync(filePath, 'utf-8');
  return { canceled: false, filePath, content };
});
