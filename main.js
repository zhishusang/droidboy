'use strict';
const { app, BrowserWindow, ipcMain, dialog, clipboard, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const { spawn } = require('node:child_process');
const adb = require('./lib/adb');

let mainWindow = null;

// ---------------------------------------------------------------------------
// Settings (userData/settings.json): { adbPath: string, lang: 'zh'|'en' }
// ---------------------------------------------------------------------------
function settingsFile() {
  return path.join(app.getPath('userData'), 'settings.json');
}
function loadSettings() {
  try {
    return JSON.parse(fs.readFileSync(settingsFile(), 'utf8'));
  } catch {
    return {};
  }
}
function saveSettings(s) {
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(s, null, 2));
}

function bundledAdbPath() {
  // In the packaged app, vendor/ ships via extraResources.
  const packaged = path.join(process.resourcesPath || '', 'vendor', 'adb', 'adb');
  if (app.isPackaged && fs.existsSync(packaged)) return packaged;
  return path.join(__dirname, 'vendor', 'adb', 'adb');
}

function resolveAdbPath() {
  const s = loadSettings();
  if (s.adbPath && fs.existsSync(s.adbPath)) return s.adbPath;
  return bundledAdbPath();
}

// ---------------------------------------------------------------------------
// adb runner
// ---------------------------------------------------------------------------
function runAdb(args, { timeoutMs = 30000 } = {}) {
  return new Promise((resolve) => {
    const adbPath = resolveAdbPath();
    let child;
    try {
      child = spawn(adbPath, args, { windowsHide: true });
    } catch (err) {
      resolve({ ok: false, code: -1, stdout: '', stderr: String(err) });
      return;
    }
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
    }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
    child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout, stderr: stderr + String(err) });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr });
    });
  });
}

function runAdbStreaming(args, onChunk, { timeoutMs = 0 } = {}) {
  return new Promise((resolve) => {
    const adbPath = resolveAdbPath();
    let child;
    try {
      child = spawn(adbPath, args, { windowsHide: true });
    } catch (err) {
      resolve({ ok: false, code: -1, output: String(err) });
      return;
    }
    let output = '';
    let timer = null;
    if (timeoutMs > 0) {
      timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch { /* gone */ } }, timeoutMs);
    }
    const handle = (d) => {
      const text = d.toString('utf8');
      output += text;
      if (onChunk) onChunk(text);
    };
    child.stdout.on('data', handle);
    child.stderr.on('data', handle);
    child.on('error', (err) => {
      if (timer) clearTimeout(timer);
      resolve({ ok: false, code: -1, output: output + String(err) });
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({ ok: code === 0, code, output });
    });
  });
}

// ---------------------------------------------------------------------------
// IPC: devices & listings
// ---------------------------------------------------------------------------
ipcMain.handle('adb:devices', async () => {
  const r = await runAdb(adb.devicesArgs(), { timeoutMs: 15000 });
  if (!r.ok && !r.stdout) {
    return { ok: false, error: r.stderr || 'adb failed to run', devices: [], adbPath: resolveAdbPath() };
  }
  return { ok: true, devices: adb.parseDevices(r.stdout), adbPath: resolveAdbPath() };
});

ipcMain.handle('adb:listRemote', async (_e, serial, dir) => {
  let r = await runAdb(adb.listRemoteArgs(serial, dir, true), { timeoutMs: 30000 });
  let entries = adb.parseLsLa(r.stdout);
  // Some shells reject `--`; retry without it if we got nothing usable.
  if (entries.length === 0 && (/unknown option|invalid option|unrecognized/i.test(r.stderr + r.stdout) || !r.ok)) {
    const retry = await runAdb(adb.listRemoteArgs(serial, dir, false), { timeoutMs: 30000 });
    const retryEntries = adb.parseLsLa(retry.stdout);
    if (retryEntries.length > 0 || retry.ok) {
      r = retry;
      entries = retryEntries;
    }
  }
  const errText = (r.stderr || '').trim();
  if (!r.ok && entries.length === 0) {
    return { ok: false, error: errText || r.stdout.trim() || 'ls failed', entries: [] };
  }
  if (/No such file or directory|Permission denied|Not a directory/i.test(r.stdout) && entries.length === 0) {
    return { ok: false, error: r.stdout.trim(), entries: [] };
  }
  return { ok: true, entries };
});

ipcMain.handle('fs:listLocal', async (_e, dir) => {
  try {
    const names = await fsp.readdir(dir);
    const entries = [];
    for (const name of names) {
      const full = path.join(dir, name);
      try {
        const st = await fsp.lstat(full);
        entries.push({
          name,
          type: st.isDirectory() ? 'dir' : st.isSymbolicLink() ? 'link' : 'file',
          size: st.isFile() ? st.size : null,
          mtime: st.mtimeMs,
        });
      } catch {
        entries.push({ name, type: 'other', size: null, mtime: null });
      }
    }
    return { ok: true, entries };
  } catch (err) {
    return { ok: false, error: String(err.message || err), entries: [] };
  }
});

