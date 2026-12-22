# dispo-guard (Python)

**Detect disposable / temporary email addresses: offline, zero dependencies, with your own include and exclude lists.**

```bash
pip install dispo-guard
```

## Features

- Catches well-known throwaway inbox providers (Mailinator, YOPmail, Guerrilla Mail, 10MinuteMail, temp-mail…)
- **Include list:** block extra domains
- **Exclude list:** always allow trusted domains. **Exclude always wins**
- **Subdomain matching:** `a@x.mailinator.com` is caught
- Accepts a full email **or** a bare domain
- Trims whitespace, ignores case, strips trailing dots, accepts `@domain` in lists
- `None`, empty or non-string input returns `False`
- Built-in list loaded lazily once and cached
- No network calls, **no dependencies**, fully typed (`py.typed`)
- Python 3.9+

## Usage

```python
from dispo_guard import is_disposable, Checker

is_disposable("john@yopmail.com")          # True
is_disposable("  JOHN@Mailinator.com ")    # True  (trimmed, case-insensitive)
is_disposable("a@sub.guerrillamail.com")   # True  (subdomain)
is_disposable("temp-mail.org")             # True  (bare domain)
is_disposable("john@gmail.com")            # False
is_disposable(None)                        # False

# One-off include / exclude
is_disposable("a@spamdomain.xyz", include=["spamdomain.xyz"])  # True
is_disposable("a@33mail.com", exclude=["33mail.com"])          # False

# Reusable checker (recommended with custom lists)
checker = Checker(include=["spamdomain.xyz", "@another-spam.io"], exclude=["33mail.com"])
checker.is_disposable("a@deep.spamdomain.xyz")  # True
checker.is_disposable("a@33mail.com")           # False
checker.domains                                 # sorted merged list
```

### Django form

```python
from django import forms
from dispo_guard import is_disposable

class SignupForm(forms.Form):
    email = forms.EmailField()

    def clean_email(self):
        email = self.cleaned_data["email"]
        if is_disposable(email):
            raise forms.ValidationError("Disposable email addresses are not allowed.")
        return email
```

### Pydantic / FastAPI

```python
from pydantic import BaseModel, EmailStr, field_validator
from dispo_guard import is_disposable

class Signup(BaseModel):
    email: EmailStr

    @field_validator("email")
    @classmethod
    def not_disposable(cls, v: str) -> str:
        if is_disposable(v):
            raise ValueError("Disposable email addresses are not allowed.")
        return v
```

## API

| Name | Description |
|---|---|
| `is_disposable(email_or_domain, include=None, exclude=None) -> bool` | One-off check (uses a cached default checker when no lists are given) |
| `Checker(include=None, exclude=None)` | Reusable checker: built-in list + include − exclude |
| `Checker.is_disposable(email_or_domain) -> bool` | `True` if disposable |
| `Checker.domains -> list[str]` | Sorted merged list |
| `default_domains() -> tuple[str, ...]` | The built-in list |
| `get_domain(value) -> str` | Normalised domain part |

## Why dispo-guard

- **Allowlist built in.** Unblock a domain without forking the list.
- **Same list and rules** as the Node, PHP, Laravel, Ruby and .NET packages, so your whole stack agrees.
- **Private.** Addresses never leave your server, unlike API-based checkers.
- **Curated list** (currently 63 providers), which keeps false positives low. Add your own with `include`.

Not an email syntax validator. Pair it with `EmailField` / `EmailStr` or similar.

## Tests

```bash
pip install pytest && python -m pytest
```

## License

MIT. Source and issues: <https://github.com/center4solution/dispo-guard>
