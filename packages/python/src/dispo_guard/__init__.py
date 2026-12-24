"""Detect disposable / temporary email addresses."""
from __future__ import annotations

import json
from functools import lru_cache
from importlib import resources
from typing import Iterable, Optional

__all__ = ["Checker", "is_disposable", "default_domains", "get_domain"]
__version__ = "1.1.1"


@lru_cache(maxsize=1)
def default_domains() -> tuple[str, ...]:
    text = resources.files(__package__).joinpath("domains.json").read_text(encoding="utf-8")
    return tuple(json.loads(text))


def get_domain(value: Optional[str]) -> str:
    if not isinstance(value, str):
        return ""
    s = value.strip().lower()
    return s.rsplit("@", 1)[-1].rstrip(".")


def _normalize(items: Optional[Iterable[str]]) -> list[str]:
    out = []
    for d in items or []:
        if isinstance(d, str):
            d = d.strip().lower().lstrip("@").rstrip(".")
            if d:
                out.append(d)
    return out


def _matches(domains: set[str], domain: str) -> bool:
    parts = domain.split(".")
    return any(".".join(parts[i:]) in domains for i in range(len(parts) - 1))


class Checker:
    """Reusable checker with optional include / exclude lists. Exclude always wins."""

    def __init__(self, include: Optional[Iterable[str]] = None, exclude: Optional[Iterable[str]] = None):
        self._exclude = set(_normalize(exclude))
        self._domains = (set(default_domains()) | set(_normalize(include))) - self._exclude

    @property
    def domains(self) -> list[str]:
        return sorted(self._domains)

    def is_disposable(self, email_or_domain: Optional[str]) -> bool:
        domain = get_domain(email_or_domain)
        if not domain or _matches(self._exclude, domain):
            return False
        return _matches(self._domains, domain)


_default = None


def is_disposable(email_or_domain: Optional[str], include=None, exclude=None) -> bool:
    global _default
    if include or exclude:
        return Checker(include, exclude).is_disposable(email_or_domain)
    if _default is None:
        _default = Checker()
    return _default.is_disposable(email_or_domain)
