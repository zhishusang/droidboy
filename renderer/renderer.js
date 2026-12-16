'use strict';
const api = window.droidboy;

// ---------------------------------------------------------------------------
// i18n
// ---------------------------------------------------------------------------
const I18N = {
  zh: {
    subtitle: 'Mac ⇄ Android 文件传输（ADB）',
    device: '设备', refresh: '刷新', settings: '设置', deviceRename: '改名',
    deviceAliasTitle: '给设备起个名字', deviceAliasHint: '只改 DroidBoy 里的显示名，不动手机本身。留空恢复默认。',
    upload: '上传到手机 →', download: '← 下载到 Mac',
    newFolder: '新建文件夹', rename: '重命名', delete: '删除',
    hint: '提示：拖文件到右侧上传；双击文件夹进入；选中文件按空格快速预览。',
    localTitle: 'Mac 本地', remoteTitle: 'Android 手机',
    go: '前往', pickFolder: '选择…',
    colName: '名称', colSize: '大小', colDate: '修改时间',
    viewList: '列表', viewGrid: '图标',
    previewing: (name) => `预览 ${name}（空格键快速查看）`,
    movedInto: (n, folder) => `✓ 已把 ${n} 项移入「${folder}」`,
    previewHint: '←/→ 浏览 · ⌫ 删除 · Esc 关闭',
    previewDeleteBtn: '删除这张',
    previewDeleteBtnArmed: '确认删除',
    previewDeleteConfirm: (name) => `删除「${name}」？再按一次 ⌫ 或点「确认删除」`,
    previewDeleted: (name) => `✓ 已删除 ${name}`,
    menuPreview: '预览', menuOpen: '打开', menuSelectAll: '全选',
    menuRefreshPane: '刷新此栏', menuPrev: '上一张', menuNext: '下一张',
    menuClosePreview: '关闭预览',
    expandPane: '展开此栏',
    menuCopyImage: '复制图片', menuDownloadThis: '下载这张到 Mac', menuCopyName: '复制文件名', menuCopyFile: '复制文件',
    copiedImage: (n) => `✓ 已复制图片「${n}」，可直接粘贴`, copiedName: (n) => `✓ 已复制文件名「${n}」`,
    copiedFile: (n) => `✓ 已复制文件「${n}」，到访达按 ⌘V 粘贴`,
    transferTitle: '传输',
    noDevice: '未检测到设备',
    deviceReady: (m, s) => `已连接：${m || s}`,
    bannerNone: '<b>没有检测到安卓设备。</b>请用数据线连接手机，并在手机上开启「USB 调试」：设置 → 关于手机 → 连点「版本号」7 次开启开发者选项 → 开发者选项 → 打开「USB 调试」。然后点「刷新」。',
    bannerUnauthorized: '<b>设备未授权。</b>请看手机屏幕，勾选「一律允许使用这台计算机进行调试」并点「允许」，然后点「刷新」。',
    bannerOffline: '<b>设备离线。</b>请拔下数据线重新插上，解锁手机后点「刷新」。',
    bannerAdbError: (e, p) => `<b>adb 运行失败。</b>${e}<br>当前 adb 路径：<span class="mono">${p}</span>，可在「设置」里更换。`,
    emptyFolder: '（空文件夹）',
    loadFailed: (e) => `读取失败：${e}`,
    itemsCount: (n, sel) => `${n} 项${sel ? ` · 已选 ${sel} 项` : ''}`,
    uploading: '上传', downloading: '下载',
    transferOne: (verb, name, i, total, sec) => `${verb} ${name}（${i}/${total}）· ${sec}s`,
    transferDone: (name, rate) => `✓ ${name} 完成${rate ? ' · ' + rate : ''}`,
    transferFail: (name, err) => `✗ ${name} 失败：${err}`,
    transferAllDone: (ok, total) => `传输结束：${ok}/${total} 成功`,
    overwriteTitle: '目标已有同名文件',
    overwriteBody: (list) => `以下文件在目标位置已存在。覆盖将替换同名文件（文件夹为合并覆盖）：<ul>${list}</ul>`,
    overwrite: '覆盖', skipColliding: '跳过同名的', cancel: '取消',
    deleteTitle: '确认删除',
    deleteBody: (list) => `将永久删除以下内容（手机上删除不可恢复；Mac 上为直接删除，不进废纸篓）：<ul>${list}</ul>`,
    confirmDelete: '删除',
    newFolderTitle: '新建文件夹', folderName: '文件夹名称',
    renameTitle: '重命名', newName: '新名称',
    create: '创建', ok: '确定',
    invalidName: '名称不能为空，且不能包含 /',
    settingsTitle: '设置',
    adbPathLabel: 'adb 路径（留空使用内置 adb）',
    browse: '浏览…', useBundled: '恢复内置',
    currentAdb: (p) => `当前生效：${p}`,
    save: '保存',
    opFailed: (e) => `操作失败：${e}`,
    pickLocalFirst: '先在左侧选中要上传的文件',
    pickRemoteFirst: '先在右侧选中要下载的文件',
    pickOneFirst: '先选中一个文件或文件夹',
    needDevice: '请先连接并授权一台安卓设备',
  },
  en: {
    subtitle: 'Mac ⇄ Android file transfer (ADB)',
    device: 'Device', refresh: 'Refresh', settings: 'Settings', deviceRename: 'Rename',
    deviceAliasTitle: 'Name this device', deviceAliasHint: 'Changes the display name in DroidBoy only, not the phone. Leave empty to reset.',
    upload: 'Upload to phone →', download: '← Download to Mac',
    newFolder: 'New Folder', rename: 'Rename', delete: 'Delete',
    hint: 'Tip: drag files onto the phone pane to upload. Double-click a folder to open it. Press Space to preview a file.',
    localTitle: 'Mac (local)', remoteTitle: 'Android phone',
    go: 'Go', pickFolder: 'Choose…',
    viewList: 'List', viewGrid: 'Icons',
    previewing: (name) => `Previewing ${name} (Space = Quick Look)`,
    movedInto: (n, folder) => `✓ Moved ${n} item(s) into "${folder}"`,
    previewHint: '←/→ browse · ⌫ delete · Esc close',
    previewDeleteBtn: 'Delete',
    previewDeleteBtnArmed: 'Confirm delete',
    previewDeleteConfirm: (name) => `Delete "${name}"? Press ⌫ again or click Confirm`,
    previewDeleted: (name) => `✓ Deleted ${name}`,
    menuPreview: 'Preview', menuOpen: 'Open', menuSelectAll: 'Select All',
    menuRefreshPane: 'Refresh Pane', menuPrev: 'Previous', menuNext: 'Next',
    menuClosePreview: 'Close Preview',
    expandPane: 'Expand pane',
    menuCopyImage: 'Copy Image', menuDownloadThis: 'Download to Mac', menuCopyName: 'Copy File Name', menuCopyFile: 'Copy File',
    copiedImage: (n) => `✓ Copied image "${n}" — paste anywhere`, copiedName: (n) => `✓ Copied file name "${n}"`,
    copiedFile: (n) => `✓ Copied file "${n}" — paste in Finder with ⌘V`,
    colName: 'Name', colSize: 'Size', colDate: 'Modified',
    transferTitle: 'Transfers',
    noDevice: 'No device detected',
    deviceReady: (m, s) => `Connected: ${m || s}`,
    bannerNone: '<b>No Android device detected.</b> Connect the phone with a USB cable and enable USB debugging: Settings → About phone → tap “Build number” 7 times → Developer options → turn on “USB debugging”. Then click Refresh.',
    bannerUnauthorized: '<b>Device unauthorized.</b> On the phone, tick “Always allow from this computer” and tap Allow, then click Refresh.',
    bannerOffline: '<b>Device offline.</b> Unplug and reconnect the cable, unlock the phone, then click Refresh.',
    bannerAdbError: (e, p) => `<b>adb failed to run.</b> ${e}<br>Current adb path: <span class="mono">${p}</span> — change it in Settings.`,
    emptyFolder: '(empty folder)',
    loadFailed: (e) => `Failed to read: ${e}`,
    itemsCount: (n, sel) => `${n} items${sel ? ` · ${sel} selected` : ''}`,
    uploading: 'Uploading', downloading: 'Downloading',
    transferOne: (verb, name, i, total, sec) => `${verb} ${name} (${i}/${total}) · ${sec}s`,
    transferDone: (name, rate) => `✓ ${name} done${rate ? ' · ' + rate : ''}`,
    transferFail: (name, err) => `✗ ${name} failed: ${err}`,
    transferAllDone: (ok, total) => `Finished: ${ok}/${total} succeeded`,
    overwriteTitle: 'Files already exist at destination',
    overwriteBody: (list) => `These items already exist at the destination. Overwrite replaces files (folders are merged):<ul>${list}</ul>`,
    overwrite: 'Overwrite', skipColliding: 'Skip existing', cancel: 'Cancel',
    deleteTitle: 'Confirm delete',
    deleteBody: (list) => `This permanently deletes (on the phone it cannot be undone; on the Mac it bypasses the Trash):<ul>${list}</ul>`,
    confirmDelete: 'Delete',
    newFolderTitle: 'New Folder', folderName: 'Folder name',
    renameTitle: 'Rename', newName: 'New name',
    create: 'Create', ok: 'OK',
    invalidName: 'Name must not be empty or contain /',
    settingsTitle: 'Settings',
    adbPathLabel: 'adb path (empty = bundled adb)',
    browse: 'Browse…', useBundled: 'Use bundled',
    currentAdb: (p) => `In effect: ${p}`,
    save: 'Save',
    opFailed: (e) => `Operation failed: ${e}`,
    pickLocalFirst: 'Select files on the left first',
    pickRemoteFirst: 'Select files on the right first',
    pickOneFirst: 'Select a file or folder first',
    needDevice: 'Connect and authorize an Android device first',
  },
};

