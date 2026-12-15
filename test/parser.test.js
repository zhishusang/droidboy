'use strict';
const assert = require('node:assert');
const { parseLsLa, parseDevices, parseProgressPercent, parseTransferSummary } = require('../lib/adb');

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log('ok -', label);
}

// Realistic toybox `ls -la /sdcard` output (Hisense A9 style).
const sample = [
  'total 36',
  'drwxrwx--x  4 u0_a123 sdcard_rw 4096 2026-12-13 22:59 .',
  'drwxr-xr-x 21 root    root      4096 2026-12-13 22:59 ..',
  'drwxrwx--x  2 u0_a123 sdcard_rw 4096 2026-12-13 22:59 Alarms',
  'drwxrwx--x 14 u0_a123 sdcard_rw 4096 2026-12-14 23:30 Download',
  '-rw-rw----  1 u0_a123 sdcard_rw 122880 2026-12-14 23:35 cover.jpg',
  '-rw-rw----  1 u0_a123 sdcard_rw 33400000 2026-12-13 23:00 Huo Liu Xing Fei Guo Ma Ni Gan Ge - A Chuo.pdf',
  '-rw-rw----  1 u0_a123 sdcard_rw 1300000 2026-12-13 23:00 尼泊尔 不平衡的边界.mobi',
  '-rw-rw----  1 u0_a123 sdcard_rw 60 2026-12-15 16:57 openmtp-test-20261215.txt',
  'lrwxrwxrwx  1 root    root        21 2026-12-13 22:59 sdcard -> /storage/self/primary',
  'lrwxrwxrwx  1 root    root        10 2026-12-13 22:59 link with space -> /sdcard/Download',
  '-rw-r--r--  1 root    root        33 Dec 13 22:59 busybox style.txt',
  '-rw-r--r--  1 root    root        44 Dec 13  2025 old file.txt',
  '-rw-r--r--  1 root    root        55 Jan  2 10:11 new year.txt',
  'crw-------  1 root    root     10, 58 2026-12-13 22:59 weird-device-node',
  '',
].join('\n');

const now = new Date(2026, 11, 15, 17, 0, 0);
const entries = parseLsLa(sample, now);
const byName = Object.fromEntries(entries.map((e) => [e.name, e]));

check('skips total, dot and dotdot', () => {
  assert.strictEqual(entries.length, 12);
  assert.ok(!byName['.'] && !byName['..']);
});

check('parses directories', () => {
  assert.strictEqual(byName['Download'].type, 'dir');
  assert.strictEqual(byName['Alarms'].type, 'dir');
  assert.strictEqual(byName['Download'].size, 4096);
});

check('parses file size and ISO date', () => {
  const e = byName['cover.jpg'];
  assert.strictEqual(e.type, 'file');
  assert.strictEqual(e.size, 122880);
  assert.strictEqual(e.mtime, new Date(2026, 11, 14, 23, 35).getTime());
});

check('parses names with spaces', () => {
  assert.ok(byName['Huo Liu Xing Fei Guo Ma Ni Gan Ge - A Chuo.pdf']);
  assert.strictEqual(byName['Huo Liu Xing Fei Guo Ma Ni Gan Ge - A Chuo.pdf'].size, 33400000);
});

check('parses Chinese filenames', () => {
  const e = byName['尼泊尔 不平衡的边界.mobi'];
  assert.ok(e);
  assert.strictEqual(e.size, 1300000);
});

check('parses symlinks and strips target', () => {
  const e = byName['sdcard'];
  assert.strictEqual(e.type, 'link');
  assert.strictEqual(e.linkTarget, '/storage/self/primary');
  assert.strictEqual(byName['link with space'].linkTarget, '/sdcard/Download');
});

check('parses busybox Mon DD HH:MM dates', () => {
  const e = byName['busybox style.txt'];
  assert.strictEqual(e.mtime, new Date(2026, 11, 13, 22, 59).getTime());
});

check('parses Mon DD YYYY dates', () => {
  const e = byName['old file.txt'];
  assert.strictEqual(e.mtime, new Date(2025, 11, 13).getTime());
});

