/** Mode, slider, running token total, budget ceiling. */
const $ = (s) => document.querySelector(s);
const send = (kind, payload) =>
  chrome.runtime.sendMessage({ v: 1, kind, reqId: crypto.randomUUID(), payload });

$('#toggle').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const r = await send('il.gloss', { tabId: tab.id });
  if (!r?.ok) $('#usage').textContent = `Not implemented yet — ${r?.error ?? ''}`;
});
// Changing the level re-renders only paragraphs whose cache entry doesn't match.
$('#level').addEventListener('change', (e) => send('il.level', { level: Number(e.target.value) }));
for (const el of document.querySelectorAll('input[name=mode]'))
  el.addEventListener('change', (e) => send('il.mode', { mode: e.target.value }));
