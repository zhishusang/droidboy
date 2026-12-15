'use strict';
const assert = require('node:assert');
const {
  shQuote, remoteJoin, remoteParent, baseName,
  listRemoteArgs, mkdirRemoteArgs, deleteRemoteArgs, renameRemoteArgs, moveRemoteArgs,
  pushArgs, pullArgs,
} = require('../lib/adb');

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log('ok -', label);
}

check('shQuote plain path', () => {
  assert.strictEqual(shQuote('/sdcard/Download'), "'/sdcard/Download'");
});

check('shQuote path with spaces stays one token', () => {
  assert.strictEqual(shQuote('/sdcard/My Books/a b.txt'), "'/sdcard/My Books/a b.txt'");
});

check('shQuote escapes single quotes', () => {
  assert.strictEqual(shQuote("/sdcard/it's.txt"), "'/sdcard/it'\\''s.txt'");
});

check('shQuote neutralizes command injection attempts (bash round-trip)', () => {
  const { execFileSync } = require('node:child_process');
  const payloads = [
    "/sdcard/x'; rm -rf / #",
    '/sdcard/$(reboot)`id`;x',
    "/sdcard/it's a \"test\" $HOME",
    '/sdcard/line1\nline2',
    '/sdcard/back\\slash',
    '/sdcard/中文 空格.txt',
  ];
  for (const p of payloads) {
    const out = execFileSync('bash', ['-c', 'printf %s ' + shQuote(p)], { encoding: 'utf8' });
    assert.strictEqual(out, p, 'round-trip must reproduce the payload verbatim: ' + JSON.stringify(p));
  }
});

check('shQuote handles $, backticks, semicolons literally', () => {
  assert.strictEqual(shQuote('/sdcard/$(reboot)`id`;x'), "'/sdcard/$(reboot)`id`;x'");
});

check('listRemoteArgs builds shell command with quoted dir', () => {
  assert.deepStrictEqual(
    listRemoteArgs('SER1', '/sdcard/My Books'),
    ['-s', 'SER1', 'shell', "ls -la -- '/sdcard/My Books/'"]
  );
  assert.deepStrictEqual(
    listRemoteArgs('SER1', '/sdcard', false),
    ['-s', 'SER1', 'shell', "ls -la '/sdcard/'"]
  );
});

check('mkdir/delete/rename quote every path', () => {
  assert.deepStrictEqual(
    mkdirRemoteArgs('S', "/sdcard/a'b"),
    ['-s', 'S', 'shell', "mkdir -p -- '/sdcard/a'\\''b'"]
  );
  assert.deepStrictEqual(
    deleteRemoteArgs('S', ['/sdcard/a b.txt', '/sdcard/c.txt']),
    ['-s', 'S', 'shell', "rm -rf -- '/sdcard/a b.txt' '/sdcard/c.txt'"]
  );
  assert.deepStrictEqual(
    renameRemoteArgs('S', '/sdcard/old name.txt', '/sdcard/new name.txt'),
    ['-s', 'S', 'shell', "mv -- '/sdcard/old name.txt' '/sdcard/new name.txt'"]
  );
  assert.deepStrictEqual(
    moveRemoteArgs('S', ['/sdcard/a b.jpg', '/sdcard/c.jpg'], '/sdcard/DCIM'),
    ['-s', 'S', 'shell', "mv -- '/sdcard/a b.jpg' '/sdcard/c.jpg' '/sdcard/DCIM/'"]
  );
});

check('push/pull use argument arrays (no shell interpolation)', () => {
  assert.deepStrictEqual(
    pushArgs('S', '/Users/Dary/Downloads/a b.txt', '/sdcard/Download'),
    ['-s', 'S', 'push', '-a', '/Users/Dary/Downloads/a b.txt', '/sdcard/Download']
  );
  assert.deepStrictEqual(
    pullArgs('S', '/sdcard/Download/a b.txt', '/Users/Dary/Downloads'),
    ['-s', 'S', 'pull', '-a', '/sdcard/Download/a b.txt', '/Users/Dary/Downloads']
  );
});

check('remoteJoin / remoteParent / baseName', () => {
  assert.strictEqual(remoteJoin('/sdcard', 'Download'), '/sdcard/Download');
  assert.strictEqual(remoteJoin('/sdcard/', 'Download'), '/sdcard/Download');
  assert.strictEqual(remoteJoin('/', 'sdcard'), '/sdcard');
  assert.strictEqual(remoteParent('/sdcard/Download'), '/sdcard');
  assert.strictEqual(remoteParent('/sdcard'), '/');
  assert.strictEqual(remoteParent('/'), '/');
  assert.strictEqual(baseName('/sdcard/Download/a b.txt'), 'a b.txt');
  assert.strictEqual(baseName('/sdcard/Download/'), 'Download');
});

check('listRemoteArgs appends trailing slash for symlink dirs', () => {
  assert.deepStrictEqual(
    listRemoteArgs('S', '/sdcard'),
    ['-s', 'S', 'shell', "ls -la -- '/sdcard/'"]
  );
  assert.deepStrictEqual(
    listRemoteArgs('S', '/sdcard/'),
    ['-s', 'S', 'shell', "ls -la -- '/sdcard/'"]
  );
  assert.deepStrictEqual(
    listRemoteArgs('S', '/sdcard/Download', false),
    ['-s', 'S', 'shell', "ls -la '/sdcard/Download/'"]
  );
});

console.log(`\nquoting.test.js: ${passed} checks passed`);
