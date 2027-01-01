const { app, BrowserWindow, Menu, Tray, shell, nativeImage, screen } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');

const APP_NAME = 'DeutschDeck';
app.setName(APP_NAME);
try { app.setPath('userData', path.join(app.getPath('appData'), APP_NAME)); } catch {}
const DEFAULT_PORT = 3857;
const ROOT_DIR = path.resolve(__dirname, '..');
const SERVER_ENTRY = path.join(ROOT_DIR, 'dist-server', 'index.cjs');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ICON_PATH = path.join(ROOT_DIR, 'public', 'icon-512.png');
const IS_SMOKE = process.argv.includes('--smoke-test');

let mainWindow = null;
let tray = null;
let serverProc = null;
let activePort = DEFAULT_PORT;
let isQuitting = false;
let serverLogs = [];

function recordLog(chunk) {
  const txt = String(chunk || '').trim();
  if (!txt) return;
  for (const line of txt.split(/\r?\n/)) {
    serverLogs.push(line);
    if (serverLogs.length > 200) serverLogs.shift();
  }
}

function probePortFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once('error', () => resolve(false));
    srv.once('listening', () => srv.close(() => resolve(true)));
    srv.listen(port, '127.0.0.1');
  });
}

async function pickPort() {
  if (await probePortFree(DEFAULT_PORT)) return DEFAULT_PORT;
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      srv.close(() => resolve(addr.port));
    });
    srv.on('error', reject);
  });
}

function waitForHttp(port, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(`http://127.0.0.1:${port}/`, (res) => {
        res.resume();
        resolve(res.statusCode || 200);
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Server did not respond within ${timeoutMs}ms. Logs:\n${serverLogs.slice(-20).join('\n')}`));
        } else {
          setTimeout(attempt, 180);
        }
      });
      req.setTimeout(2000, () => req.destroy());
    };
    attempt();
  });
}

function stopServer() {
  if (!serverProc) return;
  const p = serverProc;
  serverProc = null;
  try { p.kill('SIGTERM'); } catch {}
  setTimeout(() => {
    try { if (p.exitCode === null) p.kill('SIGKILL'); } catch {}
  }, 1500).unref?.();
}

async function startServer() {
  stopServer();
  activePort = await pickPort();
  const userDataDir = app.getPath('userData');
  const dataDir = path.join(userDataDir, 'data');
  fs.mkdirSync(dataDir, { recursive: true });

  serverProc = spawn(process.execPath, [SERVER_ENTRY], {
    cwd: userDataDir,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: '1',
      HOST: '127.0.0.1',
      PORT: String(activePort),
      DEUTSCHDECK_DIST_DIR: DIST_DIR,
      NODE_NO_WARNINGS: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  serverProc.stdout.on('data', recordLog);
  serverProc.stderr.on('data', recordLog);
  serverProc.on('exit', (code) => {
    recordLog(`[${APP_NAME}] server exited with code ${code}`);
  });

  await waitForHttp(activePort);
  return activePort;
}

function buildMenu() {
  const template = [
    ...(process.platform === 'darwin'
      ? [{
          label: APP_NAME,
          submenu: [
            { role: 'about' },
            { type: 'separator' },
            { label: 'Open Data Folder', click: () => shell.openPath(path.join(app.getPath('userData'), 'data')) },
            { label: 'Open in Browser', click: () => shell.openExternal(`http://127.0.0.1:${activePort}/`) },
            { label: 'Restart Local Server', click: () => startServer().then(() => mainWindow?.loadURL(`http://127.0.0.1:${activePort}/`)).catch(() => {}) },
            { type: 'separator' },
            { role: 'hide' },
            { role: 'hideOthers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' },
          ],
        }]
      : [{
          label: 'File',
          submenu: [
            { label: 'Open Data Folder', click: () => shell.openPath(path.join(app.getPath('userData'), 'data')) },
            { label: 'Open in Browser', click: () => shell.openExternal(`http://127.0.0.1:${activePort}/`) },
            { label: 'Restart Local Server', click: () => startServer().then(() => mainWindow?.loadURL(`http://127.0.0.1:${activePort}/`)).catch(() => {}) },
            { type: 'separator' },
            { role: 'quit' },
          ],
        }]),
    { role: 'editMenu' },
    { role: 'viewMenu' },
    { role: 'windowMenu' },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createTray() {
  if (!fs.existsSync(ICON_PATH)) return;
  const icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 18, height: 18 });
  tray = new Tray(icon);
  tray.setToolTip(`${APP_NAME} — Local Server :${activePort}`);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: `Open ${APP_NAME}`, click: () => { mainWindow?.show(); mainWindow?.focus(); } },
    { label: 'Open in Browser', click: () => shell.openExternal(`http://127.0.0.1:${activePort}/`) },
    { label: 'Open Data Folder', click: () => shell.openPath(path.join(app.getPath('userData'), 'data')) },
    { type: 'separator' },
    { label: 'Restart Server', click: () => startServer().then(() => mainWindow?.loadURL(`http://127.0.0.1:${activePort}/`)).catch(() => {}) },
    { type: 'separator' },
    { label: `Quit ${APP_NAME}`, click: () => { isQuitting = true; app.quit(); } },
  ]));
}

function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea;
  if (process.platform === 'darwin' && app.dock && fs.existsSync(ICON_PATH)) {
    try { app.dock.setIcon(ICON_PATH); } catch {}
  }
  mainWindow = new BrowserWindow({
    width: Math.min(wa.width, 1440),
    height: Math.min(wa.height, 920),
    minWidth: 960,
    minHeight: 640,
    title: APP_NAME,
    backgroundColor: '#f3efe6',
    icon: fs.existsSync(ICON_PATH) ? nativeImage.createFromPath(ICON_PATH) : undefined,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    if (!IS_SMOKE) mainWindow.show();
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !url.startsWith(`http://127.0.0.1:${activePort}`)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });
  mainWindow.on('close', (e) => {
    if (process.platform === 'darwin' && !isQuitting && !IS_SMOKE) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.loadURL(`http://127.0.0.1:${activePort}/`);
}

const gotLock = IS_SMOKE ? true : app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  if (app && app.commandLine) {
    app.commandLine.appendSwitch('ignore-gpu-blocklist');
    app.commandLine.appendSwitch('enable-gpu-rasterization');
    app.commandLine.appendSwitch('enable-accelerated-2d-canvas');
  }

  app.whenReady().then(async () => {
    try {
      await startServer();
      buildMenu();
      createWindow();
      createTray();
      if (IS_SMOKE) {
        const errors = [];
        mainWindow.webContents.on('did-fail-load', (_e, code, desc) => errors.push(`did-fail-load ${code}: ${desc}`));
        setTimeout(() => {
          console.log(`${APP_NAME.toUpperCase()}_SMOKE_REPORT=` + JSON.stringify({ smokeOk: errors.length === 0, port: activePort, errors }));
          isQuitting = true;
          stopServer();
          app.exit(errors.length === 0 ? 0 : 1);
        }, 3000);
      }
    } catch (err) {
      console.error(`[${APP_NAME}] startup error:`, err);
      stopServer();
      app.exit(1);
    }
  });

  app.on('activate', () => {
    if (!mainWindow || mainWindow.isDestroyed()) createWindow();
    else { mainWindow.show(); mainWindow.focus(); }
  });

  app.on('before-quit', () => {
    isQuitting = true;
    stopServer();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin' || isQuitting || IS_SMOKE) {
      stopServer();
      app.quit();
    }
  });
}