let lang = 'zh';
function t(key, ...args) {
  const v = I18N[lang][key] ?? I18N.zh[key] ?? key;
  return typeof v === 'function' ? v(...args) : v;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const state = {
  devices: [],
  serial: null,
  activePane: 'local',
  viewMode: localStorage.getItem('droidboy-view') === 'grid' ? 'grid' : 'list',
  collapsed: { local: false, remote: false },
  deviceAliases: {},
  transferring: false,
  local: { dir: '', entries: [], selected: new Set(), sortKey: 'name', sortDir: 1, anchor: -1, error: '' },
  remote: { dir: '/sdcard', entries: [], selected: new Set(), sortKey: 'name', sortDir: 1, anchor: -1, error: '' },
};

const $ = (id) => document.getElementById(id);
const els = {
  deviceSelect: $('deviceSelect'), deviceStatus: $('deviceStatus'), banner: $('deviceBanner'),
  localBody: $('localBody'), remoteBody: $('remoteBody'),
  localGrid: $('localGrid'), remoteGrid: $('remoteGrid'),
  localTable: $('localTable'), remoteTable: $('remoteTable'),
  localPath: $('localPath'), remotePath: $('remotePath'),
  localFoot: $('localFoot'), remoteFoot: $('remoteFoot'),
  localEmpty: $('localEmpty'), remoteEmpty: $('remoteEmpty'),
  progressBar: $('progressBar'), transferStatus: $('transferStatus'), transferLog: $('transferLog'),
  modalOverlay: $('modalOverlay'), modalTitle: $('modalTitle'), modalBody: $('modalBody'),
  modalInput: $('modalInput'), modalActions: $('modalActions'),
  previewOverlay: $('previewOverlay'), previewImg: $('previewImg'),
  previewName: $('previewName'), previewCount: $('previewCount'),
  previewHint: $('previewHint'), previewConfirm: $('previewConfirm'),
  previewDelete: $('previewDelete'), previewLoading: $('previewLoading'),
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return bytes + ' B';
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024; let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1; }
  return v.toFixed(v >= 100 ? 0 : 1) + ' ' + units[i];
}
function formatDate(ms) {
  if (!ms) return '—';
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Pixel-art icon set (16x16 grid, chunky Q-style, neon palette).
function pixelIcon(rows, palette) {
  let rects = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || !palette[ch]) { x++; continue; }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      rects += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${palette[ch]}"/>`;
      x += w;
    }
  });
  return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
}

