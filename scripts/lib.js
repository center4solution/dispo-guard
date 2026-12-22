// Shared helpers. data/domains.json is the single master list of all disposable domains.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const MASTER = path.join(DATA, 'domains.json');

const TARGETS = [
  'packages/js/domains.json',
  'packages/php/src/domains.json',
  'packages/python/src/dispo_guard/domains.json',
  'packages/ruby/lib/dispo_guard/domains.json',
  'packages/dotnet/src/DispoGuard/domains.json',
];

const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/;

const readMaster = () => JSON.parse(fs.readFileSync(MASTER, 'utf8'));

function clean(list) {
  return [...new Set(list.map((d) => String(d).trim().toLowerCase().replace(/^\*\./, '').replace(/^@/, '').replace(/\.$/, '')).filter(Boolean))].sort();
}

/** Save the master list (one domain per line, easy to review in git) and copy it into every package. */
function save(list) {
  const final = clean(list);
  const invalid = final.filter((d) => !DOMAIN_RE.test(d));
  if (invalid.length) throw new Error('Invalid domains: ' + invalid.slice(0, 20).join(', '));
  fs.writeFileSync(MASTER, '[\n' + final.map((d) => `  ${JSON.stringify(d)}`).join(',\n') + '\n]\n');
  const compact = JSON.stringify(final) + '\n'; // packages get the compact form: smaller downloads
  for (const t of TARGETS) {
    fs.mkdirSync(path.dirname(path.join(ROOT, t)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, t), compact);
  }
  return final;
}

module.exports = { ROOT, DATA, MASTER, TARGETS, DOMAIN_RE, readMaster, clean, save };
