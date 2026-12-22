'use strict';
const DEFAULT_DOMAINS = Object.freeze(require('./domains.json'));

function normalize(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(d => typeof d === 'string')
    .map(d => d.trim().toLowerCase().replace(/^@/, '').replace(/\.$/, ''))
    .filter(Boolean);
}

function getDomain(input) {
  if (typeof input !== 'string') return '';
  const s = input.trim().toLowerCase();
  const at = s.lastIndexOf('@');
  return (at === -1 ? s : s.slice(at + 1)).replace(/\.$/, '');
}

function matches(set, domain) {
  const parts = domain.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    if (set.has(parts.slice(i).join('.'))) return true;
  }
  return false;
}

/**
 * Create a reusable checker.
 * @param {{include?: string[], exclude?: string[]}} [options]
 */
function createChecker(options = {}) {
  const exclude = new Set(normalize(options.exclude));
  const set = new Set([...DEFAULT_DOMAINS, ...normalize(options.include)]);
  for (const d of exclude) set.delete(d);
  const domains = Object.freeze([...set].sort());
  return {
    domains,
    isDisposable(emailOrDomain) {
      const domain = getDomain(emailOrDomain);
      if (!domain || matches(exclude, domain)) return false; // exclude always wins
      return matches(set, domain);
    },
  };
}

const defaultChecker = createChecker();

function isDisposable(emailOrDomain, options) {
  if (options && (options.include || options.exclude)) {
    return createChecker(options).isDisposable(emailOrDomain);
  }
  return defaultChecker.isDisposable(emailOrDomain);
}

module.exports = { domains: DEFAULT_DOMAINS, isDisposable, createChecker, getDomain };
module.exports.default = module.exports;
