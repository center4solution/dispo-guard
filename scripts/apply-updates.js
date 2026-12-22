// One-time: adds the raw-list export and README badges to the npm package. Safe to run twice.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const pkgPath = path.join(ROOT, 'packages/js/package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.exports = pkg.exports || {};
pkg.exports['./domains.json'] = './domains.json';
pkg.exports['./package.json'] = './package.json';
pkg.files = [...new Set([...(pkg.files || []), 'domains.json'])];
pkg.scripts = { ...(pkg.scripts || {}), test: 'node test.js && node ../../scripts/validate-domains.js' };
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log('package.json: added exports["./domains.json"] and data validation to npm test');

const badges =
  '[![npm](https://img.shields.io/npm/v/dispo-guard)](https://www.npmjs.com/package/dispo-guard) ' +
  '[![downloads](https://img.shields.io/npm/dw/dispo-guard)](https://www.npmjs.com/package/dispo-guard) ' +
  '[![PyPI](https://img.shields.io/pypi/v/dispo-guard)](https://pypi.org/project/dispo-guard/) ' +
  '[![license](https://img.shields.io/npm/l/dispo-guard)](LICENSE) ' +
  '[![pipeline](https://github.com/center4solution/dispo-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/center4solution/dispo-guard/actions)';

const rawUsage =
  '\n## Raw domain list\n\n```js\nconst domains = require(\'dispo-guard/domains.json\'); // string[]\n```\n';

for (const rel of ['README.md', 'packages/js/README.md']) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) continue;
  let s = fs.readFileSync(file, 'utf8');
  if (!s.includes('img.shields.io')) s = s.replace(/^(# .*\n)/, `$1\n${badges}\n`);
  if (rel.startsWith('packages/js') && !s.includes("dispo-guard/domains.json")) s += rawUsage;
  fs.writeFileSync(file, s);
  console.log(`${rel}: badges added`);
}
