<?php

declare(strict_types=1);

namespace DispoGuard\Laravel\Facades;

use Illuminate\Support\Facades\Facade;

/**
 * @method static bool isDisposable(?string $emailOrDomain)
 * @method static array domains()
 */
class DispoGuard extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return 'dispo-guard';
    }
}
