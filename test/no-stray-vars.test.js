// Guard against the v1.0.9 context-menu crash: a stray `st.` reference
// (meant `pane.`) threw at runtime and the menu never opened. node --check
// cannot catch undefined identifiers, so scan for known-bad patterns.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'renderer.js'), 'utf8');
let failures = 0;

function check(name, ok) {
  if (!ok) { console.error('FAIL:', name); failures++; }
}

check('no stray st. references', !/[^a-zA-Z]st\./.test(src));
check('entryContextMenu defined', /function entryContextMenu\(/.test(src));
check('entryContextMenu uses pane.selected', /pane\.selected/.test(src));

if (failures) { console.error(failures + ' check(s) failed'); process.exit(1); }
console.log('no-stray-vars.test.js: 3 checks passed');
