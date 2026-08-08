# Technical Spec — Interlinear

Depends on `@cbc/core` for `route/`, `consent/`, `keys/`, `panel/`, `store/`;
`@cbc/trust` for the gate and ledger view. Uses its own DOM walk, not
`capture/extract.js` — this app needs paragraph geometry, not article text.

---

## 1. Manifest

```json
{
  "manifest_version": 3,
  "name": "Interlinear — a plain-English line under every paragraph",
  "version": "0.1.0",
  "description": "Adds a second line under each paragraph: plain language, jargon expanded, or at the reading level you choose. The original stays exactly where it is.",
  "minimum_chrome_version": "138",
  "permissions": ["activeTab", "scripting", "storage", "sidePanel", "offscreen"],
  "optional_host_permissions": ["https://api.anthropic.com/*"],
  "background": { "service_worker": "src/sw/sw.js", "type": "module" },
  "side_panel": { "default_path": "src/panel/panel.html" },
  "options_page": "src/options/options.html",
  "action": { "default_title": "Gloss this page" },
  "commands": {
    "_execute_action": { "suggested_key": { "default": "Ctrl+Shift+G", "mac": "Command+Shift+G" },
                         "description": "Toggle glosses" }
  },
  "icons": { "16": "icons/16.png", "32": "icons/32.png", "48": "icons/48.png", "128": "icons/128.png" }
}
```

**Install-time warnings: zero.** No content scripts — everything is injected on
invocation via `activeTab` + `chrome.scripting`.

---

## 2. Local model status — the constraint that shapes the build

Verified 2026-08-01 against Chrome's built-in AI docs:

| API | Extensions | Usable? |
|---|---|---|
| Prompt API | **Stable, Chrome 138** | ✅ the workhorse |
| Summarizer | **Stable, Chrome 138** | ✅ cheap tier |
| Translator / Language Detector | **Stable, Chrome 138** | ✅ language detection only |
| **Rewriter** | **Developer Trial** | ❌ **not shippable** |
| Writer | Developer Trial | ❌ |
| Proofreader | Origin Trial | ❌ |

**Rewriter is the obviously right API for this product and cannot be used.** Build
on the Prompt API with a rewriting instruction. Probe for Rewriter at call time and
prefer it when present — the routing decision lives in `@cbc/core`, so graduation
is a one-file change.

---

## 3. The four-tier gloss pipeline

```
 paragraphs in/near viewport (IntersectionObserver, rootMargin 200%)
              │
              ▼
 ┌──────────────────────────────────────────────────┐
 │ TIER 0 — CACHE      hash(text + mode + level)    │
 │   hit → render, zero cost                        │
 └──────────────────┬───────────────────────────────┘
                    ▼ miss
 ┌──────────────────────────────────────────────────┐
 │ TIER 1 — DIFFICULTY   deterministic, no model    │
 │   mean sentence length · clause depth ·          │
 │   rare-word ratio · nominalization density ·     │
 │   passive ratio  →  score 0–100                  │
 └──────────────────┬───────────────────────────────┘
        score < 45  │            score ≥ 45
              ▼     │                  ▼
 ┌──────────────────────────┐  ┌──────────────────────────┐
 │ TIER 2 — LOCAL           │  │ TIER 3 — CLOUD           │
 │  Prompt API (Gemini Nano)│  │  Claude, batched by      │
 │  free · on-device        │  │  paragraph, gated        │
 └──────────────────────────┘  └──────────────────────────┘
```

Tier 1 is the economic engine. A typical news article scores under 45 on almost
every paragraph and never reaches the cloud at all. A 10-K reaches it constantly,
which is correct — that's where the value is.

**Difficulty scoring is deterministic and never uses a model.** Same paragraph,
same score, every time.

---

## 4. Rendering — never touch the source

Glosses live in a **closed shadow root** attached to `document.documentElement`,
with absolutely-positioned gloss boxes aligned to each paragraph's rect.

**Why not insert a sibling `<div>` after each paragraph?** Because that mutates the
page: it breaks `:nth-child` selectors, fires the site's own `MutationObserver`s,
changes scroll height mid-read, and cannot be cleanly undone on a React page that
re-renders. Overlay positioning costs a repositioning pass on scroll and resize;
that is the cheaper problem.