check('Mon DD HH:MM in the future rolls back a year', () => {
  // now = 2026-12-15; "Jan 2 10:11" must be 2026-01-02 (past), fine.
  const e = byName['new year.txt'];
  assert.strictEqual(e.mtime, new Date(2026, 0, 2, 10, 11).getTime());
  // And with now in January, a December time belongs to last year.
  const jan = parseLsLa('-rw-r--r-- 1 root root 1 Dec 31 23:59 x.txt', new Date(2026, 0, 2));
  assert.strictEqual(jan[0].mtime, new Date(2025, 11, 31, 23, 59).getTime());
});

check('device node size becomes null, type other', () => {
  const e = byName['weird-device-node'];
  assert.strictEqual(e.type, 'other');
  assert.strictEqual(e.size, null);
});

check('CRLF line endings tolerated', () => {
  const crlf = parseLsLa(sample.replace(/\n/g, '\r\n'), now);
  assert.strictEqual(crlf.length, 12);
  assert.ok(crlf.find((e) => e.name === 'cover.jpg'));
});

check('garbage lines ignored', () => {
  assert.strictEqual(parseLsLa('hello world\nls: /nope: No such file or directory\n', now).length, 0);
});

// --- devices -------------------------------------------------------------
check('parses adb devices -l', () => {
  const out = [
    'List of devices attached',
    'HLTE556N1234567        device product:HLTE556N model:HLTE556N device:HLTE556N transport_id:1',
    'emulator-5554          offline transport_id:2',
    'ABC123                 unauthorized transport_id:3',
    '',
  ].join('\n');
  const devs = parseDevices(out);
  assert.strictEqual(devs.length, 3);
  assert.strictEqual(devs[0].serial, 'HLTE556N1234567');
  assert.strictEqual(devs[0].state, 'device');
  assert.strictEqual(devs[0].model, 'HLTE556N');
  assert.strictEqual(devs[1].state, 'offline');
  assert.strictEqual(devs[2].state, 'unauthorized');
});

check('model underscores become spaces', () => {
  const devs = parseDevices('X1 device product:p model:Pixel_8_Pro device:d transport_id:1');
  assert.strictEqual(devs[0].model, 'Pixel 8 Pro');
});

check('daemon chatter ignored', () => {
  const out = '* daemon not running; starting now at tcp:5037\n* daemon started successfully\nList of devices attached\n\n';
  assert.strictEqual(parseDevices(out).length, 0);
});

// --- transfer output -----------------------------------------------------
check('parses progress percent (last wins, clamped)', () => {
  assert.strictEqual(parseProgressPercent('[ 42%] /sdcard/a.txt'), 42);
  assert.strictEqual(parseProgressPercent('[ 10%] x\n[ 87%] x'), 87);
  assert.strictEqual(parseProgressPercent('no progress here'), null);
  assert.strictEqual(parseProgressPercent('[ 100%] done'), 100);
});

check('parses transfer summary', () => {
  const s = parseTransferSummary('a.txt: 1 file pushed, 0 skipped. 45.2 MB/s (12345 bytes in 0.001s)');
  assert.strictEqual(s.bytes, 12345);
  assert.strictEqual(s.rateText, '45.2 MB/s');
  assert.strictEqual(parseTransferSummary('nothing'), null);
});

check('parses SELinux/ACL permission suffixes (. + @)', () => {
  const out = [
    '-rw-r--r--. 1 root root 33 2026-12-13 22:59 dot.txt',
    '-rw-r--r--+ 1 root root 33 2026-12-13 22:59 plus.txt',
    'drwxr-xr-x@ 2 root root 4096 2026-12-13 22:59 atdir',
  ].join('\n');
  const e = parseLsLa(out);
  assert.strictEqual(e.length, 3);
  assert.strictEqual(e[0].name, 'dot.txt');
  assert.strictEqual(e[1].name, 'plus.txt');
  assert.strictEqual(e[2].type, 'dir');
});

console.log(`\nparser.test.js: ${passed} checks passed`);
