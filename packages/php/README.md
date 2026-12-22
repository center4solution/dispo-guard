# dispo-guard (PHP)

**Detect disposable / temporary email addresses in plain PHP: offline, zero dependencies, with your own include and exclude lists.**

> Using Laravel? Install [`yourname/laravel-dispo-guard`](../laravel/README.md) for validation rules, a facade and config.

```bash
composer require yourname/dispo-guard
```

## Features

- Catches well-known throwaway inbox providers (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail…)
- **Include list:** block extra domains
- **Exclude list:** always allow trusted domains. **Exclude always wins**
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Accepts a full email **or** a bare domain
- Trims whitespace, ignores case, strips trailing dots, accepts `@domain` in lists
- `null` or empty input returns `false`
- Built-in list loaded once per request and cached statically
- No network calls, **no dependencies**, `strict_types`
- PHP 8.1+

## Usage

```php
use DispoGuard\Checker;

// Quick static check
Checker::check('john@mailinator.com');   // true
Checker::check('john@gmail.com');        // false
Checker::check('temp-mail.org');         // true (bare domain)
Checker::check(null);                    // false

// Static check with lists
Checker::check('a@spamdomain.xyz', include: ['spamdomain.xyz']); // true

// Reusable instance (recommended with custom lists)
$checker = new Checker(
    include: ['spamdomain.xyz', '@another-spam.io'],
    exclude: ['33mail.com'],
);

$checker->isDisposable('a@spamdomain.xyz');      // true
$checker->isDisposable('a@deep.spamdomain.xyz'); // true
$checker->isDisposable('a@33mail.com');          // false
$checker->domains();                             // sorted merged list
```

### Form handling example

```php
if ($checker->isDisposable($_POST['email'] ?? null)) {
    http_response_code(422);
    exit('Disposable email addresses are not allowed.');
}
```

## API

| Method | Description |
|---|---|
| `new Checker(array $include = [], array $exclude = [])` | Builds a checker: built-in list + include − exclude |
| `$checker->isDisposable(?string $emailOrDomain): bool` | `true` if disposable |
| `$checker->domains(): array` | Sorted merged list |
| `Checker::check(?string $emailOrDomain, array $include = [], array $exclude = []): bool` | One-off check |
| `Checker::defaultDomains(): array` | The built-in list |
| `Checker::getDomain(?string $input): string` | Normalised domain part |

## Why dispo-guard

- **Allowlist built in.** Unblock a domain without forking the list.
- **Same list and rules** as the Node, Python, Ruby and .NET packages, so your whole stack agrees.
- **Private.** Addresses never leave your server, unlike API-based checkers.
- **Curated list** (currently 63 providers), which keeps false positives low. Add your own with `include`.

Not an email syntax validator. Pair it with `filter_var($email, FILTER_VALIDATE_EMAIL)`.

## Tests

```bash
composer install && composer test
```

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>
