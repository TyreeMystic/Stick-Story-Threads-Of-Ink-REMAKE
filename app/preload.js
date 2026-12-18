const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('stickApp', {
  isApp: true,
  isExpApp: true,
  check: () => ipcRenderer.invoke('upd:check'),
  apply: () => ipcRenderer.invoke('upd:apply'),
  shortcut: () => ipcRenderer.invoke('app:shortcut'),
  appCheck: () => ipcRenderer.invoke('app:check'),
  appUpdate: () => ipcRenderer.invoke('app:update')
});
