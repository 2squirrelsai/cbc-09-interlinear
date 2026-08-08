const $ = (s) => document.querySelector(s);
chrome.storage.local.get(['threshold','budget','showGrades']).then((c) => {
  if (c.threshold) $('#threshold').value = c.threshold;
  if (c.budget) $('#budget').value = c.budget;
  if (c.showGrades !== undefined) $('#showGrades').checked = c.showGrades;
});
$('#threshold').addEventListener('change', (e) =>
  chrome.storage.local.set({ threshold: Number(e.target.value) }));
$('#budget').addEventListener('change', (e) =>
  chrome.storage.local.set({ budget: Number(e.target.value) }));
$('#showGrades').addEventListener('change', (e) =>
  chrome.storage.local.set({ showGrades: e.target.checked }));