- Position on `scroll` / `resize` via `requestAnimationFrame`, listeners `passive`
- Re-anchor on the host page's own mutations via a debounced `MutationObserver`
- Gloss typography is deliberately secondary: smaller, lighter, indented. The
  source must stay visually dominant
- `Esc` or the shortcut hides everything and restores the untouched page
- Teardown removes the host node. Nothing was changed, so nothing is restored

Each gloss carries a `@cbc/core` text-quote anchor to its paragraph, so a gloss can
survive a re-render and re-attach to the right node.

---

## 5. Modes

| Mode | The second line is | Local? |
|---|---|---|
| `plain` | The same claim in plain language | usually |
| `jargon` | Only the terms of art, expanded inline | usually |
| `implication` | What this means for the reader | cloud-leaning |
| `level` | The same content at the chosen reading level | depends on distance |

**`implication` is the one to be careful with.** It is the most useful mode and the
only one that can assert something the source doesn't say. It is constrained to
consequences *stated or directly entailed* by the paragraph, and it renders with a
distinct marker so the reader can see they're looking at interpretation rather than
restatement.

### The reading-level slider

Seven stops, presented as a spectrum with no grade numbers on the control. Labeling
a control with the reader's grade level is a small, avoidable insult. Options page
can show numbers for people who want them.

Changing the slider re-renders only paragraphs whose cached entry doesn't match the
new level.

---

## 6. Difficulty scoring — `inject/difficulty.js`

```js
score(text) → 0–100          // deterministic, no model, no network
```

| Signal | Weight |
|---|---|
| Mean sentence length (words) | 25 |
| Subordinate clause depth (comma/conjunction proxy) | 20 |
| Rare-word ratio vs a bundled 5k frequency list | 25 |
| Nominalization density (`-tion`, `-ment`, `-ance`, `-ity`) | 15 |
| Passive-construction ratio | 15 |

The frequency list is public-domain word-frequency data, shipped, with source and
retrieval date recorded per TRUST-SPEC I2. It is a word list, not a licensed
dictionary — no descriptors, no definitions.

Threshold 45 by default, exposed in options. The panel shows the score per
paragraph in a debug mode so the threshold can be tuned against real documents
rather than guessed.

---

## 7. Cost control

- **Batch** cloud calls: up to 8 paragraphs per request, one system block, cached
  via `cache_control: ephemeral`
- **Cache** by `sha256(text + mode + level + modelId)` in IndexedDB via the
  offscreen document. Re-reading is free
- **Running total** in the panel: paragraphs glossed, local vs cloud split, tokens
  spent this session
- **Budget ceiling** in options, default 20,000 tokens per page. On reaching it,
  glossing pauses and says so rather than continuing silently

---

## 8. Failure modes

| Condition | Behavior |
|---|---|
| Restricted page | "Chrome blocks extensions here." Action disabled |
| PDF with no text layer | "This PDF is scanned images — there's no text to gloss." Never OCR silently |
| Local model unavailable | Everything routes to cloud; the panel says local is off and the cost implication is stated up front |
| No API key | Local-only. Dense paragraphs render "too complex for on-device glossing" rather than a bad gloss |
| Page re-renders (SPA) | Anchors re-resolve; glosses that can't re-anchor are dropped, and the count is shown |
| Infinite scroll | Glosses only what's been reached. Budget applies to the session, not the document |
| Paragraph over 4,000 chars | Split at sentence boundaries, glossed in parts, joined |
| Budget ceiling reached | Pause, report, offer to raise it. Never continue silently |

---

## 9. Definition of done

- [ ] Loads unpacked with **no permission dialog**
- [ ] Source text is never modified; teardown leaves the DOM byte-identical
- [ ] Glosses render in a closed shadow root, never as page siblings
- [ ] Difficulty scoring is deterministic across runs
- [ ] An easy paragraph never triggers a cloud call
- [ ] Re-reading a glossed page costs zero tokens
- [ ] Reading-level slider re-renders only affected paragraphs
- [ ] `implication` mode is visually distinct from restatement modes
- [ ] Source stays visually dominant over the gloss
- [ ] `Esc` hides all glosses instantly
- [ ] Glosses re-anchor after an SPA re-render; unanchorable ones are counted
- [ ] Budget ceiling pauses and reports rather than continuing
- [ ] With no key, local glossing works and dense paragraphs say why they didn't
- [ ] Rewriter API is feature-detected at call time, never at load
- [ ] Word-frequency list records source and retrieval date
- [ ] `pnpm verify 09` passes
