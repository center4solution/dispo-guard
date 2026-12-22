# dispo_guard (Ruby / Rails)

**Detect disposable / temporary email addresses in Ruby, with a Rails validator, global config and your own include and exclude lists.**

```bash
gem install dispo_guard
```

or in your `Gemfile`:

```ruby
gem "dispo_guard"
```

## Features

- Catches well-known throwaway inbox providers (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail…)
- **Rails validator:** `validates :email, dispo_guard: true`
- **Global config** via `DispoGuard.configure` (ideal in an initializer)
- **Include list:** block extra domains
- **Exclude list:** always allow trusted domains. **Exclude always wins**
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Accepts a full email **or** a bare domain
- Trims whitespace, ignores case, strips trailing dots, accepts `@domain` in lists
- `nil`, empty or non-string input returns `false`
- No network calls, **no runtime dependencies**
- Ruby 3.0+

## Usage

```ruby
require "dispo_guard"

DispoGuard.disposable?("a@mailinator.com")        # => true
DispoGuard.disposable?("a@sub.guerrillamail.com") # => true  (subdomain)
DispoGuard.disposable?("temp-mail.org")           # => true  (bare domain)
DispoGuard.disposable?("a@gmail.com")             # => false
DispoGuard.disposable?(nil)                       # => false

# One-off include / exclude
DispoGuard.disposable?("a@spamdomain.xyz", include: ["spamdomain.xyz"]) # => true

# Reusable checker
checker = DispoGuard::Checker.new(include: ["spamdomain.xyz"], exclude: ["33mail.com"])
checker.disposable?("a@33mail.com") # => false
checker.domains                     # => sorted merged list
```

## Rails

```ruby
# config/initializers/dispo_guard.rb
DispoGuard.configure do |c|
  c.include = ["spamdomain.xyz"]
  c.exclude = ["33mail.com"]
end
```

```ruby
# app/models/user.rb
class User < ApplicationRecord
  validates :email, presence: true, dispo_guard: true
  # custom message:
  # validates :email, dispo_guard: { message: "must be a real address" }
end
```

- Blank values are skipped. Use `presence: true` to require the field.
- The default error is `"uses a disposable email address"`.
- The validator uses the global `DispoGuard.configure` lists.
- The validator class (`DispoGuardValidator`) loads automatically when ActiveModel is present.

## API

| Name | Description |
|---|---|
| `DispoGuard.disposable?(email_or_domain, include: nil, exclude: nil)` | Check with the global config, or with one-off lists |
| `DispoGuard.configure { \|c\| c.include = [...]; c.exclude = [...] }` | Set the global lists |
| `DispoGuard::Checker.new(include: [], exclude: [])` | Reusable checker |
| `Checker#disposable?(email_or_domain)` | `true` if disposable |
| `Checker#domains` | Sorted merged list |
| `DispoGuard.default_domains` | The built-in list (frozen) |
| `DispoGuard.get_domain(value)` | Normalised domain part |

## Why dispo_guard

- **Allowlist built in.** Unblock a domain without forking the list.
- **Same list and rules** as the Node, PHP, Laravel, Python and .NET packages, so your whole stack agrees.
- **Private.** Addresses never leave your server, unlike API-based checkers.
- **Curated list** (currently 63 providers), which keeps false positives low. Add your own with `include`.

Not an email syntax validator. Pair it with `URI::MailTo::EMAIL_REGEXP` or your usual format check.

## Tests

```bash
rspec
```

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>
