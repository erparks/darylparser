import { app, BrowserWindow, dialog, ipcMain } from "electron";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { parseFinancialHighlights } from "../src/parser/parseFinancialHighlights.js";

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: join(app.getAppPath(), "dist-electron", "electron", "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL as string);
    mainWindow.webContents.openDevTools({ mode: "detach" });
    return;
  }

  void mainWindow.loadFile(join(app.getAppPath(), "dist", "index.html"));
}

app.whenReady().then(() => {
  ipcMain.handle("dialog:openPdfs", async () => {
    const result = await dialog.showOpenDialog({
      title: "Select financial statement PDFs",
      properties: ["openFile", "multiSelections"],
      filters: [{ name: "PDF Files", extensions: ["pdf"] }]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return [];
    }
    return result.filePaths;
  });

  ipcMain.handle("parser:parsePdf", async (_, filePath: string) => {
    if (!filePath || !existsSync(filePath)) {
      throw new Error("Selected file does not exist.");
    }
    return parseFinancialHighlights(filePath);
  });

  ipcMain.handle("parser:parsePdfs", async (_, filePaths: string[]) => {
    if (!Array.isArray(filePaths) || filePaths.length === 0) {
      throw new Error("No PDF files were selected.");
    }

    const missingPath = filePaths.find((filePath) => !filePath || !existsSync(filePath));
    if (missingPath) {
      throw new Error(`Selected file does not exist: ${missingPath}`);
    }

    return Promise.all(filePaths.map((filePath) => parseFinancialHighlights(filePath)));
  });

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
