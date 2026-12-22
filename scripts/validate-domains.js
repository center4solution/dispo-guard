// Checks data/domains.json and that every package has the same list. Exits with code 1 on any problem.
const fs = require('fs');
const path = require('path');
const { ROOT, TARGETS, DOMAIN_RE, readMaster } = require('./lib');

const errors = [];
const list = readMaster();

if (!Array.isArray(list) || list.length < 1000) errors.push(`List too small: ${list.length}`);

const seen = new Set();
list.forEach((d, i) => {
  if (typeof d !== 'string' || !DOMAIN_RE.test(d)) errors.push(`Invalid domain at ${i}: ${d}`);
  if (seen.has(d)) errors.push(`Duplicate: ${d}`);
  if (i > 0 && list[i - 1] >= d) errors.push(`Not sorted at ${i}: ${list[i - 1]} / ${d}`);
  seen.add(d);
});

const compact = JSON.stringify(list) + '\n';
for (const t of TARGETS) {
  const file = path.join(ROOT, t);
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== compact) errors.push(`Out of sync: ${t} (run node scripts/sync-domains.js --offline)`);
}

if (errors.length) { console.error(errors.slice(0, 50).join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log(`Data OK: ${list.length} domains, valid, sorted, no duplicates, all packages in sync.`);
