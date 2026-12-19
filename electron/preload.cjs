const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('buildSmartDesktop', {
  isDesktop: true,
  version: '2.6.0',
  edition: 'Desktop Pro (.exe)',
  getHostSpecs: () => ipcRenderer.invoke('get-host-specs'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
});
