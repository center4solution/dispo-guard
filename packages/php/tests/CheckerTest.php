<?php

declare(strict_types=1);

namespace DispoGuard\Tests;

use DispoGuard\Checker;
use PHPUnit\Framework\TestCase;

final class CheckerTest extends TestCase
{
    public function testDefaults(): void
    {
        $c = new Checker();
        $this->assertTrue($c->isDisposable('user@mailinator.com'));
        $this->assertTrue($c->isDisposable(' USER@Yopmail.com '));
        $this->assertTrue($c->isDisposable('a@sub.guerrillamail.com'));
        $this->assertFalse($c->isDisposable('user@gmail.com'));
        $this->assertFalse($c->isDisposable(''));
        $this->assertFalse($c->isDisposable(null));
    }

    public function testIncludeExclude(): void
    {
        $c = new Checker(include: ['@SpamDomain.xyz'], exclude: ['33mail.com']);
        $this->assertTrue($c->isDisposable('a@spamdomain.xyz'));
        $this->assertFalse($c->isDisposable('a@33mail.com'));
        $this->assertFalse(Checker::check('a@x.com', ['x.com'], ['x.com']));
    }
}
