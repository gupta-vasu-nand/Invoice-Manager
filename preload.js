const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // Add any safe APIs you want to expose to the renderer
    platform: process.platform
});