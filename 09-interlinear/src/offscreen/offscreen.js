/** Gloss cache in IndexedDB, keyed sha256(text + mode + level + modelId).
 *  Re-reading a glossed page must cost zero tokens. */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.v !== 1) return;
  Promise.reject(new Error('not implemented — TECH-SPEC §7')).then(
    (r) => sendResponse({ ok: true, result: r }),
    (e) => sendResponse({ ok: false, error: String(e.message) })
  );
  return true;
});
