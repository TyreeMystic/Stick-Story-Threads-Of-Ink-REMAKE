const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('stickApp', {
  isApp: true,
  discordReady: process.argv.includes('--stick-discord'),
  discord: data => ipcRenderer.send('discord:activity',data),
  displaySync: enabled => ipcRenderer.invoke('display:sync', enabled),
  check: () => ipcRenderer.invoke('upd:check'),
  apply: () => ipcRenderer.invoke('upd:apply'),
  rollbackList: () => ipcRenderer.invoke('rollback:list'),
  rollbackApply: (build,saves) => ipcRenderer.invoke('rollback:apply',build,saves),
  rollbackData: () => ipcRenderer.invoke('rollback:data'),
  rollbackFinish: () => ipcRenderer.invoke('rollback:finish'),
  shortcut: () => ipcRenderer.invoke('app:shortcut'),
  appCheck: () => ipcRenderer.invoke('app:check'),
  appUpdate: () => ipcRenderer.invoke('app:update')
});