ipcMain.handle('fs:homeInfo', async () => ({
  home: os.homedir(),
  downloads: path.join(os.homedir(), 'Downloads'),
}));

// ---------------------------------------------------------------------------
// IPC: mutations
// ---------------------------------------------------------------------------
ipcMain.handle('adb:mkdirRemote', async (_e, serial, dir) => {
  const r = await runAdb(adb.mkdirRemoteArgs(serial, dir));
  return { ok: r.ok, error: r.ok ? '' : (r.stderr || r.stdout).trim() };
});

ipcMain.handle('fs:mkdirLocal', async (_e, dir) => {
  try {
    await fsp.mkdir(dir, { recursive: false });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
});

ipcMain.handle('adb:deleteRemote', async (_e, serial, paths) => {
  const r = await runAdb(adb.deleteRemoteArgs(serial, paths), { timeoutMs: 120000 });
  return { ok: r.ok, error: r.ok ? '' : (r.stderr || r.stdout).trim() };
});

ipcMain.handle('fs:deleteLocal', async (_e, paths) => {
  const errors = [];
  for (const p of paths) {
    try {
      await fsp.rm(p, { recursive: true, force: false });
    } catch (err) {
      errors.push(p + ': ' + String(err.message || err));
    }
  }
  return { ok: errors.length === 0, error: errors.join('\n') };
});

ipcMain.handle('adb:renameRemote', async (_e, serial, from, to) => {
  const r = await runAdb(adb.renameRemoteArgs(serial, from, to));
  return { ok: r.ok, error: r.ok ? '' : (r.stderr || r.stdout).trim() };
});

ipcMain.handle('fs:renameLocal', async (_e, from, to) => {
  try {
    await fsp.rename(from, to);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
});

ipcMain.handle('fs:moveLocal', async (_e, paths, destDir) => {
  const errors = [];
  for (const p of paths) {
    try {
      await fsp.rename(p, path.join(destDir, path.basename(p)));
    } catch (err) {
      errors.push(path.basename(p) + ': ' + String(err.message || err));
    }
  }
  return { ok: errors.length === 0, error: errors.join('\n') };
});

ipcMain.handle('adb:moveRemote', async (_e, serial, paths, destDir) => {
  const r = await runAdb(adb.moveRemoteArgs(serial, paths, destDir));
  return { ok: r.ok, error: r.ok ? '' : (r.stderr || r.stdout).trim() };
});

// ---------------------------------------------------------------------------
// IPC: transfers (streamed progress events)
// ---------------------------------------------------------------------------
ipcMain.handle('adb:transfer', async (event, { direction, serial, items, destDir }) => {
  // items: absolute source paths (local for push, remote for pull)
  const results = [];
  for (let i = 0; i < items.length; i += 1) {
    const src = items[i];
    const name = adb.baseName(src);
    const started = Date.now();
    const args = direction === 'push'
      ? adb.pushArgs(serial, src, destDir)
      : adb.pullArgs(serial, src, destDir);
    let lastPercent = null;
    const sendProgress = (extra) => {
      if (!event.sender.isDestroyed()) {
        event.sender.send('transfer:progress', {
          index: i, total: items.length, name, direction,
          percent: lastPercent, elapsedMs: Date.now() - started, ...extra,
        });
      }
    };
    sendProgress({ phase: 'start' });
    const tick = setInterval(() => sendProgress({ phase: 'running' }), 500);
    const r = await runAdbStreaming(args, (chunk) => {
      const pct = adb.parseProgressPercent(chunk);
      if (pct !== null) lastPercent = pct;
      sendProgress({ phase: 'running' });
    });
    clearInterval(tick);
    const summary = adb.parseTransferSummary(r.output);
    const result = {
      name,
      ok: r.ok,
      summary,
      error: r.ok ? '' : r.output.trim().split(/\r?\n/).slice(-3).join(' '),
    };
    results.push(result);
    sendProgress({ phase: 'done', ok: r.ok, summary, error: result.error });
  }
  return { ok: results.every((r) => r.ok), results };
});

// ---------------------------------------------------------------------------
// IPC: Quick Look preview (macOS qlmanage). Remote files are pulled to a
// temp cache first, then previewed locally.
// ---------------------------------------------------------------------------
function openQuickLook(filePaths) {
  return new Promise((resolve) => {
    // Multiple files let Quick Look's arrow keys walk the folder, like Finder.
    const child = spawn('/usr/bin/qlmanage', ['-p', ...filePaths], { stdio: 'ignore' });
    child.on('error', (err) => resolve({ ok: false, error: String(err.message || err) }));
    child.on('spawn', () => resolve({ ok: true }));
  });
}

const PREVIEW_MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif',
  webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml', avif: 'image/avif',
  heic: 'image/heic', heif: 'image/heif', tiff: 'image/tiff', tif: 'image/tiff',
};

async function ensurePreviewCached(serial, remotePath) {
  const cacheDir = path.join(os.tmpdir(), 'droidboy-preview');
  await fsp.mkdir(cacheDir, { recursive: true });
  const localPath = path.join(cacheDir, adb.baseName(remotePath));
  if (!fs.existsSync(localPath)) {
    const r = await runAdb(adb.pullArgs(serial, remotePath, cacheDir), { timeoutMs: 120000 });
    if (!r.ok) throw new Error(r.output.trim().split(/\r?\n/).slice(-2).join(' ') || 'pull failed');
  }
  return localPath;
}

ipcMain.handle('preview:imageData', async (_e, { side, serial, filePath }) => {
  try {
    const localPath = side === 'local' ? filePath : await ensurePreviewCached(serial, filePath);
    const stat = await fsp.stat(localPath);
    if (stat.size > 40 * 1024 * 1024) return { ok: false, error: 'too-large' };
    const ext = path.extname(localPath).slice(1).toLowerCase();
    const mime = PREVIEW_MIME[ext] || 'application/octet-stream';
    const data = await fsp.readFile(localPath);
    return { ok: true, dataUrl: `data:${mime};base64,` + data.toString('base64') };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
});

ipcMain.handle('ql:preview', async (_e, { side, serial, filePaths }) => {
  try {
    const paths = Array.isArray(filePaths) ? filePaths : [filePaths];
    if (side === 'local') {
      const existing = paths.filter((p) => fs.existsSync(p));
      if (existing.length === 0) return { ok: false, error: 'file not found' };
      return openQuickLook(existing);
    }
    const cacheDir = path.join(os.tmpdir(), 'droidboy-preview');
    await fsp.mkdir(cacheDir, { recursive: true });
    const localPaths = [];
    // Pull the chosen file plus its folder neighbours so arrows can browse;
    // cap the batch so a huge folder doesn't stall the first preview.
    for (const remotePath of paths.slice(0, 40)) {
      const name = adb.baseName(remotePath);
      const localPath = path.join(cacheDir, name);
      if (!fs.existsSync(localPath)) {
        const r = await runAdb(adb.pullArgs(serial, remotePath, cacheDir), { timeoutMs: 120000 });
        if (!r.ok && localPaths.length === 0) {
          return { ok: false, error: r.output.trim().split(/\r?\n/).slice(-2).join(' ') || 'pull failed' };
        }
      }
      if (fs.existsSync(localPath)) localPaths.push(localPath);
    }
    if (localPaths.length === 0) return { ok: false, error: 'pull failed' };
    return openQuickLook(localPaths);
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
});

// ---------------------------------------------------------------------------
// IPC: settings & dialogs
// ---------------------------------------------------------------------------
ipcMain.handle('app:version', async () => app.getVersion());

ipcMain.handle('settings:get', async () => ({
  ...loadSettings(),
  resolvedAdbPath: resolveAdbPath(),
  bundledAdbPath: bundledAdbPath(),
}));

ipcMain.handle('settings:set', async (_e, patch) => {
  const next = { ...loadSettings(), ...patch };
  saveSettings(next);
  return { ok: true, resolvedAdbPath: resolveAdbPath() };
});

ipcMain.handle('dialog:pickAdb', async () => {
  const r = await dialog.showOpenDialog(mainWindow, {
    title: 'Select adb binary',
    properties: ['openFile'],
  });
  if (r.canceled || !r.filePaths.length) return { ok: false };
  return { ok: true, path: r.filePaths[0] };
});

ipcMain.handle('clipboard:copyFile', async (_e, { side, serial, filePath }) => {
  try {
    const localPath = side === 'local' ? filePath : await ensurePreviewCached(serial, filePath);
    if (!fs.existsSync(localPath)) return { ok: false, error: 'file not found' };
    const url = 'file://' + localPath.split('/').map(encodeURIComponent).join('/');
    clipboard.writeBuffer('public.file-url', Buffer.from(url, 'utf8'));
    return { ok: true, localPath };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.handle('clipboard:copyText', async (_e, text) => {
  clipboard.writeText(String(text || ''));
  return { ok: true };
});

ipcMain.handle('clipboard:copyImage', async (_e, dataUrl) => {
  try {
    const img = nativeImage.createFromDataURL(dataUrl);
    if (img.isEmpty()) return { ok: false, error: 'empty image' };
    clipboard.writeImage(img);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.handle('dialog:pickFiles', async () => {
  const r = await dialog.showOpenDialog(mainWindow, {
    title: 'Select files to upload',
    properties: ['openFile', 'openDirectory', 'multiSelections'],
  });
  if (r.canceled || !r.filePaths.length) return { ok: false, paths: [] };
  return { ok: true, paths: r.filePaths };
});

ipcMain.handle('dialog:pickFolder', async () => {
  const r = await dialog.showOpenDialog(mainWindow, {
    title: 'Select folder',
    properties: ['openDirectory'],
  });
  if (r.canceled || !r.filePaths.length) return { ok: false };
  return { ok: true, path: r.filePaths[0] };
});

// ---------------------------------------------------------------------------
// Window
// ---------------------------------------------------------------------------
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 900,
    minHeight: 560,
    title: 'DroidBoy',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  // Make sure the bundled adb is executable (zip extraction can drop +x).
  try { fs.chmodSync(bundledAdbPath(), 0o755); } catch { /* surfaced in UI if broken */ }
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
