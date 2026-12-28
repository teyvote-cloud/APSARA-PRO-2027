const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronWindow", {
  isElectron: true,
  minimize: () => ipcRenderer.invoke("window:minimize"),
  toggleMaximize: () => ipcRenderer.invoke("window:toggle-maximize"),
  close: () => ipcRenderer.invoke("window:close"),
  isMaximized: () => ipcRenderer.invoke("window:is-maximized"),
  onMaximizeChanged: (callback) => {
    if (typeof callback !== "function") return () => {};
    const listener = (_event, isMaximized) => {
      callback(Boolean(isMaximized));
    };
    ipcRenderer.on("window:maximize-changed", listener);
    return () => {
      ipcRenderer.removeListener("window:maximize-changed", listener);
    };
  },
});
