<?php

declare(strict_types=1);

namespace DispoGuard\Laravel\Rules;

use Closure;
use DispoGuard\Checker;
use Illuminate\Contracts\Validation\ValidationRule;

class NotDisposableEmail implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!is_string($value) || app(Checker::class)->isDisposable($value)) {
            $fail(config('dispo-guard.message', 'Disposable email addresses are not allowed.'));
        }
    }
}
