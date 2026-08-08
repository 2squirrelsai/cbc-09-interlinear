# PRD — Interlinear

**Project 09 · Write-back · Medium build**

> A second line under every paragraph — but it's not translation, it's the version
> you can actually understand.

---

## 1. Problem

Some text is hard because the idea is hard. Most text is hard because it was
written for someone else: a lease written for a court, a filing written for the
SEC, a paper written for reviewers, a benefits letter written to be technically
accurate and practically unreadable.

The existing answer is summarization, and summarization is the wrong shape. It
replaces the document with something shorter, which is exactly what you cannot
accept when the document is a contract you have to sign, a diagnosis you have to
act on, or a paper you have to cite. You need the original **and** a way in.

## 2. The wedge

Immersive Translate has roughly 3 million installs and was Chrome's Best Extension
of 2024. It renders a second line of text under each source paragraph, in place,
with the original preserved above for verification.

**That interaction is solved, validated at scale, and used for exactly one job:
language.**

Point the same surface at comprehension and it serves ESL readers, dyslexic
readers, ADHD readers, and every lawyer, patient, analyst and student who has to
read something written to be hard. The research called this the best
proven-UI-to-unproven-use ratio in the entire survey.

The second line becomes, at the reader's choosing: plain English, jargon expanded,
the implication spelled out, or the same content at a different reading level.

## 3. What makes it different from summarizing

| | Summarizer | Interlinear |
|---|---|---|
| Output | Replaces the text | Sits under the text |
| Source | Gone | Always visible, one line up |
| Granularity | Document | Paragraph |
| Verification | Impossible | Immediate |
| Failure mode | You don't know what was dropped | You can see what it's rendering |

The last row is the whole argument. A summary you can't check is a claim. An
interlinear gloss you can't check is *right there* — the original is the line above
it.

## 4. The reading-level slider

One control, grade 6 through graduate, applied in place with layout preserved.

This is the feature that turns a comprehension aid into an accessibility tool. The
same lease renders as legalese, as plain English, or as something a fourteen-year-
old can follow — and the reader chooses, per document, without leaving the page.

Nothing in the market does this. Reading-level tools operate on pasted text in a
separate app, which is a different product for a different moment.

## 5. Scope

### In
- Interleave a generated second line under each paragraph, in place
- Four modes: plain language, jargon expansion, implication, reading level
- A reading-level slider from ~grade 6 to graduate
- Source text always visible and never modified
- Per-paragraph invocation as well as whole-page
- Lazy rendering — only paragraphs in or near the viewport
- Works on PDFs rendered in the browser's viewer where a text layer exists

### Out
- Translation. Immersive Translate does it better and it's free.
- Replacing, hiding, or collapsing the source text. Ever.
- Editing the page. This adds a layer; it never mutates content.
- Summarization of the whole document — that's project 13's territory and Chrome
  ships it free.
- Any claim about correctness. The gloss is an aid to reading, not a substitute for
  reading, and the copy says so.

## 6. The cost problem, and the honest answer

Glossing a whole page is the most token-expensive operation in this portfolio after
Tab Harvest. Four things make it viable:

1. **Lazy by viewport.** Only paragraphs the reader is at or approaching get
   glossed. Most people read the first third of most pages.
2. **Local first, always.** Chrome's **Summarizer and Prompt APIs are stable in
   extensions at Chrome 138** and cost nothing. Most paragraphs are not hard, and
   the local model handles them.
3. **Escalate on difficulty, not on request.** A deterministic readability pass
   (sentence length, clause depth, rare-word ratio, nominalization density) scores
   each paragraph. Only genuinely dense ones go to Claude.
4. **Cache by paragraph hash.** Re-reading a page costs nothing.

**Note on the Rewriter API.** It is the obviously right tool and it is still in
**Developer Trial** as of August 2026 — not shippable. Build on the stable Prompt
API and treat Rewriter as an opportunistic upgrade when it graduates. Feature-
detect at call time; never at load.

## 7. Requirements

1. Render a second line under each paragraph without modifying the source node
2. Four modes, switchable without a re-render of unchanged paragraphs
3. Reading-level slider applying in place, layout preserved
4. Deterministic difficulty scoring decides local vs cloud, per paragraph
5. Lazy rendering driven by an `IntersectionObserver`
6. Per-paragraph cache keyed by content hash
7. Source text visually dominant; the gloss is clearly secondary
8. One keystroke hides every gloss and restores the untouched page
9. Full teardown leaves the DOM byte-identical
10. Works where a PDF text layer exists; says so plainly where it doesn't

## 8. Success criteria

- **C1** Install shows no permission dialog
- **C2** A dense SEC filing paragraph glosses correctly with the original above it
- **C3** The reading-level slider visibly changes output without breaking layout
- **C4** An easy paragraph never triggers a cloud call
- **C5** Re-reading a glossed page costs zero tokens
- **C6** With no API key, local glossing still works on most paragraphs
- **C7** Teardown restores the page exactly
- **C8** Glossing 40 visible paragraphs stays under a documented latency budget

## 9. Risks

| Risk | Mitigation |
|---|---|
| Cost runs away on long documents | Lazy by viewport, local-first, difficulty-gated escalation, per-paragraph cache. Running token count visible in the panel |
| A wrong gloss misleads on a legal or medical document | Source is always one line up and visually dominant. Copy states the gloss is an aid, not a substitute. No mode ever asserts a conclusion the source doesn't state |
| Layout breaks on complex pages | Glosses render in a shadow-root layer positioned against the paragraph, never injected into the page's own flow |
| Reads as "dumbing down" | The slider is user-controlled and unlabeled by grade in the UI — it's a spectrum, not a verdict about the reader |
| Rewriter API graduates and obsoletes the approach | That's an upgrade path, not a threat. The abstraction sits behind `@cbc/core`'s router |
| Competes with Chrome's free Summarizer | Different shape entirely — Summarizer replaces, this interleaves. Say so in the listing |
