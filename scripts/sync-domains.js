// Pull new domains from the community blocklist into data/domains.json, then copy it into every package.
// Only adds domains; it never removes yours.
//   node scripts/sync-domains.js            fetch new domains (Node 18+)
//   node scripts/sync-domains.js --offline  just copy data/domains.json into the packages
const { readMaster, clean, save } = require('./lib');

const UPSTREAM_URL =
  'https://raw.githubusercontent.com/disposable-email-domains/disposable-email-domains/main/disposable_email_blocklist.conf';

async function main() {
  const current = readMaster();
  let incoming = [];
  if (!process.argv.includes('--offline')) {
    const res = await fetch(UPSTREAM_URL);
    if (!res.ok) throw new Error(`Upstream fetch failed: HTTP ${res.status}`);
    incoming = clean((await res.text()).split('\n').filter((l) => l.trim() && !l.startsWith('#')));
    if (incoming.length < 1000) throw new Error(`Upstream list looks broken (${incoming.length} domains)`);
  }
  const final = save([...current, ...incoming]);
  console.log(`Domains: ${final.length} (was ${current.length}, +${final.length - current.length}). Synced into all packages.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
