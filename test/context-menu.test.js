// Regression test for the v1.0.9 right-click failures (2026-12-16):
// 1) list/grid right-click only offered "copy file name" (copy image/file
//    lived only in the preview menu);
// 2) the first fix crashed the menu outright via a stray `st.` reference —
//    node --check cannot catch undefined identifiers, so this test actually
//    EXECUTES entryContextMenu with stubs and asserts the menu items.
// It also guards the version badge added in v1.0.10 so a stale install is
// visible at a glance instead of three builds all calling themselves 1.0.9.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'renderer', 'renderer.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'renderer', 'index.html'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const preload = fs.readFileSync(path.join(root, 'preload.js'), 'utf8');

let failures = 0;
function check(name, ok) {
  if (!ok) { console.error('FAIL:', name); failures++; }
}

// --- wiring: attach() must register a contextmenu listener that opens the
// entry menu (this covers both list rows and grid cards).
check('attach registers contextmenu listener',
  /addEventListener\('contextmenu'/.test(renderer));
check('contextmenu listener calls entryContextMenu',
  /entryContextMenu\(side, entry, ev\.clientX, ev\.clientY\)/.test(renderer));

// --- execute entryContextMenu with stubs -----------------------------------
function makeEl() {
  const el = {
    children: [],
    style: {},
    textContent: '',
    className: '',
    disabled: false,
    classList: {
      _set: new Set(['hidden']),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      contains(c) { return this._set.has(c); },
    },
    appendChild(child) { this.children.push(child); return child; },
    addEventListener() {},
    contains() { return false; },
    getBoundingClientRect() { return { width: 180, height: 200 }; },
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return ''; },
    set(v) { if (v === '') el.children = []; },
  });
  return el;
}

const contextMenuEl = makeEl();
const labels = { menuPreview: '预览', menuOpen: '打开', upload: '上传', download: '下载',
  rename: '重命名', menuCopyImage: '复制图片', menuCopyFile: '复制文件',
  menuCopyName: '复制文件名', delete: '删除', newFolder: '新建文件夹',
  menuRefreshPane: '刷新此栏' };

const sandbox = {
  contextMenuEl,
  document: { createElement: () => makeEl(), addEventListener() {} },
  window: { innerWidth: 1200, innerHeight: 800 },
  state: {
    serial: 'test-serial',
    local: { dir: '/Users/x/Downloads', entries: [], selected: new Set() },
    remote: { dir: '/sdcard/截屏录屏', entries: [], selected: new Set() },
  },
  t: (k) => labels[k] || k,
  previewEntry() {}, onRowDblClick() {}, startTransfer() {}, selectedPaths: () => [],
  renameSelected() {}, deleteSelected() {}, newFolderInActivePane() {},
  loadLocal() {}, loadRemote() {}, log() {},
  localJoin: (d, n) => d + '/' + n,
  remoteJoin: (d, n) => d + '/' + n,
  isImageName: (n) => /\.(png|jpg|jpeg|gif|webp)$/i.test(n),
  api: { previewImageData: async () => ({ ok: false }), copyImage: async () => ({ ok: true }),
    copyFile: async () => ({ ok: true }), copyText: async () => ({ ok: true }) },
};

// Slice the menu functions out of the renderer and run them for real.
const start = renderer.indexOf('function hideContextMenu()');
const end = renderer.indexOf('function paneContextMenu(');
check('menu functions found for execution', start >= 0 && end > start);
const menuSrc = renderer.slice(start, end);

const run = new Function(...Object.keys(sandbox),
  menuSrc + '\nreturn { entryContextMenu, showContextMenu, hideContextMenu };');
let menu = null;
try {
  menu = run(...Object.values(sandbox));
} catch (err) {
  check('menu code loads without throwing: ' + err.message, false);
}

if (menu) {
  const img = { name: 'Screenshot.png', type: 'file' };
  sandbox.state.remote.entries = [img];
  sandbox.state.remote.selected = new Set(['Screenshot.png']);
  try {
    menu.entryContextMenu('remote', img, 10, 10);
    const texts = contextMenuEl.children.map((c) => c.textContent).filter(Boolean);
    check('menu becomes visible', !contextMenuEl.classList.contains('hidden'));
    check('image menu offers 复制图片', texts.includes('复制图片'));
    check('image menu offers 复制文件', texts.includes('复制文件'));
    check('image menu keeps 复制文件名', texts.includes('复制文件名'));
    check('image menu offers 预览', texts.includes('预览'));
  } catch (err) {
    check('entryContextMenu executes without throwing: ' + err.message, false);
  }

  const txt = { name: 'notes.txt', type: 'file' };
  sandbox.state.local.entries = [txt];
  sandbox.state.local.selected = new Set(['notes.txt']);
  try {
    menu.entryContextMenu('local', txt, 10, 10);
    const texts = contextMenuEl.children.map((c) => c.textContent).filter(Boolean);
    check('non-image menu offers 复制文件', texts.includes('复制文件'));
    check('non-image menu omits 复制图片', !texts.includes('复制图片'));
  } catch (err) {
    check('entryContextMenu (local txt) executes: ' + err.message, false);
  }
}

// --- version badge (v1.0.10) ------------------------------------------------
check('index.html has appVersion badge', /id="appVersion"/.test(html));
check('renderer fills badge from api.appVersion', /api\.appVersion\(\)/.test(renderer));
check('preload exposes appVersion', /appVersion:/.test(preload));
check('main handles app:version', /ipcMain\.handle\('app:version'/.test(main));
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
check('package version is 1.0.10', pkg.version === '1.0.10');
check('HTML fallback version matches package', html.includes('v' + pkg.version));

if (failures) { console.error(failures + ' check(s) failed'); process.exit(1); }
console.log('context-menu.test.js: all checks passed');