const PIXEL_MAPS = {
  folder: { pal: { o: '#92400e', f: '#fbbf24', h: '#fde68a', s: '#f59e0b' }, rows: [
    '................',
    '..oooo..........',
    '.ohhhho.........',
    '.ohhhhoooooooo..',
    '.ohhhhffffffffo.',
    '.ofhhhffffffffo.',
    '.ofhhhffffffffo.',
    '.offfffffffffo..',
    '.offfffffffffo..',
    '.offfffffffffo..',
    '.offfffffffffo..',
    '.offfffffffffo..',
    '.ossssssssssso..',
    '.oooooooooooooo.',
    '................',
    '................',
  ] },
  image: { pal: { o: '#0e7490', s: '#a5f3fc', y: '#facc15', g: '#22c55e', d: '#16a34a' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.osssssssssssso.',
    '.ossyysssssssso.',
    '.ossyysssssssso.',
    '.osssssssgggsso.',
    '.osssssgggggso..',
    '.ossdgggggggso..',
    '.osddgggggggso..',
    '.osddgggggggso..',
    '.oooooooooooooo.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ] },
  video: { pal: { o: '#9d174d', d: '#1f2937', p: '#f472b6', w: '#fdf2f8' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '.oddddwwddddddo.',
    '.oddddwwwdddddo.',
    '.oddddwwwwddddo.',
    '.oddddwwwwwdddo.',
    '.oddddwwwwddddo.',
    '.oddddwwwdddddo.',
    '.oddddwwddddddo.',
    '.oddddddddddddo.',
    '.oooooooooooooo.',
    '................',
    '................',
    '................',
  ] },
  audio: { pal: { o: '#5b21b6', v: '#8b5cf6', l: '#c4b5fd' }, rows: [
    '................',
    '......oooooo....',
    '......ovvvvvo...',
    '......ov....o...',
    '......ov....o...',
    '......ov...o....',
    '......ov........',
    '......ov........',
    '......ov........',
    '..ooooov........',
    '.ovvvvvvo.......',
    '.ovvvvvvo.......',
    '.ovvvvvvo.......',
    '..ooooo.........',
    '................',
    '................',
    '................',
  ] },
  archive: { pal: { o: '#92400e', f: '#f59e0b', z: '#fef3c7', s: '#d97706' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.offfffzzfffffo.',
    '.offfffzzfffffo.',
    '.offfffzzfffffo.',
    '.oooooooooooooo.',
    '.offfffzzfffffo.',
    '.offfffzzfffffo.',
    '.offfffzzfffffo.',
    '.offfffzzfffffo.',
    '.ossssszzssssso.',
    '.oooooooooooooo.',
    '................',
    '................',
    '................',
    '................',
  ] },
  pdf: { pal: { o: '#64748b', w: '#f8fafc', r: '#ef4444', g: '#cbd5e1' }, rows: [
    '....oooooooo....',
    '....owwwwwwo....',
    '....owwwwwwo....',
    '....owwwwwwo....',
    '....orrrrrro....',
    '....orwwrrro....',
    '....orrrrrro....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....oooooooo....',
    '................',
    '................',
    '................',
  ] },
  doc: { pal: { o: '#64748b', w: '#f8fafc', b: '#3b82f6', g: '#cbd5e1', f: '#e2e8f0' }, rows: [
    '....oooooooo....',
    '....owwwwwffo...',
    '....owwwwwffo...',
    '....owwwwwwwo...',
    '....owbbbbwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....oooooooo....',
    '................',
    '................',
    '................',
  ] },
  sheet: { pal: { o: '#166534', g: '#22c55e', w: '#f0fdf4', d: '#15803d' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.oggggggggggggo.',
    '.owwwdwwwdwwwwo.',
    '.owwwdwwwdwwwwo.',
    '.oddddddddddddo.',
    '.owwwdwwwdwwwwo.',
    '.owwwdwwwdwwwwo.',
    '.oddddddddddddo.',
    '.owwwdwwwdwwwwo.',
    '.owwwdwwwdwwwwo.',
    '.oooooooooooooo.',
    '................',
    '................',
    '................',
    '................',
  ] },
  slides: { pal: { o: '#9a3412', s: '#fb923c', w: '#fff7ed', d: '#ea580c' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.osssssssssssso.',
    '.oswwwwwwwwwwso.',
    '.oswwddddddwwso.',
    '.oswwdwwwwdwwso.',
    '.oswwdwwwwdwwso.',
    '.oswwddddddwwso.',
    '.oswwwwwwwwwwso.',
    '.osssssssssssso.',
    '.oooooooooooooo.',
    '.......oo.......',
    '.....oooooo.....',
    '................',
    '................',
    '................',
  ] },
  code: { pal: { o: '#030712', d: '#111827', l: '#a3e635', c: '#22d3ee' }, rows: [
    '................',
    '.oooooooooooooo.',
    '.oddddddddddddo.',
    '.oddddddddddddo.',
    '.odddllddlldddo.',
    '.oddllddccddlldo',
    '.odlldddccdddllo',
    '.odllddccddddllo',
    '.odlldcddddddllo',
    '.odllddccddddllo',
    '.odlldddccdddllo',
    '.oddllddccddlldo',
    '.odddllddlldddo.',
    '.oddddddddddddo.',
    '.oooooooooooooo.',
    '................',
  ] },
  package: { pal: { o: '#7c2d12', b: '#fb923c', t: '#ffedd5', s: '#ea580c' }, rows: [
    '................',
    '...oooooooooo...',
    '..obbbbbbbbbbo..',
    '.obbbbbttbbbbbo.',
    '.obbbbbttbbbbbo.',
    '.oooooooooooooo.',
    '.obbbbbttbbbbbo.',
    '.obbbbbttbbbbbo.',
    '.obbbbbttbbbbbo.',
    '.obbbbbttbbbbbo.',
    '.osssssttssssso.',
    '.oooooooooooooo.',
    '................',
    '................',
    '................',
    '................',
  ] },
  file: { pal: { o: '#64748b', w: '#f1f5f9', g: '#cbd5e1', f: '#e2e8f0' }, rows: [
    '....oooooooo....',
    '....owwwwwffo...',
    '....owwwwwffo...',
    '....owwwwwwwo...',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owggggwo....',
    '....owwwwwwo....',
    '....owwwwwwo....',
    '....oooooooo....',
    '................',
    '................',
    '................',
  ] },
  link: { pal: { o: '#155e75', c: '#22d3ee', l: '#a5f3fc' }, rows: [
    '................',
    '....ooooo.......',
    '...occccco......',
    '..oc.....co.....',
    '..oc.....co.....',
    '..oc.....coooo..',
    '...oc...cococcco',
    '....ooooococ..co',
    '.......oc.oc..co',
    '.......oc.oc..co',
    '.......oc.oc..co',
    '.......occccco..',
    '........ooooo...',
    '................',
    '................',
    '................',
  ] },
};

const SVG_ICONS = Object.fromEntries(
  Object.entries(PIXEL_MAPS).map(([k, v]) => [k, pixelIcon(v.rows, v.pal)])
);

function iconKindFor(entry) {
  if (entry.type === 'dir') return 'folder';
  if (entry.type === 'link') return 'link';
  const ext = (entry.name.split('.').pop() || '').toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'bmp', 'svg', 'tiff'].includes(ext)) return 'image';
  if (['mp4', 'mov', 'mkv', 'avi', 'webm', 'm4v'].includes(ext)) return 'video';
  if (['mp3', 'm4a', 'wav', 'flac', 'aac', 'ogg'].includes(ext)) return 'audio';
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'].includes(ext)) return 'archive';
  if (ext === 'pdf') return 'pdf';
  if (['xls', 'xlsx', 'csv', 'numbers'].includes(ext)) return 'sheet';
  if (['ppt', 'pptx', 'key'].includes(ext)) return 'slides';
  if (['apk', 'app', 'dmg', 'pkg', 'exe'].includes(ext)) return 'package';
  if (['js', 'ts', 'json', 'html', 'css', 'py', 'sh', 'xml', 'yml', 'yaml'].includes(ext)) return 'code';
  if (['doc', 'docx', 'txt', 'md', 'rtf', 'pages'].includes(ext)) return 'doc';
  return 'file';
}
function iconFor(entry) {
  return `<span class="svg-icon small">${SVG_ICONS[iconKindFor(entry)]}</span>`;
}
function bigIconFor(entry) {
  return `<span class="svg-icon big">${SVG_ICONS[iconKindFor(entry)]}</span>`;
}
function remoteJoin(dir, name) {
  if (!dir || dir === '/') return '/' + name;
  return dir.replace(/\/+$/, '') + '/' + name;
}
function remoteParent(p) {
  const clean = String(p).replace(/\/+$/, '');
  const idx = clean.lastIndexOf('/');
  return idx <= 0 ? '/' : clean.slice(0, idx);
}
function localJoin(dir, name) {
  return dir.replace(/\/+$/, '') + '/' + name;
}
function localParent(p) {
  const clean = String(p).replace(/\/+$/, '');
  const idx = clean.lastIndexOf('/');
  return idx <= 0 ? '/' : clean.slice(0, idx);
}
function baseName(p) {
  const clean = String(p).replace(/\/+$/, '');
  const idx = clean.lastIndexOf('/');
  return idx === -1 ? clean : clean.slice(idx + 1);
}

function sortEntries(pane) {
  const { sortKey, sortDir } = pane;
  pane.entries.sort((a, b) => {
    const ad = a.type === 'dir' ? 0 : 1;
    const bd = b.type === 'dir' ? 0 : 1;
    if (ad !== bd) return ad - bd;
    let cmp = 0;
    if (sortKey === 'name') cmp = a.name.localeCompare(b.name, undefined, { numeric: true });
    else if (sortKey === 'size') cmp = (a.size ?? -1) - (b.size ?? -1);
    else if (sortKey === 'mtime') cmp = (a.mtime ?? 0) - (b.mtime ?? 0);
    return cmp * sortDir;
  });
}

function log(msg, cls) {
  const li = document.createElement('li');
  li.textContent = msg;
  if (cls) li.className = cls;
  els.transferLog.prepend(li);
  while (els.transferLog.children.length > 60) els.transferLog.lastChild.remove();
}

