const { app, BrowserWindow, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const appRoot = app.isPackaged ? app.getAppPath() : path.join(__dirname, '..');
const envFile = app.isPackaged ? path.join(app.getPath('userData'), '.env') : path.join(appRoot, '.env');
function ensureEnvFile() {
  if (fs.existsSync(envFile)) return;
  fs.mkdirSync(path.dirname(envFile), { recursive: true });
  const template = path.join(appRoot, '.env.example');
  if (fs.existsSync(template)) fs.copyFileSync(template, envFile);
}
ensureEnvFile();
require('dotenv').config({ path: envFile });
const port = Number(process.env.PORT || 3000);
const url = `http://127.0.0.1:${port}`;
let backend, mainWindow;
function healthCheck() {
  return new Promise(resolve => {
    const req = http.get(`${url}/health`, res => { res.resume(); resolve(res.statusCode === 200); });
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => { req.destroy(); resolve(false); });
  });
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitForServer() {
  for (let i = 0; i < 60; i++) { if (await healthCheck()) return true; await wait(500); }
  return false;
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1000, minHeight: 680, show: false,
    title: 'MTAZAMO & KENNY AGRO ERP PRO', autoHideMenuBar: true,
    backgroundColor: '#f5f7fb',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (target.startsWith('https://')) shell.openExternal(target);
    return { action: 'deny' };
  });
  return mainWindow;
}
app.whenReady().then(async () => {
  const win = createWindow();
  try {
    const dbConfigured = Boolean(process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('CHANGE_THIS_PASSWORD'));
    const secretConfigured = Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32 && !process.env.JWT_SECRET.includes('CHANGE_TO_A_RANDOM_SECRET'));
    if (!dbConfigured || !secretConfigured) {
      const result = await dialog.showMessageBox(win, {
        type: 'warning', title: 'Sanidi ERP mara ya kwanza',
        message: 'ERP inahitaji taarifa za database kabla ya kuanza.',
        detail: `Fungua faili hili kwa Notepad, weka DATABASE_URL na JWT_SECRET ya kipekee, hifadhi, kisha fungua ERP tena.\n\n${envFile}`,
        buttons: ['Fungua faili la mipangilio', 'Funga']
      });
      if (result.response === 0) await shell.openPath(envFile);
      app.quit(); return;
    }
    if (!(await healthCheck())) backend = require(path.join(appRoot, 'backend', 'server.js'));
    if (await waitForServer()) await win.loadURL(url);
    else {
      const result = await dialog.showMessageBox(win, {
        type: 'error', title: 'ERP haijaweza kuanza',
        message: 'Imeshindikana kuunganisha database.',
        detail: `Hakikisha PostgreSQL inaendelea, database ipo, na taarifa ni sahihi.\nFaili la mipangilio: ${envFile}`,
        buttons: ['Fungua mipangilio', 'Funga']
      });
      if (result.response === 0) await shell.openPath(envFile);
      app.quit();
    }
  } catch (err) {
    await dialog.showMessageBox(win, { type: 'error', title: 'ERP startup error',
      message: 'Programu imeshindwa kuanzisha huduma ya ndani.',
      detail: `${err.message}\nMipangilio: ${envFile}`, buttons: ['Funga'] });
    app.quit();
  }
});
app.on('before-quit', () => {
  if (backend && backend.server && backend.server.listening) backend.server.close(() => backend.pool && backend.pool.end().catch(() => {}));
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
