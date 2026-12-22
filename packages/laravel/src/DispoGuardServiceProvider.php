<?php

declare(strict_types=1);

namespace DispoGuard\Laravel;

use DispoGuard\Checker;
use DispoGuard\Laravel\Rules\NotDisposableEmail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;

class DispoGuardServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__ . '/../config/dispo-guard.php', 'dispo-guard');

        $this->app->singleton(Checker::class, fn ($app) => new Checker(
            (array) $app['config']->get('dispo-guard.include', []),
            (array) $app['config']->get('dispo-guard.exclude', []),
        ));
        $this->app->alias(Checker::class, 'dispo-guard');
    }

    public function boot(): void
    {
        $this->publishes([
            __DIR__ . '/../config/dispo-guard.php' => config_path('dispo-guard.php'),
        ], 'dispo-guard-config');

        // Usage: 'email' => 'required|email|not_disposable'
        Validator::extend('not_disposable', function ($attribute, $value) {
            return is_string($value) && !$this->app->make(Checker::class)->isDisposable($value);
        }, config('dispo-guard.message'));
    }
}
