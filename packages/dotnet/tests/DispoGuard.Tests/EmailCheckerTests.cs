using DispoGuard;
using Xunit;

public class EmailCheckerTests
{
    [Fact]
    public void DetectsDefaults()
    {
        Assert.True(EmailChecker.Check("user@mailinator.com"));
        Assert.True(EmailChecker.Check(" USER@Yopmail.com "));
        Assert.True(EmailChecker.Check("a@sub.guerrillamail.com"));
        Assert.False(EmailChecker.Check("user@gmail.com"));
        Assert.False(EmailChecker.Check(null));
    }

    [Fact]
    public void IncludeAndExclude()
    {
        var c = new EmailChecker(include: new[] { "@SpamDomain.xyz" }, exclude: new[] { "33mail.com" });
        Assert.True(c.IsDisposable("a@spamdomain.xyz"));
        Assert.False(c.IsDisposable("a@33mail.com"));
        Assert.False(new EmailChecker(new[] { "x.com" }, new[] { "x.com" }).IsDisposable("a@x.com"));
    }
}
