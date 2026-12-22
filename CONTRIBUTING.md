# Contributing to dispo-guard

## Suggest a domain
Open an issue or a pull request on GitHub with:
- the domain (e.g. `spamdomain.xyz`)
- proof it is disposable (link to the temp-mail site, or a screenshot)

## Add a domain yourself
```bash
node scripts/add-domain.js spamdomain.xyz
node scripts/validate-domains.js
```
This adds it to `data/domains.json` and copies the list into every package. To take one out: `node scripts/remove-domain.js <domain>`. Commit all changed files.

## Rules for accepting a domain
- It must hand out inboxes without sign-up or with throwaway sign-up.
- Normal free providers (Gmail, Outlook, Yahoo, Proton, etc.) are never added.
- Report a false positive (a real provider being blocked) as an issue; it will be removed.

## The domain list
All disposable domains live in one file: **`data/domains.json`** (one domain per line, sorted).

- `node scripts/sync-domains.js` adds new domains from the community blocklist (runs daily in GitHub Actions). It only adds, never removes.
- Each package gets an automatic copy of `data/domains.json`. Don't edit those copies.

## Code changes
Keep the same API in every language: `isDisposable` / `is_disposable` / `disposable?`, plus include and exclude. Add tests for every change.
