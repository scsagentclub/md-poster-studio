const { app, BrowserWindow, ipcMain, dialog, shell, session } = require('electron');
const path = require('path');
const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');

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

// Keep the destination in the main process. A failed export never replaces
// an existing file. Only the window that opened the dialog can write chunks.
const exportsInProgress = new Map();

async function finishExport(id, commit) {
  const job = exportsInProgress.get(id);
  if (!job) return;
  exportsInProgress.delete(id);
  job.owner.removeListener('destroyed', job.cancel);
  job.owner.removeListener('did-navigate', job.cancel);
  job.owner.removeListener('render-process-gone', job.cancel);
  try {
    await job.file.close();
    if (commit) {
      await fs.rename(job.temp, job.destination);
      return;
    }
  } catch (error) {
    await fs.unlink(job.temp).catch(() => {});
    throw error;
  }
  await fs.unlink(job.temp);
}

ipcMain.handle('poster:begin-export', async ({ sender }, { defaultPath, filters }) => {
  const win = BrowserWindow.fromWebContents(sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, { defaultPath, filters });
  if (canceled || !filePath || sender.isDestroyed()) return null;
  const id = randomUUID();
  const temp = path.join(path.dirname(filePath), `.md-poster-${id}.tmp`);
  const file = await fs.open(temp, 'wx');
  const cancel = () => finishExport(id, false).catch(console.error);
  exportsInProgress.set(id, { owner: sender, file, destination: filePath, temp, cancel });
  if (sender.isDestroyed()) {
    await cancel();
    return null;
  }
  sender.once('destroyed', cancel);
  sender.once('did-navigate', cancel);
  sender.once('render-process-gone', cancel);
  return { id, filePath };
});

ipcMain.handle('poster:write-chunk', async ({ sender }, id, bytes) => {
  const job = exportsInProgress.get(id);
  if (job?.owner !== sender || !(bytes instanceof Uint8Array)) throw Error('Invalid export');
  await job.file.writeFile(bytes);
});

ipcMain.handle('poster:end-export', async ({ sender }, id, commit) => {
  if (exportsInProgress.get(id)?.owner !== sender) throw Error('Invalid export');
  await finishExport(id, commit);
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
  await fs.writeFile(res.filePath, content, 'utf-8');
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
  const content = await fs.readFile(filePath, 'utf-8');
  return { canceled: false, filePath, content };
});
