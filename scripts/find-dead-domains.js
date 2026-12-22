// Find dead domains: domains that no longer exist in DNS (NXDOMAIN), so they can't receive email.
//   node scripts/find-dead-domains.js                 report only -> data/dead-domains.json
//   node scripts/find-dead-domains.js --remove        also remove them from data/domains.json
//   node scripts/find-dead-domains.js --limit 500     test on the first 500 domains
// Timeouts and DNS errors count as "unknown" and are never removed.
const fs = require('fs');
const path = require('path');
const dns = require('dns').promises;
const { DATA, readMaster, save } = require('./lib');

const args = process.argv.slice(2);
const REMOVE = args.includes('--remove');
const LIMIT = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : Infinity;
const CONCURRENCY = 64;

const resolver = new dns.Resolver({ timeout: 4000, tries: 2 });
resolver.setServers(['1.1.1.1', '8.8.8.8', '9.9.9.9']);

const NOT_FOUND = new Set(['ENOTFOUND', 'NXDOMAIN']);
const NO_DATA = new Set(['ENODATA']);

async function status(domain) {
  // alive if it has mail servers or an address; dead only if DNS says the name does not exist
  for (const fn of ['resolveMx', 'resolve4', 'resolveNs']) {
    try {
      const r = await resolver[fn](domain);
      if (r && r.length) return 'alive';
    } catch (e) {
      if (NOT_FOUND.has(e.code)) return 'dead';
      if (!NO_DATA.has(e.code)) return 'unknown';
    }
  }
  return 'unknown'; // exists but has no MX / A / NS records
}

async function main() {
  const all = readMaster();
  const list = all.slice(0, LIMIT);
  const result = { alive: 0, dead: [], unknown: [] };
  let i = 0, done = 0;
  const started = Date.now();

  async function worker() {
    while (i < list.length) {
      const d = list[i++];
      const s = await status(d);
      if (s === 'alive') result.alive++; else result[s].push(d);
      if (++done % 1000 === 0) {
        const mins = ((Date.now() - started) / 60000).toFixed(1);
        console.log(`${done}/${list.length} checked (${mins} min) dead=${result.dead.length} unknown=${result.unknown.length}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  result.dead.sort(); result.unknown.sort();
  fs.writeFileSync(path.join(DATA, 'dead-domains.json'), JSON.stringify({
    checkedAt: new Date().toISOString(), checked: list.length,
    alive: result.alive, dead: result.dead, unknown: result.unknown,
  }, null, 2) + '\n');
  console.log(`\nChecked ${list.length}: alive ${result.alive}, dead ${result.dead.length}, unknown ${result.unknown.length}`);
  console.log('Report: data/dead-domains.json');

  if (REMOVE && result.dead.length) {
    if (result.dead.length > list.length * 0.9) throw new Error('Over 90% look dead: DNS is probably blocked here. Nothing removed.');
    const deadSet = new Set(result.dead);
    const final = save(all.filter((d) => !deadSet.has(d)));
    console.log(`Removed ${result.dead.length} dead domains. Total now: ${final.length}`);
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
