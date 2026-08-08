# 09 · Interlinear

> A second line under every paragraph — but it's not translation, it's the version
> you can actually understand.

**Status:** skeleton. **Build order:** after `@cbc/core` and `@cbc/trust`.

## The wedge

Immersive Translate has ~3M installs and was Chrome's Best Extension of 2024 using
exactly this interaction: an interleaved second line with the source preserved
above. It's used for one job — language. Pointed at comprehension it serves ESL
readers, dyslexic readers, ADHD readers, and anyone reading a lease, a filing, a
paper, or a benefits letter.

**Summarization is the wrong shape.** It replaces the document, which is
unacceptable when the document is something you have to sign, cite, or act on. A
summary you can't check is a claim. A gloss you can't check is right there — the
original is the line above it.

## The constraint that shaped the build

**Chrome's Rewriter API is the obviously right tool and is still Developer Trial**
(verified 2026-08-01). Not shippable. So this builds on the **Prompt API**, which
is stable in extensions at Chrome 138, and feature-detects Rewriter at call time as
an upgrade path.

## What keeps it affordable

A deterministic difficulty score — sentence length, clause depth, rare-word ratio,
nominalization, passive voice — decides per paragraph whether the local model
handles it or Claude does. A news article almost never reaches the cloud. A 10-K
reaches it constantly, which is exactly where the value is.

Plus: lazy by viewport, cached by paragraph hash, and a budget ceiling that pauses
and says so rather than continuing silently.

## Non-negotiable

The source text is **never** modified, hidden, collapsed, or replaced. Glosses live
in a closed shadow root positioned against paragraph rects — not inserted into page
flow, because that breaks `:nth-child`, fires the site's own observers, changes
scroll height mid-read, and can't be undone on a re-rendering page.

## Docs

| | |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Problem, wedge, the slider, cost model, risks |
| [`docs/TECH-SPEC.md`](docs/TECH-SPEC.md) | Local-model status, four-tier pipeline, overlay rationale, difficulty scoring |
| [`docs/CC-HANDOFF.md`](docs/CC-HANDOFF.md) | Paste-ready Claude Code build brief |
