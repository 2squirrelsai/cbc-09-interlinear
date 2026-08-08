# Claude Code Handoff — Interlinear

## Context

Build a Chrome extension that renders a second line under each paragraph on a page:
plain language, jargon expanded, the implication, or the same content at a chosen
reading level. **The original text is never modified, hidden, or replaced** — it
stays exactly where it is, one line above the gloss.

The wedge: Immersive Translate has ~3M installs and was Chrome's Best Extension of
2024 using precisely this interaction — an interleaved second line with the source
preserved. It is used for exactly one job, language. Pointing it at comprehension
serves ESL readers, dyslexic readers, ADHD readers, and anyone reading a lease, a
filing, a paper, or a benefits letter.

Summarization is the wrong shape for this problem: it replaces the document, which
is unacceptable when the document is something you have to sign, cite, or act on.

## Tech Stack

- **Platform**: Chrome Extension MV3, `minimum_chrome_version: 138`
- **Language**: JavaScript, ESM. JSDoc types, no TypeScript
- **Shared**: `@cbc/core` (`route/`, `consent/`, `keys/`, `panel/`, `store/`,
  `capture/anchor.js`), `@cbc/trust` (gate, ledger view)
- **Local inference**: Chrome Prompt API and Summarizer — **both stable in
  extensions at Chrome 138**
- **Cloud inference**: Anthropic Messages API, batched, gated
- **Storage**: IndexedDB (offscreen) for the gloss cache
- **Runtime dependencies**: none
- **Backend**: none

## Project Location

```
/Users/anthonyturner/projects/claude-browser-extensions/09-interlinear
```

## Requirements

1. Ship the manifest in `docs/TECH-SPEC.md` §1. Permissions: `activeTab`,
   `scripting`, `storage`, `sidePanel`. No content scripts.
2. Implement the four-tier pipeline in §3: cache → deterministic difficulty →
   local → cloud.
3. Difficulty scoring is deterministic, uses no model, and uses the five weighted
   signals in §6.
4. Render glosses in a **closed shadow root** on `document.documentElement`,
   positioned against paragraph rects. **Never insert siblings into page flow.**
5. Implement four modes: `plain`, `jargon`, `implication`, `level`.
6. `implication` is constrained to consequences stated or directly entailed, and
   renders with a distinct marker.
7. Reading-level slider: seven stops, **no grade numbers on the control**.
8. Lazy render via `IntersectionObserver` with `rootMargin` ~200%.
9. Cache by `sha256(text + mode + level + modelId)` in IndexedDB.
10. Batch cloud calls at ≤8 paragraphs, one cached system block.
11. Show a running token total and enforce a per-page budget ceiling that pauses
    and reports.
12. `Esc` and the shortcut hide all glosses; teardown leaves the DOM unchanged.
13. Re-anchor glosses after SPA re-renders via `@cbc/core` anchors; count and
    report ones that can't re-anchor.
14. Feature-detect the Rewriter API **at call time** and prefer it when present.
15. Handle every row of the §8 failure-mode table.

## Architecture & Design Decisions

Settled. Do not revisit.

- **The source text is never modified, hidden, collapsed, or replaced.** This is
  the product's entire premise. A gloss you can't check against the original is
  just a summary with extra steps.
- **Glosses are an overlay, not siblings.** Inserting into page flow breaks
  `:nth-child`, fires the site's own observers, changes scroll height mid-read, and
  can't be cleanly undone on a re-rendering page.
- **Difficulty scoring never uses a model.** Same paragraph, same score, always.
- **Local first.** Chrome's Prompt API is stable in extensions at 138 and free.
  Most paragraphs are not hard.
- **Rewriter is Developer Trial and cannot be depended on** (verified 2026-08-01).
  Build on the Prompt API; treat Rewriter as an opportunistic upgrade.
- **The slider shows no grade numbers.** Labeling a control with the reader's
  grade level is a small, avoidable insult.
- The gloss is typographically secondary. The source must dominate.

## File Structure

```
09-interlinear/
├── manifest.json
├── icons/{16,32,48,128}.png      # node tools/icons.mjs 09-interlinear "#b98ad4"
└── src/
    ├── sw/
    │   ├── sw.js                 # entry — static top-level listeners ONLY
    │   ├── gloss.js              # orchestration, batching, budget
    │   └── cloud.js              # the only cloud calls
    ├── inject/
    │   ├── walk.js               # paragraph discovery + geometry (injected, self-contained)
    │   ├── difficulty.js         # deterministic scoring, no model
    │   └── overlay.js            # closed shadow root, positioning, teardown
    ├── offscreen/                # gloss cache (IndexedDB)
    ├── panel/                    # mode, slider, token total, budget
    ├── options/
    └── data/
        └── word-freq-5k.json     # public-domain frequency list + source + date
```

## What NOT to Do

- Do NOT modify, hide, collapse, or replace the source text under any
  circumstance.
- Do NOT insert gloss elements into the page's DOM flow. Overlay only.
- Do NOT use a model for difficulty scoring.
- Do NOT depend on the Rewriter or Writer APIs — both are Developer Trial.
- Do NOT feature-detect built-in AI at module load. Call time only.
- Do NOT gloss the whole document eagerly. Viewport-driven, always.
- Do NOT put grade numbers on the reading-level control.
- Do NOT let `implication` mode assert anything the paragraph doesn't state or
  directly entail.
- Do NOT continue glossing past the budget ceiling silently.
- Do NOT OCR a scanned PDF silently — say there's no text layer.
- Do NOT ship a dictionary with definitions. The frequency list is words only.
- Do NOT add content scripts, host permissions, or `tabs`.
- Do NOT use `setTimeout`/`setInterval` in the service worker or hold gloss state
  in globals.
- Do NOT make the `onMessage` listener `async`.
- Do NOT add runtime npm dependencies.

## Phasing

### Phase 1 — Overlay and local glossing
- Manifest, icons, injected paragraph walk, closed shadow-root overlay
- Difficulty scoring, local tier via Prompt API, `plain` mode
- **Verify**: teardown leaves the DOM byte-identical; an easy paragraph never hits
  the cloud; scoring is deterministic

### Phase 2 — Modes, slider, cache
- All four modes, reading-level slider, IndexedDB cache, anchors
- **Verify**: re-reading costs zero tokens; the slider re-renders only affected
  paragraphs; `implication` is visually distinct

### Phase 3 — Cloud tier and budget
- Batched cloud calls with prompt caching, gate, running total, budget ceiling
- **Verify**: budget pause reports rather than continuing; with no key, dense
  paragraphs say why they weren't glossed

### Phase 4 — Resilience
- SPA re-anchoring, PDF text layer, infinite scroll, long-paragraph splitting
- **Verify**: every row of the §8 table

## Deliverable Checklist

- [ ] Loads unpacked with no permission dialog
- [ ] `pnpm verify 09` passes
- [ ] Source never modified; teardown byte-identical
- [ ] Glosses in a closed shadow root, never page siblings
- [ ] Difficulty scoring deterministic across runs
- [ ] Easy paragraphs never reach the cloud
- [ ] Re-reading a glossed page costs zero tokens
- [ ] Slider has no grade numbers and re-renders only affected paragraphs
- [ ] `implication` visually distinct and constrained to what's entailed
- [ ] Source visually dominant over the gloss
- [ ] `Esc` hides all glosses instantly
- [ ] SPA re-anchoring works; failures counted and shown
- [ ] Budget ceiling pauses and reports
- [ ] Local-only mode works with no key
- [ ] Rewriter feature-detected at call time
- [ ] Frequency list records source and retrieval date
- [ ] Zero runtime dependencies
