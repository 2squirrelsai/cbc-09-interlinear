/** The only cloud calls. Batched ≤8 paragraphs, one system block with
 *  cache_control:'ephemeral' — it repeats on every batch. TECH-SPEC §7.
 *  Only paragraphs scoring >= threshold ever arrive here. */
export const PROFILE = { sensitivity: 'low', size: 6000, quality: 'draft', budget: 'metered' };
export async function glossBatch(paragraphs, mode, level) {
  throw new Error('not implemented — TECH-SPEC §7');
}
