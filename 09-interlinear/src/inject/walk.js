/** Paragraph discovery + geometry. INJECTED via chrome.scripting — serialized and
 *  re-parsed in the page, so it must be fully self-contained: no imports, no
 *  module-scope closure. Everything arrives through args.
 *  Lazy by viewport: IntersectionObserver with rootMargin ~200%. Most people read
 *  the first third of most pages. */
export function walk(opts) {
  throw new Error('not implemented — TECH-SPEC §3');
}
