/**
 * DETERMINISTIC difficulty scoring. NO MODEL, NO NETWORK. TECH-SPEC §6.
 * Same paragraph, same score, every time — this is the economic engine, and a
 * score that drifts would make cost unpredictable.
 *
 * A typical news article scores under the threshold on almost every paragraph and
 * never reaches the cloud. A 10-K reaches it constantly, which is correct — that
 * is where the value is.
 */
export const WEIGHTS = {
  meanSentenceLength: 25,
  clauseDepth:        20,
  rareWordRatio:      25,
  nominalization:     15,
  passiveRatio:       15
};
/** @returns {number} 0–100 */
export function score(text, freqList) {
  throw new Error('not implemented — TECH-SPEC §6');
}
