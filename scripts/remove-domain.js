// Remove domains from data/domains.json and sync every package.
//   node scripts/remove-domain.js somedomain.com
// Note: a domain that is in the community blocklist comes back on the next sync.
const { readMaster, clean, save } = require('./lib');

const input = new Set(clean(process.argv.slice(2)));
if (!input.size) { console.log('Usage: node scripts/remove-domain.js <domain> [domain...]'); process.exit(1); }

const current = readMaster();
const removed = current.filter((d) => input.has(d));
const final = save(current.filter((d) => !input.has(d)));
console.log(removed.length ? `Removed: ${removed.join(', ')}` : 'None of those were in the list.');
console.log(`Total domains: ${final.length}`);
