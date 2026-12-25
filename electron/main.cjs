'use strict';

const path = require('path');
const fs = require('fs');
const { app, BrowserWindow, shell } = require('electron');

const DEFAULT_SERVER_URL = process.env.TYPAHOLIC_SERVER_URL || '';
const DIST_INDEX = path.join(__dirname, '..', 'dist', 'index.html');
const ICON_PATH = path.join(__dirname, '..', 'public', 'icons', 'icon-512.png');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#11121F',
    title: 'TYPAHOLIC: ARENA KEYBOARD',
    autoHideMenuBar: true,
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Open external links outside the Electron window
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  if (DEFAULT_SERVER_URL) {
    win.loadURL(DEFAULT_SERVER_URL).catch(() => {
      if (fs.existsSync(DIST_INDEX)) {
        win.loadFile(DIST_INDEX);
      }
    });
  } else if (fs.existsSync(DIST_INDEX)) {
    win.loadFile(DIST_INDEX);
  } else {
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
      '<!doctype html><html><body style="background:#11121F;color:#EFEAD8;font-family:monospace;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center;"><div><h2 style="color:#F0B93C">TYPAHOLIC</h2><p>Set TYPAHOLIC_SERVER_URL or run <code>npm run build</code> first.</p></div></body></html>'
    ));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
