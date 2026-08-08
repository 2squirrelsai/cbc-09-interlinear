/**
 * Closed shadow root on documentElement; gloss boxes absolutely positioned against
 * each paragraph's rect. TECH-SPEC §4.
 *
 * WHY NOT insert a sibling <div> after each paragraph:
 *   · breaks the site's :nth-child selectors
 *   · fires the site's own MutationObservers
 *   · changes scroll height mid-read
 *   · cannot be cleanly undone on a React page that re-renders
 * Overlay positioning costs a rAF pass on scroll/resize. That is the cheaper problem.
 *
 * The gloss is typographically SECONDARY. The source must stay dominant.
 * Teardown removes the host node — nothing was changed, so nothing is restored.
 */
export function mount() { throw new Error('not implemented — TECH-SPEC §4'); }
export function teardown() { throw new Error('not implemented — TECH-SPEC §4'); }
