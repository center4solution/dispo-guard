<?php

declare(strict_types=1);

namespace DispoGuard;

final class Checker
{
    /** @var array<string, true> */
    private array $domains = [];

    /** @var array<string, true> */
    private array $exclude = [];

    private static ?array $defaults = null;

    /**
     * @param string[] $include Extra domains to treat as disposable
     * @param string[] $exclude Domains to always treat as safe (wins over everything)
     */
    public function __construct(array $include = [], array $exclude = [])
    {
        foreach (array_merge(self::defaultDomains(), self::normalize($include)) as $d) {
            $this->domains[$d] = true;
        }
        foreach (self::normalize($exclude) as $d) {
            $this->exclude[$d] = true;
            unset($this->domains[$d]);
        }
    }

    public function isDisposable(?string $emailOrDomain): bool
    {
        $domain = self::getDomain($emailOrDomain);
        if ($domain === '' || self::matches($this->exclude, $domain)) {
            return false;
        }
        return self::matches($this->domains, $domain);
    }

    /** @return string[] */
    public function domains(): array
    {
        $list = array_keys($this->domains);
        sort($list);
        return $list;
    }

    /** Quick static check with the default list. */
    public static function check(?string $emailOrDomain, array $include = [], array $exclude = []): bool
    {
        return (new self($include, $exclude))->isDisposable($emailOrDomain);
    }

    /** @return string[] */
    public static function defaultDomains(): array
    {
        if (self::$defaults === null) {
            $json = file_get_contents(__DIR__ . '/domains.json');
            self::$defaults = json_decode((string) $json, true, 512, JSON_THROW_ON_ERROR);
        }
        return self::$defaults;
    }

    public static function getDomain(?string $input): string
    {
        if ($input === null) {
            return '';
        }
        $s = strtolower(trim($input));
        $at = strrpos($s, '@');
        $domain = $at === false ? $s : substr($s, $at + 1);
        return rtrim($domain, '.');
    }

    /** @param array<string, true> $set */
    private static function matches(array $set, string $domain): bool
    {
        $parts = explode('.', $domain);
        $n = count($parts);
        for ($i = 0; $i < $n - 1; $i++) {
            if (isset($set[implode('.', array_slice($parts, $i))])) {
                return true;
            }
        }
        return false;
    }

    /** @return string[] */
    private static function normalize(array $list): array
    {
        $out = [];
        foreach ($list as $d) {
            if (!is_string($d)) {
                continue;
            }
            $d = rtrim(ltrim(strtolower(trim($d)), '@'), '.');
            if ($d !== '') {
                $out[] = $d;
            }
        }
        return $out;
    }
}
