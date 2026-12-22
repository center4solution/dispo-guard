const assert = require('assert');
const { isDisposable, createChecker, domains } = require('./');

assert(isDisposable('user@mailinator.com'));
assert(isDisposable(' USER@Yopmail.com '));
assert(isDisposable('a@sub.guerrillamail.com'));
assert(isDisposable('temp-mail.org'));
assert(!isDisposable('user@gmail.com'));
assert(!isDisposable(''));
assert(!isDisposable(null));

// include / exclude
assert(isDisposable('a@spamdomain.xyz', { include: ['spamdomain.xyz'] }));
assert(!isDisposable('a@33mail.com', { exclude: ['33mail.com'] }));
assert(!isDisposable('a@x.com', { include: ['x.com'], exclude: ['x.com'] }));

const c = createChecker({ include: ['@SpamDomain.xyz'], exclude: ['33mail.com'] });
assert(c.isDisposable('a@spamdomain.xyz'));
assert(c.isDisposable('a@deep.spamdomain.xyz'));
assert(!c.isDisposable('a@33mail.com'));
assert(c.domains.includes('spamdomain.xyz') && !c.domains.includes('33mail.com'));
assert(domains.includes('33mail.com')); // default list untouched

console.log('JS: all tests passed');
