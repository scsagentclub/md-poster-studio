const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('posterDesktop', {
  isElectron: true,
  platform: process.platform,
  beginExport: (options) => ipcRenderer.invoke('poster:begin-export', options),
  writeChunk: (id, bytes) => ipcRenderer.invoke('poster:write-chunk', id, bytes),
  endExport: (id, commit) => ipcRenderer.invoke('poster:end-export', id, commit),
  saveTextFile: (options) => ipcRenderer.invoke('poster:save-text', options),
  openTextFile: (options) => ipcRenderer.invoke('poster:open-text', options),
});
