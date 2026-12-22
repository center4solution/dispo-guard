export interface CheckerOptions {
  /** Extra domains to treat as disposable */
  include?: string[];
  /** Domains to always treat as safe (wins over include and the built-in list) */
  exclude?: string[];
}
export interface Checker {
  readonly domains: readonly string[];
  isDisposable(emailOrDomain: string): boolean;
}
export declare const domains: readonly string[];
export declare function isDisposable(emailOrDomain: string, options?: CheckerOptions): boolean;
export declare function createChecker(options?: CheckerOptions): Checker;
export declare function getDomain(emailOrDomain: string): string;
declare const _default: {
  domains: typeof domains;
  isDisposable: typeof isDisposable;
  createChecker: typeof createChecker;
  getDomain: typeof getDomain;
};
export default _default;
