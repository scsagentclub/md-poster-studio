const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('posterDesktop', {
  isElectron: true,
  platform: process.platform,
  saveBinaryFile: (options) => ipcRenderer.invoke('poster:save-binary', options),
  saveTextFile: (options) => ipcRenderer.invoke('poster:save-text', options),
  openTextFile: (options) => ipcRenderer.invoke('poster:open-text', options),
});