// ---------------------------------------------------------------------------
// Modal
// ---------------------------------------------------------------------------
function showModal({ title, bodyHtml = '', input = null, buttons }) {
  return new Promise((resolve) => {
    els.modalTitle.textContent = title;
    els.modalBody.innerHTML = bodyHtml;
    if (input !== null) {
      els.modalInput.classList.remove('hidden');
      els.modalInput.value = input;
    } else {
      els.modalInput.classList.add('hidden');
    }
    els.modalActions.innerHTML = '';
    for (const b of buttons) {
      const btn = document.createElement('button');
      btn.className = 'btn' + (b.kind === 'primary' ? ' primary' : b.kind === 'danger' ? ' danger' : '');
      btn.textContent = b.label;
      btn.addEventListener('click', () => {
        els.modalOverlay.classList.add('hidden');
        resolve({ value: b.value, input: els.modalInput.value });
      });
      els.modalActions.appendChild(btn);
    }
    els.modalOverlay.classList.remove('hidden');
    if (input !== null) { els.modalInput.focus(); els.modalInput.select(); }
  });
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
function renderPane(side) {
  const pane = state[side];
  const body = side === 'local' ? els.localBody : els.remoteBody;
  const empty = side === 'local' ? els.localEmpty : els.remoteEmpty;
  const foot = side === 'local' ? els.localFoot : els.remoteFoot;
  const pathInput = side === 'local' ? els.localPath : els.remotePath;
  pathInput.value = pane.dir;
  body.innerHTML = '';

  if (pane.error) {
    empty.textContent = t('loadFailed', pane.error);
    empty.classList.remove('hidden');
  } else if (pane.entries.length === 0) {
    empty.textContent = t('emptyFolder');
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
  }

  const grid = side === 'local' ? els.localGrid : els.remoteGrid;
  const table = side === 'local' ? els.localTable : els.remoteTable;
  const gridMode = state.viewMode === 'grid';
  table.classList.toggle('hidden', gridMode);
  grid.classList.toggle('hidden', !gridMode);
  grid.innerHTML = '';

  const attach = (el, entry, idx) => {
    el.addEventListener('click', (ev) => onRowClick(side, idx, ev));
    el.addEventListener('dblclick', () => onRowDblClick(side, entry));
    el.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      state.activePane = side;
      if (!pane.selected.has(entry.name)) {
        pane.selected = new Set([entry.name]);
        pane.anchor = idx;
        renderPane(side);
      }
      entryContextMenu(side, entry, ev.clientX, ev.clientY);
    });
    el.addEventListener('dragstart', (ev) => {
      if (!pane.selected.has(entry.name)) {
        pane.selected = new Set([entry.name]);
        pane.anchor = idx;
        // Update selection classes in place: a full re-render here would
        // destroy the drag source node and Chromium cancels the drag.
        const container = state.viewMode === 'grid' ? grid : body;
        [...container.children].forEach((child, i) => {
          child.classList.toggle('selected', pane.selected.has(pane.entries[i].name));
        });
        foot.textContent = t('itemsCount', pane.entries.length, pane.selected.size);
        updateButtons();
      }
      dragPayload = { side, names: [...pane.selected] };
      // Must allow 'move' too: folder targets set dropEffect='move' for
      // same-pane drags, and Chromium silently cancels a drop whose
      // dropEffect is outside effectAllowed.
      ev.dataTransfer.effectAllowed = 'copyMove';
      ev.dataTransfer.setData('text/plain', entry.name);
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
    if (entry.type === 'dir' || entry.type === 'link') {
      const destDir = (side === 'local' ? localJoin : remoteJoin)(pane.dir, entry.name);
      el.addEventListener('dragover', (ev) => {
        if (dragPayload && dragPayload.side === side && dragPayload.names.includes(entry.name)) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.dataTransfer.dropEffect = dragPayload && dragPayload.side === side ? 'move' : 'copy';
        el.classList.add('drop-target');
      });
      el.addEventListener('dragleave', (ev) => {
        if (!el.contains(ev.relatedTarget)) el.classList.remove('drop-target');
      });
      el.addEventListener('drop', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        el.classList.remove('drop-target');
        if (state.transferring) return;
        if (ev.dataTransfer.files && ev.dataTransfer.files.length) {
          if (side !== 'remote') return;
          const paths = [...ev.dataTransfer.files].map((f) => api.getPathForFile(f)).filter(Boolean);
          if (paths.length) startTransfer('push', paths, destDir);
          return;
        }
        if (!dragPayload) return;
        if (dragPayload.side === side) {
          const names = dragPayload.names.filter((n) => n !== entry.name);
          if (names.length) moveWithinPane(side, names, destDir);
        } else {
          const paths = dragPayload.names.map((name) =>
            dragPayload.side === 'local'
              ? localJoin(state.local.dir, name)
              : remoteJoin(state.remote.dir, name));
          startTransfer(dragPayload.side === 'local' ? 'push' : 'pull', paths, destDir);
        }
        dragPayload = null;
      });
    }
  };

  async function moveWithinPane(side, names, destDir) {
    const pane = state[side];
    const join = side === 'local' ? localJoin : remoteJoin;
    const paths = names.map((n) => join(pane.dir, n));
    const r = side === 'local'
      ? await api.moveLocal(paths, destDir)
      : await api.moveRemote(state.serial, paths, destDir);
    if (r.ok) {
      log(t('movedInto', names.length, baseName(destDir)), 'ok');
      pane.selected = new Set();
      if (side === 'local') await loadLocal(pane.dir);
      else await loadRemote(pane.dir);
    } else {
      log(t('opFailed', r.error || ''), 'fail');
    }
  }

  pane.entries.forEach((entry, idx) => {
    if (gridMode) {
      const card = document.createElement('div');
      card.className = 'grid-card' + (pane.selected.has(entry.name) ? ' selected' : '');
      card.draggable = true;
      card.title = entry.name;
      const meta = entry.type === 'dir' ? formatDate(entry.mtime) : formatSize(entry.size);
      card.innerHTML =
        `<div class="grid-icon">${bigIconFor(entry)}</div>` +
        `<div class="grid-name">${escapeHtml(entry.name)}</div>` +
        `<div class="grid-meta">${meta}</div>`;
      attach(card, entry, idx);
      grid.appendChild(card);
      return;
    }
    const tr = document.createElement('tr');
    if (pane.selected.has(entry.name)) tr.className = 'selected';
    tr.draggable = true;
    const linkNote = entry.type === 'link' && entry.linkTarget
      ? ` <span class="link-target">→ ${escapeHtml(entry.linkTarget)}</span>` : '';
    tr.innerHTML =
      `<td><span class="file-icon">${iconFor(entry)}</span><span class="file-name">${escapeHtml(entry.name)}</span>${linkNote}</td>` +
      `<td class="num">${entry.type === 'dir' ? '—' : formatSize(entry.size)}</td>` +
      `<td>${formatDate(entry.mtime)}</td>`;
    attach(tr, entry, idx);
    body.appendChild(tr);
  });

  foot.textContent = t('itemsCount', pane.entries.length, pane.selected.size);

  // sort arrows
  const paneEl = side === 'local' ? $('localPane') : $('remotePane');
  paneEl.querySelectorAll('th.sortable').forEach((th) => {
    const arrow = th.querySelector('.arrow');
    arrow.textContent = th.dataset.sort === pane.sortKey ? (pane.sortDir === 1 ? ' ▲' : ' ▼') : '';
  });
  updateButtons();
}

function onRowClick(side, idx, ev) {
  const pane = state[side];
  state.activePane = side;
  const entry = pane.entries[idx];
  if (ev.metaKey || ev.ctrlKey) {
    if (pane.selected.has(entry.name)) pane.selected.delete(entry.name);
    else pane.selected.add(entry.name);
    pane.anchor = idx;
  } else if (ev.shiftKey && pane.anchor >= 0) {
    const [a, b] = [Math.min(pane.anchor, idx), Math.max(pane.anchor, idx)];
    pane.selected = new Set(pane.entries.slice(a, b + 1).map((e) => e.name));
  } else {
    pane.selected = new Set([entry.name]);
    pane.anchor = idx;
  }
  renderPane(side);
}

function onRowDblClick(side, entry) {
  const pane = state[side];
  if (entry.type === 'dir' || entry.type === 'link') {
    if (side === 'local') loadLocal(localJoin(pane.dir, entry.name));
    else loadRemote(remoteJoin(pane.dir, entry.name));
    return;
  }
  previewEntry(side, entry);
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'avif', 'heic', 'heif', 'tiff', 'tif']);
function isImageName(name) {
  const dot = name.lastIndexOf('.');
  return dot > 0 && IMAGE_EXTS.has(name.slice(dot + 1).toLowerCase());
}

// In-app image preview: qlmanage runs in its own process and never reports
// which file is on screen, so Delete could not work there. Images preview
// here instead, with arrow browsing and delete; other files keep qlmanage.
const preview = { open: false, side: null, dir: '', names: [], index: 0, armed: false, loadSeq: 0 };

