# DispoGuard (.NET)

**Detect disposable / temporary email addresses in .NET, with an ASP.NET Core validation attribute and your own include and exclude lists.**

```bash
dotnet add package DispoGuard
```

## Features

- Catches well-known throwaway inbox providers (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail…)
- **`[NotDisposableEmail]`** data-annotation attribute for ASP.NET Core / MVC / Razor Pages / minimal-API model validation (.NET 8+)
- **Include list:** block extra domains
- **Exclude list:** always allow trusted domains. **Exclude always wins**
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Accepts a full email **or** a bare domain
- Trims whitespace, ignores case, strips trailing dots, accepts `@domain` in lists
- `null`, empty or whitespace input returns `false`
- Domain list embedded in the assembly and loaded lazily once
- Thread-safe for reads, nullable-annotated
- No network calls. Targets **netstandard2.0** and **net8.0**

## Usage

```csharp
using DispoGuard;

// Quick static check with the built-in list
EmailChecker.Check("john@mailinator.com");      // true
EmailChecker.Check("a@sub.guerrillamail.com");  // true  (subdomain)
EmailChecker.Check("temp-mail.org");            // true  (bare domain)
EmailChecker.Check("john@gmail.com");           // false

// Reusable checker with custom lists
var checker = new EmailChecker(
    include: new[] { "spamdomain.xyz", "@another-spam.io" },
    exclude: new[] { "33mail.com" });

checker.IsDisposable("a@spamdomain.xyz"); // true
checker.IsDisposable("a@33mail.com");     // false
checker.Domains;                          // sorted merged list
```

### Register in dependency injection

```csharp
builder.Services.AddSingleton(new EmailChecker(
    include: builder.Configuration.GetSection("DispoGuard:Include").Get<string[]>(),
    exclude: builder.Configuration.GetSection("DispoGuard:Exclude").Get<string[]>()));
```

### ASP.NET Core model validation (.NET 8+)

```csharp
public class SignupModel
{
    [Required, EmailAddress, NotDisposableEmail]
    public string Email { get; set; } = "";
}
```

- Empty values pass. Add `[Required]` to require the field.
- The error message is `"Disposable email addresses are not allowed."`. Override it with `[NotDisposableEmail(ErrorMessage = "...")]`.
- The attribute uses the **built-in list**. For custom include/exclude lists, check with your own `EmailChecker` instance in the controller or service.

## API

| Member | Description |
|---|---|
| `new EmailChecker(IEnumerable<string>? include = null, IEnumerable<string>? exclude = null)` | Built-in list + include − exclude |
| `bool IsDisposable(string? emailOrDomain)` | `true` if disposable |
| `IReadOnlyList<string> Domains` | Sorted merged list |
| `static bool Check(string? emailOrDomain)` | Quick check with the built-in list |
| `static IReadOnlyList<string> DefaultDomains` | The built-in list |
| `static string GetDomain(string? input)` | Normalised domain part |
| `NotDisposableEmailAttribute` | Validation attribute (.NET 8+) |

## Why DispoGuard

- **Allowlist built in.** Unblock a domain without forking the list.
- **Same list and rules** as the Node, PHP, Laravel, Python and Ruby packages, so your whole stack agrees.
- **Private.** Addresses never leave your server, unlike API-based checkers.
- **Curated list** (currently 63 providers), which keeps false positives low. Add your own with `include`.

Not an email syntax validator. Pair it with `[EmailAddress]`.

## Tests

```bash
dotnet test tests/DispoGuard.Tests
```

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>
