#if NET8_0_OR_GREATER
using System.ComponentModel.DataAnnotations;

namespace DispoGuard
{
    /// <summary>ASP.NET Core model validation: [NotDisposableEmail] public string Email { get; set; }</summary>
    public sealed class NotDisposableEmailAttribute : ValidationAttribute
    {
        public NotDisposableEmailAttribute() : base("Disposable email addresses are not allowed.") { }

        public override bool IsValid(object? value) =>
            value is not string s || string.IsNullOrWhiteSpace(s) || !EmailChecker.Check(s);
    }
}
#endif