async function previewEntry(side, entry) {
  if (!entry || entry.type !== 'file') return;
  const pane = state[side];
  const join = side === 'local' ? localJoin : remoteJoin;
  if (isImageName(entry.name)) {
    preview.side = side;
    preview.dir = pane.dir;
    preview.names = pane.entries.filter((e) => e.type === 'file' && isImageName(e.name)).map((e) => e.name);
    preview.index = Math.max(0, preview.names.indexOf(entry.name));
    preview.armed = false;
    preview.open = true;
    els.previewOverlay.classList.remove('hidden');
    els.previewDelete.textContent = t('previewDeleteBtn');
    els.previewHint.textContent = t('previewHint');
    await showPreviewImage();
    return;
  }
  // Rotate the file list so the chosen file opens first and the arrow keys
  // walk the rest of the folder in display order, like Finder Quick Look.
  const files = pane.entries.filter((e) => e.type === 'file');
  const start = Math.max(0, files.findIndex((e) => e.name === entry.name));
  const rotated = files.slice(start).concat(files.slice(0, start));
  const filePaths = rotated.map((e) => join(pane.dir, e.name));
  log(t('previewing', entry.name));
  const r = await api.quickLook({ side, serial: state.serial, filePaths });
  if (!r.ok) log(t('opFailed', r.error || ''), 'fail');
}

async function showPreviewImage() {
  const name = preview.names[preview.index];
  if (!name) { closePreview(); return; }
  const join = preview.side === 'local' ? localJoin : remoteJoin;
  els.previewName.textContent = name;
  els.previewCount.textContent = `${preview.index + 1} / ${preview.names.length}`;
  els.previewConfirm.classList.add('hidden');
  els.previewDelete.classList.remove('armed');
  els.previewDelete.textContent = t('previewDeleteBtn');
  preview.armed = false;
  els.previewLoading.classList.remove('hidden');
  const seq = ++preview.loadSeq;
  const r = await api.previewImageData({ side: preview.side, serial: state.serial, filePath: join(preview.dir, name) });
  if (seq !== preview.loadSeq || !preview.open) return;
  if (r.ok) {
    els.previewImg.onerror = () => {
      els.previewLoading.textContent = t('opFailed', name);
      els.previewLoading.classList.remove('hidden');
    };
    els.previewImg.onload = () => { els.previewLoading.classList.add('hidden'); preview.dataUrl = r.dataUrl; };
    els.previewImg.src = r.dataUrl;
  } else {
    els.previewImg.removeAttribute('src');
    els.previewLoading.textContent = t('opFailed', r.error || '');
    log(t('opFailed', r.error || ''), 'fail');
  }
  // Keep the pane selection in sync so closing lands on the same file.
  const pane = state[preview.side];
  pane.selected = new Set([name]);
  pane.anchor = pane.entries.findIndex((e) => e.name === name);
  renderPane(preview.side);
}

function stepPreview(delta) {
  if (!preview.names.length) return;
  preview.index = (preview.index + delta + preview.names.length) % preview.names.length;
  showPreviewImage();
}

function closePreview() {
  preview.open = false;
  els.previewOverlay.classList.add('hidden');
  els.previewImg.removeAttribute('src');
}

async function deletePreviewImage() {
  const name = preview.names[preview.index];
  if (!name) return;
  if (!preview.armed) {
    preview.armed = true;
    els.previewConfirm.textContent = t('previewDeleteConfirm', name);
    els.previewConfirm.classList.remove('hidden');
    els.previewDelete.classList.add('armed');
    els.previewDelete.textContent = t('previewDeleteBtnArmed');
    return;
  }
  const join = preview.side === 'local' ? localJoin : remoteJoin;
  const path = join(preview.dir, name);
  const r = preview.side === 'local'
    ? await api.deleteLocal([path])
    : await api.deleteRemote(state.serial, [path]);
  if (!r.ok) { log(t('opFailed', r.error || ''), 'fail'); return; }
  log(t('previewDeleted', name), 'ok');
  preview.names.splice(preview.index, 1);
  if (preview.index >= preview.names.length) preview.index = preview.names.length - 1;
  const pane = state[preview.side];
  pane.selected = new Set();
  if (preview.side === 'local') await loadLocal(pane.dir);
  else await loadRemote(pane.dir);
  if (!preview.names.length) closePreview();
  else showPreviewImage();
}

$('previewClose').addEventListener('click', closePreview);
$('previewPrev').addEventListener('click', () => stepPreview(-1));
$('previewNext').addEventListener('click', () => stepPreview(1));
els.previewDelete.addEventListener('click', deletePreviewImage);

// ---------------------------------------------------------------------------
// Context menus (right-click)
// ---------------------------------------------------------------------------
const contextMenuEl = $('contextMenu');

function hideContextMenu() {
  contextMenuEl.classList.add('hidden');
  contextMenuEl.innerHTML = '';
}

function showContextMenu(x, y, items) {
  contextMenuEl.innerHTML = '';
  for (const item of items) {
    if (item.sep) {
      const sep = document.createElement('div');
      sep.className = 'sep';
      contextMenuEl.appendChild(sep);
      continue;
    }
    const btn = document.createElement('button');
    btn.textContent = item.label;
    if (item.danger) btn.className = 'danger';
    btn.disabled = !!item.disabled;
    btn.addEventListener('click', () => { hideContextMenu(); item.action(); });
    contextMenuEl.appendChild(btn);
  }
  contextMenuEl.classList.remove('hidden');
  const rect = contextMenuEl.getBoundingClientRect();
  contextMenuEl.style.left = Math.min(x, window.innerWidth - rect.width - 8) + 'px';
  contextMenuEl.style.top = Math.min(y, window.innerHeight - rect.height - 8) + 'px';
}

document.addEventListener('click', (ev) => {
  if (!contextMenuEl.contains(ev.target)) hideContextMenu();
});
document.addEventListener('keydown', (ev) => {
  if (ev.code === 'Escape') hideContextMenu();
});

function entryContextMenu(side, entry, x, y) {
  const pane = state[side];
  const single = pane.selected.size === 1;
  const items = [];
  if (entry.type === 'file') items.push({ label: t('menuPreview'), action: () => previewEntry(side, entry) });
  else items.push({ label: t('menuOpen'), action: () => onRowDblClick(side, entry) });
  if (side === 'local') {
    items.push({ label: t('upload'), disabled: !state.serial, action: () => startTransfer('push', selectedPaths('local')) });
  } else {
    items.push({ label: t('download'), disabled: !state.serial, action: () => startTransfer('pull', selectedPaths('remote')) });
  }
  items.push({ sep: true });
  items.push({ label: t('rename'), disabled: !single, action: renameSelected });
  const selEntry = single ? pane.entries.find((e) => e.name === [...pane.selected][0]) : null;
  if (selEntry && selEntry.type === 'file' && isImageName(selEntry.name)) {
    items.push({ label: t('menuCopyImage'), action: async () => {
      const filePath = (side === 'local' ? localJoin : remoteJoin)(pane.dir, selEntry.name);
      const img = await api.previewImageData({ side, serial: state.serial, filePath });
      if (!img.ok) { log(img.error || 'copy failed', 'fail'); return; }
      const r = await api.copyImage(img.dataUrl);
      if (r.ok) log(t('copiedImage', selEntry.name), 'ok');
      else log(r.error || 'copy failed', 'fail');
    } });
  }
  if (selEntry && selEntry.type === 'file') {
    items.push({ label: t('menuCopyFile'), action: async () => {
      const filePath = (side === 'local' ? localJoin : remoteJoin)(pane.dir, selEntry.name);
      const r = await api.copyFile(side, state.serial, filePath);
      if (r.ok) log(t('copiedFile', selEntry.name), 'ok');
      else log(r.error || 'copy failed', 'fail');
    } });
  }
  items.push({ label: t('menuCopyName'), disabled: !single, action: async () => {
    const name = [...pane.selected][0];
    if (!name) return;
    await api.copyText(name);
    log(t('copiedName', name), 'ok');
  } });
  items.push({ label: t('delete'), danger: true, action: deleteSelected });
  items.push({ sep: true });
  items.push({ label: t('newFolder'), action: newFolderInActivePane });
  items.push({ label: t('menuRefreshPane'), action: () => (side === 'local' ? loadLocal(pane.dir) : loadRemote(pane.dir)) });
  showContextMenu(x, y, items);
}

