const { app, BrowserWindow, Menu, dialog, screen } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

app.setName('Realm Tournament');
if (process.platform === 'win32') app.setAppUserModelId('com.realmtournament.game');
// Let old or blocked graphics drivers try to run the game, and allow software drawing when no GPU is usable.
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
try { app.setPath('userData', path.join(app.getPath('appData'), 'Realm Tournament')); } catch (e) {}

const distDir = path.join(__dirname, 'dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav'
};

function listenOn(server, port, maxPort) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      server.removeListener('listening', onListening);
      if (err && err.code === 'EADDRINUSE' && port < maxPort) {
        listenOn(server, port + 1, maxPort).then(resolve, reject);
      } else reject(err);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      resolve(port);
    };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, '127.0.0.1');
  });
}

function startServer() {
  const root = path.resolve(distDir);
  const prefix = root + path.sep;
  const server = http.createServer((req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      let rel = decodeURIComponent(reqUrl.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      rel = rel.replace(/^\/+/, '');
      const target = path.resolve(distDir, rel);
      if (target !== root && !target.startsWith(prefix)) {
        res.writeHead(403); res.end('Forbidden'); return;
      }
      fs.readFile(target, (err, data) => {
        if (err) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
          'Content-Length': data.length,
          'Cache-Control': 'no-cache'
        });
        if (req.method === 'HEAD') res.end(); else res.end(data);
      });
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Server error');
    }
  });
  return listenOn(server, 47831, 47931).then((port) => ({ server, port }));
}

function fitWindowedSize(workArea, maxW, maxH) {
  let w = Math.min(maxW, workArea.width);
  let h = Math.min(maxH, workArea.height);
  if (w * 9 / 16 > h) w = Math.round(h * 16 / 9);
  else h = Math.round(w * 9 / 16);
  return { width: Math.max(640, w), height: Math.max(360, h) };
}

const gotLock = app.requestSingleInstanceLock();
let mainWindow = null;
let httpServer = null;

if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    let port;
    try {
      const started = await startServer();
      httpServer = started.server;
      port = started.port;
    } catch (err) {
      dialog.showErrorBox('Realm Tournament', 'The game could not start its local server.\n\n' + (err && err.message ? err.message : String(err)));
      app.quit();
      return;
    }

    Menu.setApplicationMenu(null);
    const display = screen.getPrimaryDisplay();
    const base = fitWindowedSize(display.workAreaSize, 1600, 900);
    const appUrl = 'http://127.0.0.1:' + port + '/';
    mainWindow = new BrowserWindow({
      width: base.width,
      height: base.height,
      minWidth: Math.min(960, display.workAreaSize.width),
      minHeight: Math.min(540, display.workAreaSize.height),
      fullscreen: true,
      backgroundColor: '#07051c',
      title: 'Realm Tournament',
      icon: path.join(__dirname, 'icon.ico'),
      show: false,
      autoHideMenuBar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
        backgroundThrottling: false
      }
    });
    mainWindow.once('ready-to-show', () => mainWindow.show());
    mainWindow.once('show', () => { if (!mainWindow.isFullScreen()) mainWindow.setFullScreen(true); });
    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (!url.startsWith(appUrl)) event.preventDefault();
    });
    mainWindow.webContents.on('before-input-event', (event, input) => {
      if (input.type === 'keyDown' && input.key === 'F11') {
        event.preventDefault();
        mainWindow.setFullScreen(!mainWindow.isFullScreen());
      }
    });
    mainWindow.on('closed', () => { mainWindow = null; });
    mainWindow.loadURL(appUrl + 'index.html');
  });

  app.on('window-all-closed', () => { app.quit(); });
  app.on('will-quit', () => {
    if (httpServer) { try { httpServer.close(); } catch (e) {} }
  });
}
