// The latest 20 immutable versions in canonical insertion order. No restore or modification action.
export function invoiceTemplateHistory80(rows,tenant){const list=rows.filter(r=>r.tenant===tenant);return {total:list.length,rows:list.slice(-20).reverse().map(r=>({...r}))}}
