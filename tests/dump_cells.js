// Prints every Python cell (assets/py/cells-*.js) as JSON: { id: { title, code } }.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'assets', 'py');
const win = {}; win.window = win;
for (const f of fs.readdirSync(dir).filter((f) => /^cells-.*\.js$/.test(f)).sort()) vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), win, { filename: f });
const out = {};
for (const [id, c] of Object.entries(win.PY_CELLS || {})) out[id] = { title: c.title, code: c.code };
process.stdout.write(JSON.stringify(out));
