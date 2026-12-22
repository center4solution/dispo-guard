using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text.Json;

namespace DispoGuard
{
    /// <summary>Detects disposable email addresses. Exclude always wins.</summary>
    public sealed class EmailChecker
    {
        private static readonly Lazy<IReadOnlyList<string>> Defaults = new Lazy<IReadOnlyList<string>>(LoadDefaults);
        private static readonly EmailChecker DefaultChecker = new EmailChecker();

        private readonly HashSet<string> _domains;
        private readonly HashSet<string> _exclude;

        public EmailChecker(IEnumerable<string>? include = null, IEnumerable<string>? exclude = null)
        {
            _exclude = new HashSet<string>(Normalize(exclude), StringComparer.Ordinal);
            _domains = new HashSet<string>(Defaults.Value.Concat(Normalize(include)), StringComparer.Ordinal);
            _domains.ExceptWith(_exclude);
        }

        public static IReadOnlyList<string> DefaultDomains => Defaults.Value;

        public IReadOnlyList<string> Domains => _domains.OrderBy(d => d, StringComparer.Ordinal).ToList();

        public bool IsDisposable(string? emailOrDomain)
        {
            var domain = GetDomain(emailOrDomain);
            if (domain.Length == 0 || Matches(_exclude, domain)) return false;
            return Matches(_domains, domain);
        }

        /// <summary>Quick check with the default list.</summary>
        public static bool Check(string? emailOrDomain) => DefaultChecker.IsDisposable(emailOrDomain);

        public static string GetDomain(string? input)
        {
            if (string.IsNullOrWhiteSpace(input)) return string.Empty;
            var s = input!.Trim().ToLowerInvariant();
            var at = s.LastIndexOf('@');
            return (at < 0 ? s : s.Substring(at + 1)).TrimEnd('.');
        }

        private static bool Matches(HashSet<string> set, string domain)
        {
            var parts = domain.Split('.');
            for (var i = 0; i < parts.Length - 1; i++)
                if (set.Contains(string.Join(".", parts, i, parts.Length - i))) return true;
            return false;
        }

        private static IEnumerable<string> Normalize(IEnumerable<string>? list) =>
            (list ?? Enumerable.Empty<string>())
                .Where(d => d != null)
                .Select(d => d.Trim().ToLowerInvariant().TrimStart('@').TrimEnd('.'))
                .Where(d => d.Length > 0);

        private static IReadOnlyList<string> LoadDefaults()
        {
            var asm = typeof(EmailChecker).GetTypeInfo().Assembly;
            using var stream = asm.GetManifestResourceStream("DispoGuard.domains.json")
                ?? throw new InvalidOperationException("domains.json resource not found");
            using var reader = new StreamReader(stream);
            return JsonSerializer.Deserialize<List<string>>(reader.ReadToEnd()) ?? new List<string>();
        }
    }
}
