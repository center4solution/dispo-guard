#!/usr/bin/env node
'use strict';
// dispo-guard CLI
//   npx dispo-guard check user@example.com     -> is it disposable?
//   npx dispo-guard report spamdomain.xyz      -> opens a pre-filled GitHub issue to suggest it
// The report command sends nothing by itself: it only opens a page in your browser.
const { execFile } = require('child_process');
const { isDisposable, getDomain } = require('./index.js');

const REPO = 'https://github.com/center4solution/dispo-guard';
const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/;

function openUrl(url) {
  const [cmd, args] =
    process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] :
    process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  execFile(cmd, args, (err) => { if (err) console.log('Could not open a browser. Open this link yourself:'); });
}

function usage() {
  console.log('Usage:\n  dispo-guard check <email-or-domain>\n  dispo-guard report <domain> [--no-open]');
  process.exit(1);
}

const [cmd, value, ...rest] = process.argv.slice(2);
if (!cmd || !value) usage();

if (cmd === 'check') {
  const result = isDisposable(value);
  console.log(`${getDomain(value)}: ${result ? 'disposable' : 'not disposable'}`);
  process.exit(result ? 2 : 0);
} else if (cmd === 'report') {
  const domain = getDomain(value).replace(/^\*\./, '');
  if (!DOMAIN_RE.test(domain)) { console.error(`Not a valid domain: ${value}`); process.exit(1); }
  if (isDisposable(domain)) { console.log(`${domain} is already in the list. Thanks!`); process.exit(0); }
  const url = `${REPO}/issues/new?` + new URLSearchParams({
    template: 'report-domain.yml',
    title: `[domain] ${domain}`,
    domain,
  }).toString();
  console.log(`Report ${domain}:\n${url}`);
  if (!rest.includes('--no-open')) openUrl(url);
} else {
  usage();
}