function paneContextMenu(side, x, y) {
  const pane = state[side];
  showContextMenu(x, y, [
    { label: t('newFolder'), action: newFolderInActivePane },
    { label: t('menuSelectAll'), action: () => { pane.selected = new Set(pane.entries.map((e) => e.name)); renderPane(side); } },
    { label: t('menuRefreshPane'), action: () => (side === 'local' ? loadLocal(pane.dir) : loadRemote(pane.dir)) },
  ]);
}

// ---------------------------------------------------------------------------
// Pane collapse (single-pane focus mode)
// ---------------------------------------------------------------------------
function applyCollapse() {
  const panes = $('panes');
  panes.classList.toggle('collapsed-local', state.collapsed.local);
  panes.classList.toggle('collapsed-remote', state.collapsed.remote);
  $('localStrip').classList.toggle('hidden', !state.collapsed.local);
  $('remoteStrip').classList.toggle('hidden', !state.collapsed.remote);
  $('localStrip').title = t('expandPane') + ' · ' + state.local.dir;
  $('remoteStrip').title = t('expandPane') + ' · ' + state.remote.dir;
  if (state.collapsed.local && state.activePane === 'local') state.activePane = 'remote';
  if (state.collapsed.remote && state.activePane === 'remote') state.activePane = 'local';
  localStorage.setItem('droidboy-collapsed', JSON.stringify(state.collapsed));
  updateButtons();
}

function setCollapsed(side, value) {
  const other = side === 'local' ? 'remote' : 'local';
  if (value && state.collapsed[other]) return; // keep at least one pane visible
  state.collapsed[side] = value;
  applyCollapse();
}

$('localCollapse').addEventListener('click', () => setCollapsed('local', true));
$('remoteCollapse').addEventListener('click', () => setCollapsed('remote', true));
$('localStrip').addEventListener('click', () => setCollapsed('local', false));
$('remoteStrip').addEventListener('click', () => setCollapsed('remote', false));

try {
  const saved = JSON.parse(localStorage.getItem('droidboy-collapsed') || '{}');
  if (saved.local && !saved.remote) state.collapsed.local = true;
  if (saved.remote && !saved.local) state.collapsed.remote = true;
} catch { /* keep defaults */ }
applyCollapse();

els.previewOverlay.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  showContextMenu(ev.clientX, ev.clientY, [
    { label: t('menuCopyImage'), action: async () => {
        if (!preview.dataUrl) return;
        const r = await api.copyImage(preview.dataUrl);
        if (r.ok) log(t('copiedImage', preview.names[preview.index]), 'ok');
        else log(r.error || 'copy failed', 'fail');
      } },
    ...(preview.side === 'remote' ? [{ label: t('menuDownloadThis'), action: () => {
        const name = preview.names[preview.index];
        startTransfer('pull', [remoteJoin(preview.dir, name)]);
      } }] : []),
    { label: t('menuCopyName'), action: async () => {
        const name = preview.names[preview.index];
        await api.copyText(name);
        log(t('copiedName', name), 'ok');
      } },
    { sep: true },
    { label: t('previewDeleteBtn'), danger: true, action: deletePreviewImage },
    { sep: true },
    { label: t('menuPrev'), action: () => stepPreview(-1) },
    { label: t('menuNext'), action: () => stepPreview(1) },
    { label: t('menuClosePreview'), action: closePreview },
  ]);
});

function gridColumns(side) {
  const grid = side === 'local' ? els.localGrid : els.remoteGrid;
  const cards = [...grid.children];
  if (cards.length < 2) return 1;
  const top = cards[0].offsetTop;
  let cols = 0;
  for (const c of cards) {
    if (c.offsetTop !== top) break;
    cols += 1;
  }
  return Math.max(1, cols);
}

function moveSelection(side, delta, extend) {
  const pane = state[side];
  if (!pane.entries.length) return;
  const current = pane.entries.findIndex((e) => pane.selected.has(e.name));
  const anchor = pane.anchor >= 0 ? pane.anchor : Math.max(0, current);
  const base = current === -1 ? 0 : current;
  const next = Math.min(pane.entries.length - 1, Math.max(0, base + delta));
  if (extend) {
    const [a, b] = [Math.min(anchor, next), Math.max(anchor, next)];
    pane.selected = new Set(pane.entries.slice(a, b + 1).map((e) => e.name));
  } else {
    pane.selected = new Set([pane.entries[next].name]);
    pane.anchor = next;
  }
  renderPane(side);
  const container = state.viewMode === 'grid'
    ? (side === 'local' ? els.localGrid : els.remoteGrid)
    : (side === 'local' ? els.localBody : els.remoteBody);
  const el = container.children[next];
  if (el) el.scrollIntoView({ block: 'nearest' });
}

