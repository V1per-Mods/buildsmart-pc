const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('buildSmartDesktop', {
  isDesktop: true,
  version: '3.0.0',
  edition: 'Standalone Desktop Pro (.exe)',
  getHostSpecs: () => ipcRenderer.invoke('get-host-specs'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  windowControl: (action) => ipcRenderer.invoke('window-control', action),
});
