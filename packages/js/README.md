# dispo-guard (Node.js / TypeScript)

[![npm](https://img.shields.io/npm/v/dispo-guard)](https://www.npmjs.com/package/dispo-guard) [![downloads](https://img.shields.io/npm/dw/dispo-guard)](https://www.npmjs.com/package/dispo-guard) [![PyPI](https://img.shields.io/pypi/v/dispo-guard)](https://pypi.org/project/dispo-guard/) [![license](https://img.shields.io/npm/l/dispo-guard)](LICENSE) [![pipeline](https://github.com/center4solution/dispo-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/center4solution/dispo-guard/actions)

**Detect disposable / temporary email addresses: offline, zero dependencies, with your own include and exclude lists.**

```bash
npm install dispo-guard
```

## Features

- Catches well-known throwaway inbox providers (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail…)
- **Include list:** block extra domains
- **Exclude list:** always allow trusted domains. **Exclude always wins**
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Accepts a full email **or** a bare domain
- Trims whitespace, ignores case, strips trailing dots, accepts `@domain` in lists
- `null`, `undefined`, empty or non-string input returns `false` and never throws
- No network calls, no API key, **zero dependencies**
- Ships **CommonJS + ESM + TypeScript types**
- Node.js 14+

## Usage

```js
const { isDisposable, createChecker } = require('dispo-guard');
// or: import { isDisposable, createChecker } from 'dispo-guard';

isDisposable('john@mailinator.com');   // true
isDisposable('  JOHN@Yopmail.com ');   // true  (trimmed, case-insensitive)
isDisposable('a@sub.guerrillamail.com'); // true (subdomain)
isDisposable('temp-mail.org');         // true  (bare domain)
isDisposable('john@gmail.com');        // false
isDisposable(null);                    // false
```

### One-off include / exclude

```js
isDisposable('a@spamdomain.xyz', { include: ['spamdomain.xyz'] }); // true
isDisposable('a@33mail.com', { exclude: ['33mail.com'] });         // false
```

### Reusable checker (recommended with custom lists)

Build it once and reuse it. Passing options to `isDisposable` builds a new checker on every call.

```js
const checker = createChecker({
  include: ['spamdomain.xyz', '@another-spam.io'],
  exclude: ['33mail.com'],
});

checker.isDisposable('a@spamdomain.xyz');      // true
checker.isDisposable('a@deep.spamdomain.xyz'); // true
checker.isDisposable('a@33mail.com');          // false
checker.domains;                               // sorted, frozen merged list
```

### Express example

```js
app.post('/signup', (req, res) => {
  if (checker.isDisposable(req.body.email)) {
    return res.status(422).json({ error: 'Disposable email addresses are not allowed.' });
  }
  // ...
});
```

## API

| Export | Description |
|---|---|
| `isDisposable(emailOrDomain, options?)` | `true` if the email/domain is disposable. `options` = `{ include?, exclude? }` |
| `createChecker(options?)` | Returns `{ isDisposable(emailOrDomain), domains }` with your lists applied |
| `getDomain(emailOrDomain)` | The normalised domain part (`' A@B.com. '` → `'b.com'`) |
| `domains` | The frozen built-in list |

```ts
interface CheckerOptions {
  include?: string[]; // extra domains to treat as disposable
  exclude?: string[]; // domains to always treat as safe (wins over everything)
}
```

## Why dispo-guard

- **Allowlist built in.** Unblock a domain without forking the list.
- **Same list and rules** as the PHP, Laravel, Python, Ruby and .NET packages, so your whole stack agrees.
- **Private.** Addresses never leave your server, unlike API-based checkers.
- **Curated list** (currently 63 providers), which keeps false positives low. Add your own with `include`.

Not an email syntax validator. Pair it with your usual email format check.

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>

## Raw domain list

```js
const domains = require('dispo-guard/domains.json'); // string[]
```

## Help grow the list

Blocking a domain with `include` that we're missing? Share it so every user benefits:

- Run `npx dispo-guard report spamdomain.xyz`. It opens a pre-filled GitHub issue in your browser (nothing is sent automatically), or
- [Open a "Report a disposable domain" issue](https://github.com/center4solution/dispo-guard/issues/new?template=report-domain.yml)

A real provider being blocked? [Report a false positive](https://github.com/center4solution/dispo-guard/issues/new?template=false-positive.yml). Until it's fixed, unblock it right away with `exclude: ['thatdomain.com']`.

Check from the terminal: `npx dispo-guard check user@example.com`