document.addEventListener('keydown', (ev) => {
  const tag = (ev.target && ev.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!els.modalOverlay.classList.contains('hidden')) return;

  if (preview.open) {
    if (ev.code === 'Escape' || ev.code === 'Space') { ev.preventDefault(); closePreview(); }
    else if (ev.code === 'ArrowRight' || ev.code === 'ArrowDown') { ev.preventDefault(); stepPreview(1); }
    else if (ev.code === 'ArrowLeft' || ev.code === 'ArrowUp') { ev.preventDefault(); stepPreview(-1); }
    else if (ev.code === 'Delete' || ev.code === 'Backspace') { ev.preventDefault(); deletePreviewImage(); }
    else if (ev.code === 'Enter' && preview.armed) { ev.preventDefault(); deletePreviewImage(); }
    return;
  }

  const side = state.activePane;
  const pane = state[side];

  if (ev.code === 'Delete' || ((ev.metaKey || ev.ctrlKey) && ev.code === 'Backspace')) {
    ev.preventDefault();
    deleteSelected();
    return;
  }

  if ((ev.metaKey || ev.ctrlKey) && ev.code === 'KeyA') {
    ev.preventDefault();
    pane.selected = new Set(pane.entries.map((e) => e.name));
    renderPane(side);
    return;
  }
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

  if (ev.code === 'Space') {
    const entry = pane.entries.find((e) => pane.selected.has(e.name) && e.type === 'file');
    if (!entry) return;
    ev.preventDefault();
    previewEntry(side, entry);
    return;
  }
  if (ev.code === 'Enter') {
    const entry = pane.entries.find((e) => pane.selected.has(e.name));
    if (!entry) return;
    ev.preventDefault();
    onRowDblClick(side, entry);
    return;
  }
  const cols = state.viewMode === 'grid' ? gridColumns(side) : 1;
  const deltas = { ArrowDown: cols, ArrowUp: -cols, ArrowRight: 1, ArrowLeft: -1 };
  if (ev.code in deltas) {
    if (state.viewMode !== 'grid' && (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight')) return;
    ev.preventDefault();
    moveSelection(side, deltas[ev.code], ev.shiftKey);
  }
});

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------
async function loadLocal(dir) {
  const r = await api.listLocal(dir);
  state.local.dir = dir;
  state.local.entries = r.entries || [];
  state.local.error = r.ok ? '' : r.error;
  state.local.selected = new Set();
  state.local.anchor = -1;
  sortEntries(state.local);
  renderPane('local');
}

async function loadRemote(dir) {
  if (!state.serial) {
    state.remote.dir = dir;
    state.remote.entries = [];
    state.remote.error = '';
    renderPane('remote');
    return;
  }
  const r = await api.listRemote(state.serial, dir);
  state.remote.dir = dir;
  state.remote.entries = r.entries || [];
  state.remote.error = r.ok ? '' : r.error;
  state.remote.selected = new Set();
  state.remote.anchor = -1;
  sortEntries(state.remote);
  renderPane('remote');
}

function deviceLabel(d) {
  const alias = state.deviceAliases[d.serial];
  const base = alias || d.model || d.serial;
  return `${base} (${d.serial})${d.state !== 'device' ? ' · ' + d.state : ''}`;
}

async function refreshDevices() {
  const r = await api.getDevices();
  const select = els.deviceSelect;
  select.innerHTML = '';
  if (!r.ok) {
    state.devices = [];
    state.serial = null;
    els.deviceStatus.textContent = t('noDevice');
    els.deviceStatus.className = 'device-status';
    els.banner.innerHTML = t('bannerAdbError', escapeHtml(r.error || ''), escapeHtml(r.adbPath || ''));
    els.banner.classList.remove('hidden');
    renderPane('remote');
    return;
  }
  state.devices = r.devices;
  const ready = r.devices.filter((d) => d.state === 'device');
  for (const d of r.devices) {
    const opt = document.createElement('option');
    opt.value = d.serial;
    opt.textContent = deviceLabel(d);
    opt.disabled = d.state !== 'device';
    select.appendChild(opt);
  }
  if (ready.length) {
    state.serial = ready.some((d) => d.serial === state.serial) ? state.serial : ready[0].serial;
    select.value = state.serial;
    const dev = ready.find((d) => d.serial === state.serial);
    els.deviceStatus.textContent = t('deviceReady', state.deviceAliases[dev.serial] || dev.model, dev.serial);
    els.deviceStatus.className = 'device-status ok';
    els.banner.classList.add('hidden');
  } else {
    state.serial = null;
    els.deviceStatus.textContent = t('noDevice');
    els.deviceStatus.className = 'device-status';
    if (r.devices.some((d) => d.state === 'unauthorized')) {
      els.banner.innerHTML = t('bannerUnauthorized');
    } else if (r.devices.some((d) => d.state === 'offline')) {
      els.banner.innerHTML = t('bannerOffline');
    } else {
      els.banner.innerHTML = t('bannerNone');
    }
    els.banner.classList.remove('hidden');
  }
  await loadRemote(state.remote.dir);
}

// ---------------------------------------------------------------------------
// Buttons state
// ---------------------------------------------------------------------------
function updateButtons() {
  const ready = !!state.serial && !state.transferring;
  $('btnUpload').disabled = !ready || (!state.collapsed.local && state.local.selected.size === 0);
  $('btnDownload').disabled = !ready || state.collapsed.remote || state.remote.selected.size === 0;
  $('btnDelete').disabled = state.transferring ||
    state[state.activePane].selected.size === 0 ||
    (state.activePane === 'remote' && !state.serial);
  $('btnRename').disabled = state.transferring ||
    state[state.activePane].selected.size !== 1 ||
    (state.activePane === 'remote' && !state.serial);
  $('btnNewFolder').disabled = state.transferring ||
    (state.activePane === 'remote' && !state.serial);
}

// ---------------------------------------------------------------------------
// Transfers
// ---------------------------------------------------------------------------
let dragPayload = null;

async function startTransfer(direction, sourcePaths, destDirOverride) {
  if (!state.serial) { log(t('needDevice'), 'fail'); return; }
  if (!sourcePaths.length) return;
  const destPane = direction === 'push' ? state.remote : state.local;
  let destNames = new Set(destPane.entries.map((e) => e.name));
  if (destDirOverride) {
    const listed = direction === 'push'
      ? await api.listRemote(state.serial, destDirOverride)
      : await api.listLocal(destDirOverride);
    destNames = new Set((listed.entries || []).map((e) => e.name));
  }
  let items = sourcePaths.slice();
  const collisions = items.filter((p) => destNames.has(baseName(p)));
  if (collisions.length) {
    const list = collisions.map((p) => `<li>${escapeHtml(baseName(p))}</li>`).join('');
    const r = await showModal({
      title: t('overwriteTitle'),
      bodyHtml: t('overwriteBody', list),
      buttons: [
        { label: t('cancel'), value: 'cancel' },
        { label: t('skipColliding'), value: 'skip' },
        { label: t('overwrite'), value: 'overwrite', kind: 'primary' },
      ],
    });
    if (r.value === 'cancel') return;
    if (r.value === 'skip') {
      items = items.filter((p) => !destNames.has(baseName(p)));
      if (!items.length) return;
    }
  }
  state.transferring = true;
  updateButtons();
  els.progressBar.classList.add('indeterminate');
  const destDir = destDirOverride || (direction === 'push' ? state.remote.dir : state.local.dir);
  const res = await api.transfer({ direction, serial: state.serial, items, destDir });
  state.transferring = false;
  els.progressBar.classList.remove('indeterminate');
  els.progressBar.style.width = '0%';
  const okCount = res.results.filter((x) => x.ok).length;
  els.transferStatus.textContent = t('transferAllDone', okCount, res.results.length);
  await loadLocal(state.local.dir);
  await loadRemote(state.remote.dir);
}

api.onTransferProgress((p) => {
  const verb = p.direction === 'push' ? t('uploading') : t('downloading');
  if (p.phase === 'done') {
    if (p.ok) log(t('transferDone', p.name, p.summary ? p.summary.rateText : ''), 'ok');
    else log(t('transferFail', p.name, p.error || ''), 'fail');
    return;
  }
  els.transferStatus.textContent = t('transferOne', verb, p.name, p.index + 1, p.total, (p.elapsedMs / 1000).toFixed(1));
  if (p.percent !== null && p.percent !== undefined) {
    els.progressBar.classList.remove('indeterminate');
    els.progressBar.style.width = p.percent + '%';
  } else {
    els.progressBar.classList.add('indeterminate');
    els.progressBar.style.width = '';
  }
});

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
function selectedPaths(side) {
  const pane = state[side];
  return [...pane.selected].map((name) =>
    side === 'local' ? localJoin(pane.dir, name) : remoteJoin(pane.dir, name));
}

$('btnUpload').addEventListener('click', async () => {
  if (state.collapsed.local) {
    const r = await api.pickFiles();
    if (r.ok && r.paths.length) startTransfer('push', r.paths);
    return;
  }
  const paths = selectedPaths('local');
  if (!paths.length) { log(t('pickLocalFirst'), 'fail'); return; }
  startTransfer('push', paths);
});
$('btnDownload').addEventListener('click', () => {
  const paths = selectedPaths('remote');
  if (!paths.length) { log(t('pickRemoteFirst'), 'fail'); return; }
  startTransfer('pull', paths);
});

async function deleteSelected() {
  const side = state.activePane;
  const paths = selectedPaths(side);
  if (!paths.length) { log(t('pickOneFirst'), 'fail'); return; }
  if (side === 'remote' && !state.serial) { log(t('needDevice'), 'fail'); return; }
  const list = paths.map((p) => `<li>${escapeHtml(baseName(p))}</li>`).join('');
  const r = await showModal({
    title: t('deleteTitle'),
    bodyHtml: t('deleteBody', list),
    buttons: [
      { label: t('cancel'), value: 'cancel' },
      { label: t('confirmDelete'), value: 'delete', kind: 'danger' },
    ],
  });
  if (r.value !== 'delete') return;
  const res = side === 'local'
    ? await api.deleteLocal(paths)
    : await api.deleteRemote(state.serial, paths);
  if (!res.ok) log(t('opFailed', res.error), 'fail');
  if (side === 'local') await loadLocal(state.local.dir);
  else await loadRemote(state.remote.dir);
}
$('btnDelete').addEventListener('click', deleteSelected);

async function newFolderInActivePane() {
  const side = state.activePane;
  if (side === 'remote' && !state.serial) { log(t('needDevice'), 'fail'); return; }
  const r = await showModal({
    title: t('newFolderTitle'),
    bodyHtml: escapeHtml(t('folderName')),
    input: '',
    buttons: [
      { label: t('cancel'), value: 'cancel' },
      { label: t('create'), value: 'create', kind: 'primary' },
    ],
  });
  if (r.value !== 'create') return;
  const name = (r.input || '').trim();
  if (!name || name.includes('/')) { log(t('invalidName'), 'fail'); return; }
  const res = side === 'local'
    ? await api.mkdirLocal(localJoin(state.local.dir, name))
    : await api.mkdirRemote(state.serial, remoteJoin(state.remote.dir, name));
  if (!res.ok) log(t('opFailed', res.error), 'fail');
  if (side === 'local') await loadLocal(state.local.dir);
  else await loadRemote(state.remote.dir);
}
$('btnNewFolder').addEventListener('click', newFolderInActivePane);

async function renameSelected() {
  const side = state.activePane;
  const pane = state[side];
  if (pane.selected.size !== 1) { log(t('pickOneFirst'), 'fail'); return; }
  if (side === 'remote' && !state.serial) { log(t('needDevice'), 'fail'); return; }
  const oldName = [...pane.selected][0];
  const r = await showModal({
    title: t('renameTitle'),
    bodyHtml: escapeHtml(t('newName')),
    input: oldName,
    buttons: [
      { label: t('cancel'), value: 'cancel' },
      { label: t('ok'), value: 'ok', kind: 'primary' },
    ],
  });
  if (r.value !== 'ok') return;
  const name = (r.input || '').trim();
  if (!name || name.includes('/') || name === oldName) {
    if (name !== oldName) log(t('invalidName'), 'fail');
    return;
  }
  const res = side === 'local'
    ? await api.renameLocal(localJoin(pane.dir, oldName), localJoin(pane.dir, name))
    : await api.renameRemote(state.serial, remoteJoin(pane.dir, oldName), remoteJoin(pane.dir, name));
  if (!res.ok) log(t('opFailed', res.error), 'fail');
  if (side === 'local') await loadLocal(state.local.dir);
  else await loadRemote(state.remote.dir);
}
$('btnRename').addEventListener('click', renameSelected);

// ---------------------------------------------------------------------------
// Navigation & sorting
// ---------------------------------------------------------------------------
$('localUp').addEventListener('click', () => loadLocal(localParent(state.local.dir)));
$('remoteUp').addEventListener('click', () => loadRemote(remoteParent(state.remote.dir)));
$('remoteHome').addEventListener('click', () => loadRemote('/sdcard'));
$('localGo').addEventListener('click', () => loadLocal(els.localPath.value.trim() || '/'));
$('remoteGo').addEventListener('click', () => loadRemote(els.remotePath.value.trim() || '/sdcard'));
els.localPath.addEventListener('keydown', (e) => { if (e.key === 'Enter') loadLocal(els.localPath.value.trim() || '/'); });
els.remotePath.addEventListener('keydown', (e) => { if (e.key === 'Enter') loadRemote(els.remotePath.value.trim() || '/sdcard'); });
$('localPick').addEventListener('click', async () => {
  const r = await api.pickFolder();
  if (r.ok) loadLocal(r.path);
});
$('localPane').addEventListener('mousedown', () => { state.activePane = 'local'; updateButtons(); });
$('remotePane').addEventListener('mousedown', () => { state.activePane = 'remote'; updateButtons(); });

document.querySelectorAll('th.sortable').forEach((th) => {
  th.addEventListener('click', () => {
    const side = th.closest('.pane').id === 'localPane' ? 'local' : 'remote';
    const pane = state[side];
    if (pane.sortKey === th.dataset.sort) pane.sortDir *= -1;
    else { pane.sortKey = th.dataset.sort; pane.sortDir = 1; }
    sortEntries(pane);
    renderPane(side);
  });
});

// ---------------------------------------------------------------------------
// Drag & drop
// ---------------------------------------------------------------------------
function setupDrop(el, side) {
  el.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    state.activePane = side;
    paneContextMenu(side, ev.clientX, ev.clientY);
  });
  el.addEventListener('dragover', (ev) => {
    ev.preventDefault();
    ev.dataTransfer.dropEffect = 'copy';
    el.classList.add('dragover');
  });
  el.addEventListener('dragleave', (ev) => {
    if (!el.contains(ev.relatedTarget)) el.classList.remove('dragover');
  });
  el.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.classList.remove('dragover');
    if (state.transferring) return;
    // Files from Finder -> upload to phone (only meaningful on remote pane)
    if (ev.dataTransfer.files && ev.dataTransfer.files.length) {
      if (side !== 'remote') return;
      const paths = [...ev.dataTransfer.files].map((f) => api.getPathForFile(f)).filter(Boolean);
      if (paths.length) startTransfer('push', paths);
      return;
    }
    // Between panes
    if (dragPayload && dragPayload.side !== side) {
      const paths = dragPayload.names.map((name) =>
        dragPayload.side === 'local'
          ? localJoin(state.local.dir, name)
          : remoteJoin(state.remote.dir, name));
      startTransfer(dragPayload.side === 'local' ? 'push' : 'pull', paths);
    }
    dragPayload = null;
  });
}
setupDrop($('localDrop'), 'local');
setupDrop($('remoteDrop'), 'remote');
document.addEventListener('dragend', () => { dragPayload = null; });

