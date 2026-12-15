'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('droidboy', {
  getDevices: () => ipcRenderer.invoke('adb:devices'),
  listRemote: (serial, dir) => ipcRenderer.invoke('adb:listRemote', serial, dir),
  listLocal: (dir) => ipcRenderer.invoke('fs:listLocal', dir),
  homeInfo: () => ipcRenderer.invoke('fs:homeInfo'),
  mkdirRemote: (serial, dir) => ipcRenderer.invoke('adb:mkdirRemote', serial, dir),
  mkdirLocal: (dir) => ipcRenderer.invoke('fs:mkdirLocal', dir),
  deleteRemote: (serial, paths) => ipcRenderer.invoke('adb:deleteRemote', serial, paths),
  deleteLocal: (paths) => ipcRenderer.invoke('fs:deleteLocal', paths),
  renameRemote: (serial, from, to) => ipcRenderer.invoke('adb:renameRemote', serial, from, to),
  renameLocal: (from, to) => ipcRenderer.invoke('fs:renameLocal', from, to),
  moveLocal: (paths, destDir) => ipcRenderer.invoke('fs:moveLocal', paths, destDir),
  moveRemote: (serial, paths, destDir) => ipcRenderer.invoke('adb:moveRemote', serial, paths, destDir),
  transfer: (opts) => ipcRenderer.invoke('adb:transfer', opts),
  quickLook: (opts) => ipcRenderer.invoke('ql:preview', opts),
  previewImageData: (opts) => ipcRenderer.invoke('preview:imageData', opts),
  onTransferProgress: (cb) => ipcRenderer.on('transfer:progress', (_e, payload) => cb(payload)),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  pickAdb: () => ipcRenderer.invoke('dialog:pickAdb'),
  pickFolder: () => ipcRenderer.invoke('dialog:pickFolder'),
  pickFiles: () => ipcRenderer.invoke('dialog:pickFiles'),
  copyImage: (dataUrl) => ipcRenderer.invoke('clipboard:copyImage', dataUrl),
  copyText: (text) => ipcRenderer.invoke('clipboard:copyText', text),
  getPathForFile: (file) => webUtils.getPathForFile(file),
});
