// Set the same version in all 6 packages.
//   node scripts/bump-version.js patch|minor|major   (based on the npm package version)
//   node scripts/bump-version.js 1.2.0
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const p = (f) => path.join(ROOT, f);

const pkg = JSON.parse(fs.readFileSync(p('packages/js/package.json'), 'utf8'));
const arg = process.argv[2] || 'patch';
let next = arg;
if (['patch', 'minor', 'major'].includes(arg)) {
  const [a, b, c] = pkg.version.split('.').map(Number);
  next = arg === 'major' ? `${a + 1}.0.0` : arg === 'minor' ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
}
if (!/^\d+\.\d+\.\d+$/.test(next)) { console.error('Bad version: ' + next); process.exit(1); }

function edit(file, re, replacement) {
  const s = fs.readFileSync(p(file), 'utf8');
  if (!re.test(s)) throw new Error(`Version not found in ${file}`);
  fs.writeFileSync(p(file), s.replace(re, replacement));
}

pkg.version = next;
fs.writeFileSync(p('packages/js/package.json'), JSON.stringify(pkg, null, 2) + '\n');
edit('packages/python/pyproject.toml', /^version = "[^"]+"/m, `version = "${next}"`);
edit('packages/python/src/dispo_guard/__init__.py', /^__version__ = "[^"]+"/m, `__version__ = "${next}"`);
edit('packages/ruby/dispo_guard.gemspec', /s\.version\s*=\s*"[^"]+"/, `s.version     = "${next}"`);
edit('packages/ruby/lib/dispo_guard.rb', /VERSION = "[^"]+"/, `VERSION = "${next}"`);
edit('packages/dotnet/src/DispoGuard/DispoGuard.csproj', /<Version>[^<]+<\/Version>/, `<Version>${next}</Version>`);
for (const f of ['packages/php/composer.json', 'packages/laravel/composer.json']) {
  const j = JSON.parse(fs.readFileSync(p(f), 'utf8'));
  j.version = next; // Packagist reads git tags; this keeps the files in step
  fs.writeFileSync(p(f), JSON.stringify(j, null, 4) + '\n');
}
console.log(`All packages set to ${next}`);
