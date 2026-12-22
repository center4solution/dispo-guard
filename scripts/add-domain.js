// Add domains to data/domains.json and sync every package.
//   node scripts/add-domain.js spamdomain.xyz another-temp.net
const { DOMAIN_RE, readMaster, clean, save } = require('./lib');

const input = clean(process.argv.slice(2));
if (!input.length) { console.log('Usage: node scripts/add-domain.js <domain> [domain...]'); process.exit(1); }

const invalid = input.filter((d) => !DOMAIN_RE.test(d));
if (invalid.length) { console.error('Not valid domains: ' + invalid.join(', ')); process.exit(1); }

const current = readMaster();
const added = input.filter((d) => !current.includes(d));
const final = save([...current, ...added]);
console.log(added.length ? `Added: ${added.join(', ')}` : 'Already in the list.');
console.log(`Total domains: ${final.length}`);
