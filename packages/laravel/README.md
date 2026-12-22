# laravel-dispo-guard

**Block disposable / temporary email addresses in Laravel validation, with a string rule, a rule object, a facade and a config file.**

Built on [`yourname/dispo-guard`](../php/README.md). Works offline, needs no API key, and makes no HTTP calls.

```bash
composer require yourname/laravel-dispo-guard
```

The service provider and the `DispoGuard` facade alias are **auto-discovered**. No manual registration is needed.

Publish the config (optional):

```bash
php artisan vendor:publish --tag=dispo-guard-config
```

## Features

- **`not_disposable`** string validation rule
- **`NotDisposableEmail`** rule object
- **`DispoGuard`** facade for checks anywhere in your app
- **Config-driven** include list, exclude list and error message
- **Exclude always wins**, so you can never block a trusted domain by accident
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Checker registered as a **singleton** and built once per request
- Laravel 10, 11 and 12 · PHP 8.1+

## Usage

### String rule

```php
$request->validate([
    'email' => 'required|email|not_disposable',
]);
```

### Rule object

```php
use DispoGuard\Laravel\Rules\NotDisposableEmail;

$request->validate([
    'email' => ['required', 'email', new NotDisposableEmail],
]);
```

### Form Request

```php
public function rules(): array
{
    return ['email' => ['required', 'email', 'not_disposable']];
}
```

### Facade

```php
use DispoGuard;

DispoGuard::isDisposable('a@yopmail.com'); // true
DispoGuard::domains();                     // merged list (built-in + include − exclude)
```

### Dependency injection

```php
use DispoGuard\Checker;

public function store(Request $request, Checker $checker)
{
    if ($checker->isDisposable($request->email)) { /* ... */ }
}
```

## Configuration

`config/dispo-guard.php`:

```php
return [
    // Extra domains to block
    'include' => ['spamdomain.xyz'],

    // Domains to always allow (wins over include and the built-in list)
    'exclude' => ['33mail.com'],

    // Validation error message
    'message' => 'Disposable email addresses are not allowed.',
];
```

## Notes

- Both rules fail for non-string values. Keep `required|email` in front for format checks and clear messages.
- If you cache config, run `php artisan config:clear` (or `config:cache`) after editing the lists.

## Why dispo-guard

- **Allowlist and blocklist in config.** No forking, no custom rule classes.
- **Same list and rules** as the Node, Python, Ruby and .NET packages, so your whole stack agrees.
- **Private and fast.** Addresses never leave your server, and checks are in-memory lookups.

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>