// ---------------------------------------------------------------------------
// Devices, settings, language
// ---------------------------------------------------------------------------
$('refreshDevices').addEventListener('click', refreshDevices);
els.deviceSelect.addEventListener('change', () => {
  state.serial = els.deviceSelect.value || null;
  refreshDevices();
});

function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $('langToggle').textContent = lang === 'zh' ? 'EN' : '中文';
  document.documentElement.lang = lang === 'zh' ? 'zh' : 'en';
  renderPane('local');
  renderPane('remote');
  refreshDevices();
}
function syncViewToggle() {
  $('viewList').classList.toggle('active', state.viewMode === 'list');
  $('viewGrid').classList.toggle('active', state.viewMode === 'grid');
}
function setViewMode(mode) {
  state.viewMode = mode;
  localStorage.setItem('droidboy-view', mode);
  syncViewToggle();
  renderPane('local');
  renderPane('remote');
}
$('viewList').addEventListener('click', () => setViewMode('list'));
$('viewGrid').addEventListener('click', () => setViewMode('grid'));
syncViewToggle();

$('langToggle').addEventListener('click', async () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  await api.setSettings({ lang });
  applyLang();
});

$('openSettings').addEventListener('click', async () => {
  const s = await api.getSettings();
  const r = await showModal({
    title: t('settingsTitle'),
    bodyHtml:
      `<div>${escapeHtml(t('adbPathLabel'))}</div>` +
      `<div class="mono" style="margin-top:6px">${escapeHtml(t('currentAdb', s.resolvedAdbPath))}</div>`,
    input: s.adbPath || '',
    buttons: [
      { label: t('useBundled'), value: 'bundled' },
      { label: t('browse'), value: 'browse' },
      { label: t('cancel'), value: 'cancel' },
      { label: t('save'), value: 'save', kind: 'primary' },
    ],
  });
  if (r.value === 'browse') {
    const picked = await api.pickAdb();
    if (picked.ok) {
      await api.setSettings({ adbPath: picked.path });
      await refreshDevices();
    }
    return;
  }
  if (r.value === 'bundled') {
    await api.setSettings({ adbPath: '' });
    await refreshDevices();
    return;
  }
  if (r.value === 'save') {
    await api.setSettings({ adbPath: (r.input || '').trim() });
    await refreshDevices();
  }
});

$('deviceRename').addEventListener('click', async () => {
  if (!state.serial) { log(t('needDevice'), 'fail'); return; }
  const dev = state.devices.find((d) => d.serial === state.serial);
  const r = await showModal({
    title: t('deviceAliasTitle'),
    bodyHtml: escapeHtml(t('deviceAliasHint')),
    input: state.deviceAliases[state.serial] || (dev && dev.model) || '',
    buttons: [
      { label: t('cancel'), value: 'cancel' },
      { label: t('save'), value: 'save', kind: 'primary' },
    ],
  });
  if (r.value !== 'save') return;
  const name = (r.input || '').trim();
  if (name) state.deviceAliases[state.serial] = name;
  else delete state.deviceAliases[state.serial];
  await api.setSettings({ deviceAliases: state.deviceAliases });
  await refreshDevices();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
(async function init() {
  try {
    const v = await api.appVersion();
    if (v) $('appVersion').textContent = 'v' + v;
  } catch (_) { /* keep the version baked into the HTML */ }
  const s = await api.getSettings();
  state.deviceAliases = s.deviceAliases || {};
  lang = s.lang === 'en' ? 'en' : 'zh';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  $('langToggle').textContent = lang === 'zh' ? 'EN' : '中文';
  const home = await api.homeInfo();
  await loadLocal(home.downloads);
  await refreshDevices();
})();
