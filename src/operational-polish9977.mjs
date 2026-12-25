// Presentation-only summaries; never used to authorize mutations.
export function rateOverview(rows){if(!Array.isArray(rows))return null;return {active:rows.filter(r=>r.active).length,inactive:rows.filter(r=>!r.active).length,currencies:new Set(rows.map(r=>r.currency)).size,branches:new Set(rows.map(r=>r.branch)).size}}
export function scopedMetric(available,compute){return available?compute():'—'}
export function chainOverview(positions){const result={CHAIN_MATCH:0,NO_HISTORY:0,PARTIAL:0,MISMATCH:0,unknown:0};for(const p of positions||[]){const k=p?.status;if(['CHAIN_MATCH','NO_HISTORY','PARTIAL','MISMATCH'].includes(k))result[k]++;else result.unknown++}return result}
