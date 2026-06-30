const { contextBridge, ipcRenderer } = require("electron");

const api = {
  openPdfs: () => ipcRenderer.invoke("dialog:openPdfs"),
  parsePdf: (filePath: string) => ipcRenderer.invoke("parser:parsePdf", filePath),
  parsePdfs: (filePaths: string[]) => ipcRenderer.invoke("parser:parsePdfs", filePaths)
};

contextBridge.exposeInMainWorld("electronAPI", api);
