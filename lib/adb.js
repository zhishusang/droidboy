'use strict';
/**
 * DroidBoy core ADB logic.
 *
 * Pure functions only (no Electron, no child_process) so they can be
 * unit-tested with plain Node. The Electron main process imports these
 * builders/parsers and does the actual spawning.
 *
 * Security rule: adb is always spawned with an argument array. The only
 * place a shell is involved is the *device* shell behind `adb shell`,
 * which joins its arguments with spaces. Remote paths are therefore
 * single-quote escaped with shQuote() before being embedded.
 */

/** Escape a string for safe inclusion in a POSIX-style shell command. */
function shQuote(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

/** Join a remote POSIX path. Always uses forward slashes. */
function remoteJoin(dir, name) {
  if (!dir || dir === '/') return '/' + name;
  return dir.replace(/\/+$/, '') + '/' + name;
}

/** Parent of a remote path ('/sdcard/Download' -> '/sdcard', '/sdcard' -> '/'). */
function remoteParent(p) {
  const clean = String(p).replace(/\/+$/, '');
  const idx = clean.lastIndexOf('/');
  if (idx <= 0) return '/';
  return clean.slice(0, idx);
}

/** Basename of a remote or local POSIX path. */
function baseName(p) {
  const clean = String(p).replace(/\/+$/, '');
  const idx = clean.lastIndexOf('/');
  return idx === -1 ? clean : clean.slice(idx + 1);
}

// ---------------------------------------------------------------------------
// Command builders. Each returns { args: [...] } for spawn(adbPath, args).
// ---------------------------------------------------------------------------

function devicesArgs() {
  return ['devices', '-l'];
}

function shellArgs(serial, commandString) {
  const args = [];
  if (serial) args.push('-s', serial);
  args.push('shell', commandString);
  return args;
}

function listRemoteArgs(serial, dir, withDashDash = true) {
  // Append trailing slash so symlinks to directories (e.g. /sdcard -> /storage/self/primary)
  // list their contents instead of printing the symlink entry itself.
  const target = dir.endsWith('/') ? dir : dir + '/';
  const cmd = 'ls -la' + (withDashDash ? ' -- ' : ' ') + shQuote(target);
  return shellArgs(serial, cmd);
}

function mkdirRemoteArgs(serial, dir) {
  return shellArgs(serial, 'mkdir -p -- ' + shQuote(dir));
}

function deleteRemoteArgs(serial, paths) {
  const cmd = 'rm -rf -- ' + paths.map(shQuote).join(' ');
  return shellArgs(serial, cmd);
}

function renameRemoteArgs(serial, from, to) {
  return shellArgs(serial, 'mv -- ' + shQuote(from) + ' ' + shQuote(to));
}

function moveRemoteArgs(serial, paths, destDir) {
  const cmd = 'mv -- ' + paths.map(shQuote).join(' ') + ' ' + shQuote(destDir.replace(/\/+$/, '') + '/');
  return shellArgs(serial, cmd);
}

function pushArgs(serial, localPath, remoteDir) {
  const args = [];
  if (serial) args.push('-s', serial);
  args.push('push', '-a', localPath, remoteDir);
  return args;
}

function pullArgs(serial, remotePath, localDir) {
  const args = [];
  if (serial) args.push('-s', serial);
  args.push('pull', '-a', remotePath, localDir);
  return args;
}

// ---------------------------------------------------------------------------
// Parsers
// ---------------------------------------------------------------------------

/**
 * Parse `adb devices -l` output.
 * Returns [{ serial, state, model, product, device, transportId }].
 */
function parseDevices(output) {
  const devices = [];
  for (const rawLine of String(output).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('List of devices')) continue;
    if (line.startsWith('*')) continue; // daemon chatter
    const m = line.match(/^(\S+)\s+(\S+)(?:\s+(.*))?$/);
    if (!m) continue;
    const [, serial, state, rest] = m;
    const kv = {};
    if (rest) {
      for (const pair of rest.split(/\s+/)) {
        const i = pair.indexOf(':');
        if (i > 0) kv[pair.slice(0, i)] = pair.slice(i + 1);
      }
    }
    devices.push({
      serial,
      state,
      model: kv.model ? kv.model.replace(/_/g, ' ') : '',
      product: kv.product || '',
      device: kv.device || '',
      transportId: kv.transport_id || '',
    });
  }
  return devices;
}

const MONTHS = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

