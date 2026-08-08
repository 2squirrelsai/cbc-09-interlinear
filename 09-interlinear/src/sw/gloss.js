/** Orchestration, batching, budget. TECH-SPEC §3, §7. */
export const MODES = ['plain', 'jargon', 'implication', 'level'];
export const LEVEL_STOPS = 7;          // shown as a spectrum — NO grade numbers on the control
export const DIFFICULTY_THRESHOLD = 45;
export const BATCH_SIZE = 8;
export const DEFAULT_BUDGET_TOKENS = 20000;

export function onInstalled({ reason }) {
  if (reason === 'install')
    chrome.storage.local.set({ mode: 'plain', level: 3, threshold: DIFFICULTY_THRESHOLD,
                               budget: DEFAULT_BUDGET_TOKENS });
}
export async function onAction(tab) {
  await chrome.sidePanel.open({ tabId: tab.id });
}

/** Budget ceiling PAUSES and reports. Never continues silently. */
export async function glossViewport(tabId) {
  throw new Error('not implemented — TECH-SPEC §3');
}

export const handlers = (msg, sender, sendResponse) => {
  if (msg?.v !== 1) return;
  const run = async () => {
    switch (msg.kind) {
      case 'il.gloss':    return glossViewport(msg.payload.tabId);
      case 'il.mode':     throw new Error('not implemented — TECH-SPEC §5');
      case 'il.level':    throw new Error('not implemented — TECH-SPEC §5');
      case 'il.teardown': throw new Error('not implemented — TECH-SPEC §4');
      default: return null;
    }
  };
  run().then(
    (result) => sendResponse({ ok: true, result }),
    (err)    => sendResponse({ ok: false, error: String(err?.message ?? err) })
  );
  return true;
};
