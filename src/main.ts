import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import started from 'electron-squirrel-startup';
import { registerExtensionBridge } from './main/ipc/extension-bridge';
import { registerProctoringIpc } from './main/ipc/proctoring';
import { ProcessMonitor } from './main/proctoring/process-monitor';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();

  return mainWindow;
};

const processMonitor = new ProcessMonitor();
let disposeProctoringIpc: (() => void) | undefined;
let disposeExtensionBridge: (() => void) | undefined;

app.whenReady().then(() => {
  createWindow();

  disposeProctoringIpc = registerProctoringIpc(processMonitor);
  disposeExtensionBridge = registerExtensionBridge(processMonitor);
  processMonitor.start();
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  disposeProctoringIpc?.();
  disposeExtensionBridge?.();
  processMonitor.stop();
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