// drwxrwx--x 4 u0_a123 sdcard_rw 4096 2026-12-13 22:59 Download
// -rw-rw---- 1 u0_a123 sdcard_rw 122880 2026-12-14 23:35 cover.jpg
// lrwxrwxrwx 1 root root 21 2026-12-13 22:59 sdcard -> /storage/self/primary
// -rw-r--r-- 1 root root 33  Dec 13 22:59 some file.txt
// -rw-r--r-- 1 root root 33  Dec 13  2025 old file.txt
// Size column is a plain byte count for files/dirs, but device nodes
// print "major, minor" (e.g. "10, 58") — accept both shapes.
const LS_LINE_RE = /^([dlbcps-][rwxstST-]{9}[.+@]?)\s+\d+\s+\S+\s+\S+\s+(\d+,\s*\d+|\S+)\s+(?:(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})|([A-Z][a-z]{2})\s+(\d{1,2})\s+(?:(\d{2}):(\d{2})|(\d{4})))\s+(.+)$/;

/**
 * Parse `ls -la` output from an Android (toybox/busybox) shell.
 * Returns [{ name, type: 'dir'|'file'|'link'|'other', size, mtime, linkTarget }]
 * mtime is epoch milliseconds (device-local time interpreted as local).
 * '.' and '..' entries are omitted.
 */
function parseLsLa(output, now = new Date()) {
  const entries = [];
  for (const rawLine of String(output).split(/\r?\n/)) {
    const line = rawLine.replace(/\r$/, '');
    if (!line || line.startsWith('total ')) continue;
    const m = line.match(LS_LINE_RE);
    if (!m) continue;
    const perm = m[1];
    const kind = perm[0];
    const sizeToken = m[2];
    // Capture groups: 3-7 = YYYY-MM-DD HH:MM; 8-9 = Mon DD;
    // 10-11 = HH:MM (recent form); 12 = YYYY (old form); 13 = name.
    let name = m[13];
    let linkTarget = null;
    if (kind === 'l') {
      const arrow = name.indexOf(' -> ');
      if (arrow !== -1) {
        linkTarget = name.slice(arrow + 4);
        name = name.slice(0, arrow);
      }
    }
    if (name === '.' || name === '..') continue;

    let mtime = null;
    if (m[3] !== undefined) {
      // YYYY-MM-DD HH:MM
      mtime = new Date(+m[3], +m[4] - 1, +m[5], +m[6], +m[7]).getTime();
    } else if (m[8] !== undefined) {
      // Mon DD HH:MM  or  Mon DD YYYY
      const month = MONTHS[m[8]];
      const day = +m[9];
      if (m[10] !== undefined) {
        let year = now.getFullYear();
        const candidate = new Date(year, month, day, +m[10], +m[11]).getTime();
        // ls shows HH:MM for recent files; if that lands in the future,
        // the file is from last year.
        if (candidate > now.getTime() + 24 * 3600 * 1000) year -= 1;
        mtime = new Date(year, month, day, +m[10], +m[11]).getTime();
      } else if (m[12] !== undefined) {
        mtime = new Date(+m[12], month, day).getTime();
      }
    }

    const size = /^\d+$/.test(sizeToken) ? parseInt(sizeToken, 10) : null;
    entries.push({
      name,
      type: kind === 'd' ? 'dir' : kind === '-' ? 'file' : kind === 'l' ? 'link' : 'other',
      size,
      mtime,
      linkTarget,
    });
  }
  return entries;
}

/**
 * Parse a progress percentage from an adb push/pull output chunk.
 * adb prints lines like "[ 42%] /sdcard/file" when attached to a tty.
 * Returns the last percentage found, or null.
 */
function parseProgressPercent(chunk) {
  const matches = [...String(chunk).matchAll(/\[\s*(\d{1,3})%\]/g)];
  if (!matches.length) return null;
  const pct = parseInt(matches[matches.length - 1][1], 10);
  return Math.min(100, Math.max(0, pct));
}

/**
 * Parse the final adb push/pull summary line, e.g.
 * "file.txt: 1 file pushed, 0 skipped. 45.2 MB/s (12345 bytes in 0.001s)"
 * Returns { bytes, rateText } or null.
 */
function parseTransferSummary(chunk) {
  const m = String(chunk).match(/([\d.]+)\s*(B|KB|MB|GB)\/s\s*\((\d+)\s*bytes in ([\d.]+)s\)/);
  if (!m) return null;
  return { bytes: parseInt(m[3], 10), rateText: m[1] + ' ' + m[2] + '/s', seconds: parseFloat(m[4]) };
}

/** Human-readable byte size. */
function formatSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return bytes + ' B';
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i += 1; }
  return v.toFixed(v >= 100 ? 0 : 1) + ' ' + units[i];
}

module.exports = {
  shQuote,
  remoteJoin,
  remoteParent,
  baseName,
  devicesArgs,
  shellArgs,
  listRemoteArgs,
  mkdirRemoteArgs,
  deleteRemoteArgs,
  renameRemoteArgs,
  moveRemoteArgs,
  pushArgs,
  pullArgs,
  parseDevices,
  parseLsLa,
  parseProgressPercent,
  parseTransferSummary,
  formatSize,
};
