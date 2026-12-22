# dispo-guard

[![npm](https://img.shields.io/npm/v/dispo-guard)](https://www.npmjs.com/package/dispo-guard) [![downloads](https://img.shields.io/npm/dw/dispo-guard)](https://www.npmjs.com/package/dispo-guard) [![PyPI](https://img.shields.io/pypi/v/dispo-guard)](https://pypi.org/project/dispo-guard/) [![license](https://img.shields.io/npm/l/dispo-guard)](LICENSE) [![pipeline](https://github.com/center4solution/dispo-guard/actions/workflows/ci.yml/badge.svg)](https://github.com/center4solution/dispo-guard/actions)

**Block disposable / temporary email addresses in any stack, with one shared domain list and one consistent API.**

dispo-guard detects throwaway inboxes (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail and more), so you can keep fake signups, trial abuse and spam accounts out of your app. It ships as native packages for **Node.js/TypeScript, PHP, Laravel, Python, Ruby/Rails and .NET/ASP.NET Core**. All of them give the same answer for the same input.

```js
isDisposable('john@mailinator.com'); // true
isDisposable('john@gmail.com');      // false
```

---

## Packages

| Stack | Folder | Registry | Install | Docs |
|---|---|---|---|---|
| Node.js / TypeScript | `packages/js` | npm | `npm i dispo-guard` | [README](packages/js/README.md) |
| PHP | `packages/php` | Packagist | `composer require yourname/dispo-guard` | [README](packages/php/README.md) |
| Laravel | `packages/laravel` | Packagist | `composer require yourname/laravel-dispo-guard` | [README](packages/laravel/README.md) |
| Python | `packages/python` | PyPI | `pip install dispo-guard` | [README](packages/python/README.md) |
| Ruby / Rails | `packages/ruby` | RubyGems | `gem install dispo_guard` | [README](packages/ruby/README.md) |
| .NET / ASP.NET Core | `packages/dotnet` | NuGet | `dotnet add package DispoGuard` | [README](packages/dotnet/README.md) |

---

## Features

- **6 ecosystems, 1 behaviour.** Every package uses the same domain list and the same matching rules. A Node API, a Laravel admin panel and a Python worker will never disagree about the same address.
- **Custom include list.** Block extra domains you've seen abused, on top of the built-in list.
- **Custom exclude list (allowlist).** Always allow domains you trust. **Exclude always wins**, over both the built-in list and your include list, so you can never block a customer by accident.
- **Subdomain matching.** `user@anything.mailinator.com` is caught because `mailinator.com` is listed. Excludes match subdomains too.
- **Email or domain input.** Pass `john@yopmail.com` or just `yopmail.com`.
- **Forgiving input handling.** Whitespace is trimmed, case is ignored, trailing dots (`yopmail.com.`) are stripped, and list entries may start with `@` (`@spam.xyz`). Empty, `null` or non-string input returns `false` and never throws.
- **Offline and private.** No API keys, no HTTP calls, no DNS lookups. Email addresses never leave your server.
- **Zero runtime dependencies.** JS, PHP, Python and Ruby use only the standard library. .NET needs `System.Text.Json`, and only on `netstandard2.0`.
- **Fast.** The list is loaded once and cached. Each check is a few hash-set lookups (one per domain level).
- **Framework-ready:**
  - **Laravel:** `not_disposable` string rule, `NotDisposableEmail` rule object, `DispoGuard` facade, publishable config, auto-discovery
  - **Rails:** `validates :email, dispo_guard: true` plus a global `DispoGuard.configure` block
  - **ASP.NET Core:** `[NotDisposableEmail]` data-annotation attribute
- **Typed.** TypeScript definitions, both ESM and CommonJS builds, a Python `py.typed` marker, and nullable-annotated C#.
- **MIT licensed.**

---

## How it's different

| | dispo-guard | Typical alternatives |
|---|---|---|
| Languages | Node, PHP, Laravel, Python, Ruby, .NET from **one** repo and list | Usually a single language. Mixing libraries across services gives inconsistent results |
| Allowlist / exclude | Built in. **Exclude always wins** | Often missing. You fork the list or wrap the library to unblock a domain |
| Custom blocklist | Per checker, per call, or from framework config | Often means editing the package's data file |
| Subdomains | Matched automatically, for both block and allow | Often exact-match only, so `x.mailinator.com` slips through |
| Network / privacy | 100% offline, no keys, no rate limits | API services send every address to a third party and can be slow, rate-limited or down |
| Dependencies | None (stdlib only) | Some pull in HTTP clients, DNS resolvers or large data packages |
| Framework glue | Laravel rule + facade, Rails validator, ASP.NET attribute included | Often a separate package, or you write it yourself |
| Bad input | `null`, empty, non-string and odd casing are handled safely, returning `false` | Some throw or mis-parse |

The built-in list is **curated, not huge** (currently 63 well-known disposable providers). That keeps false positives near zero. Use `include` for anything specific to your traffic, and contribute widely used domains back to `data/domains.json`.

---

## How matching works

The rules are identical in every package:

1. **Get the domain.** Trim, lowercase, take everything after the last `@` (or the whole string if there's no `@`), and strip a trailing `.`.
2. **Normalise your lists.** Same treatment for `include`/`exclude`, plus a leading `@` is removed and empty entries are dropped.
3. **Build the blocklist.** `built-in list + include - exclude`.
4. **Check exclude first.** If the domain or any parent domain is in `exclude`, the result is **not disposable**.
5. **Check the blocklist.** If the domain or any parent domain is listed, the result is **disposable**.

Parent domains are checked down to two labels. For `a.b.mailinator.com` the checker tries `a.b.mailinator.com`, then `b.mailinator.com`, then `mailinator.com`. A bare TLD like `com` is never matched.

---

## Quick start in every language

**Node.js / TypeScript**
```js
import { isDisposable, createChecker } from 'dispo-guard';
isDisposable('john@mailinator.com'); // true
const checker = createChecker({ include: ['spamdomain.xyz'], exclude: ['33mail.com'] });
checker.isDisposable('a@33mail.com'); // false
```

**PHP**
```php
use DispoGuard\Checker;
Checker::check('john@mailinator.com'); // true
$checker = new Checker(include: ['spamdomain.xyz'], exclude: ['33mail.com']);
```

**Laravel**
```php
$request->validate(['email' => 'required|email|not_disposable']);
```

**Python**
```python
from dispo_guard import is_disposable, Checker
is_disposable("john@yopmail.com")  # True
checker = Checker(include=["spamdomain.xyz"], exclude=["33mail.com"])
```

**Ruby / Rails**
```ruby
DispoGuard.disposable?("a@mailinator.com") # => true
validates :email, dispo_guard: true
```

**.NET / ASP.NET Core**
```csharp
EmailChecker.Check("john@mailinator.com"); // true
public class SignupModel { [NotDisposableEmail] public string Email { get; set; } = ""; }
```

---

## What dispo-guard does *not* do

- It does **not** validate email syntax. Use your framework's email validator alongside it (`email` in Laravel, `EmailAddress` in .NET, and so on).
- It does **not** check MX records or whether a mailbox exists.
- It does **not** fetch lists at runtime. The list updates when you upgrade the package.

---

## Repository layout

```
data/domains.json          # the single source of truth for the domain list
scripts/sync-domains.js    # dedupes, sorts and copies the list into every package
packages/js                # npm: dispo-guard
packages/php               # Packagist: yourname/dispo-guard
packages/laravel           # Packagist: yourname/laravel-dispo-guard (uses the PHP package)
packages/python            # PyPI: dispo-guard
packages/ruby              # RubyGems: dispo_guard
packages/dotnet            # NuGet: DispoGuard
```

## Updating the domain list

1. Edit `data/domains.json`.
2. Run `node scripts/sync-domains.js`. It lowercases, trims, dedupes and sorts the list, then copies it into every package.
3. Run the tests, bump the versions and publish.

## Running tests

| Package | Command |
|---|---|
| JS | `cd packages/js && npm test` |
| PHP | `cd packages/php && composer install && composer test` |
| Python | `cd packages/python && pip install pytest && python -m pytest` |
| Ruby | `cd packages/ruby && rspec` |
| .NET | `cd packages/dotnet && dotnet test tests/DispoGuard.Tests` |

## Publishing notes

- Replace `yourname` with your Packagist vendor name in both `composer.json` files and the READMEs.
- Set `s.authors` in `packages/ruby/dispo_guard.gemspec`.

## Contributing

Issues and merge requests are welcome at <https://github.com/center4solution/dispo-guard>. When you suggest a domain, include evidence that it's a public disposable-mail service.

## License

[MIT](LICENSE)

## Help grow the list

Blocking a domain with `include` that we're missing? Share it so every user benefits:

- Run `npx dispo-guard report spamdomain.xyz`. It opens a pre-filled GitHub issue in your browser (nothing is sent automatically), or
- [Open a "Report a disposable domain" issue](https://github.com/center4solution/dispo-guard/issues/new?template=report-domain.yml)

A real provider being blocked? [Report a false positive](https://github.com/center4solution/dispo-guard/issues/new?template=false-positive.yml). Until it's fixed, unblock it right away with `exclude: ['thatdomain.com']`.

Check from the terminal: `npx dispo-guard check user@example.com`
