import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
from dispo_guard import Checker, is_disposable, default_domains


def test_defaults():
    assert is_disposable("user@mailinator.com")
    assert is_disposable(" USER@Yopmail.com ")
    assert is_disposable("a@sub.guerrillamail.com")
    assert not is_disposable("user@gmail.com")
    assert not is_disposable("")
    assert not is_disposable(None)


def test_include_exclude():
    c = Checker(include=["@SpamDomain.xyz"], exclude=["33mail.com"])
    assert c.is_disposable("a@spamdomain.xyz")
    assert not c.is_disposable("a@33mail.com")
    assert not is_disposable("a@x.com", include=["x.com"], exclude=["x.com"])
    assert "33mail.com" in default_domains()


if __name__ == "__main__":
    test_defaults(); test_include_exclude(); print("Python: all tests passed")
