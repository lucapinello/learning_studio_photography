// PROTOTYPE for the owner: deploy-time stamping, so source files never contain hand-written ?v= strings.
// Copies a servable source folder to an output folder and rewrites every relative module / stylesheet URL
// to carry one release stamp. It only copies and stamps: no bundling, no transpiling.
//   node stamp-site.proto.mjs <sourceDir> <outDir> <stamp>
import fs from 'node:fs';
import path from 'node:path';

const [source, out, stamp] = process.argv.slice(2);
if (!source || !out || !stamp) { console.error('usage: stamp-site.proto.mjs <sourceDir> <outDir> <stamp>'); process.exit(2); }
const SKIP_DIRS = new Set(['vendor', 'assets']);          // copied (or linked) untouched
let stamped = 0, filesChanged = 0;

// import x from './a.js?v=0.7.1'  |  export ... from './a.js'  |  import('./a.js')  ->  ...'./a.js?v=<stamp>'
const moduleUrl = /((?:^|[;}\n])\s*(?:import|export)\b[^'"`;]*?\bfrom\s*|(?:^|[;}\n])\s*import\s*|\bimport\s*\(\s*)(['"`])(\.{1,2}\/[^'"`?]+\.js)(?:\?v=[^'"`]*)?\2/g;
const htmlUrl = /((?:src|href)=")(\.\/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?(")/g;

function copy(dir, rel = '') {
  fs.mkdirSync(path.join(out, rel), { recursive: true });
  for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const from = path.join(dir, rel, entry.name), to = path.join(out, rel, entry.name);
    const isDir = entry.isDirectory() || (entry.isSymbolicLink() && fs.statSync(from).isDirectory());
    if (isDir) {
      if (SKIP_DIRS.has(entry.name) && rel === '') { if (!fs.existsSync(to)) fs.symlinkSync(fs.realpathSync(from), to); }   // prototype: link big folders
      else copy(dir, path.join(rel, entry.name));
      continue;
    }
    if (!/\.(js|html)$/.test(entry.name)) { fs.copyFileSync(from, to); continue; }
    const text = fs.readFileSync(from, 'utf8');
    let count = 0;
    const next = entry.name.endsWith('.html')
      ? text.replace(htmlUrl, (_m, a, url, z) => { count++; return `${a}${url}?v=${stamp}${z}`; })
      : text.replace(moduleUrl, (_m, lead, quote, url) => { count++; return `${lead}${quote}${url}?v=${stamp}${quote}`; });
    fs.writeFileSync(to, next);
    stamped += count; if (next !== text) filesChanged++;
  }
}
copy(source);
fs.writeFileSync(path.join(out, 'version.json'), JSON.stringify({ version: stamp }) + '\n');
console.log(`stamped ${stamped} URLs in ${filesChanged} files with ?v=${stamp}; wrote version.json`);
