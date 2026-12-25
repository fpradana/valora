import {isWorkspaceSessionFailure} from './v20-workspace-recovery.mjs';
import {validCashChain} from './cash-chain-read9965.mjs';
import {validInventoryChain} from './stock-chain-read9964.mjs';
import {validMovementRow} from './stock-movement9962.mjs';
import {readScopedData,isReadDirectory} from './scoped-read9923.mjs';
import {workspaceExtraReads} from './workspace-reads9921.mjs';
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const uint=x=>typeof x==='string'&&/^\d+$/.test(x);
const signed=x=>typeof x==='string'&&/^-?\d+$/.test(x);
const stamp=x=>text(x)&&Number.isFinite(Date.parse(x));
const loc=x=>obj(x)&&[x.branch,x.location].every(text);
const id=x=>loc(x)&&text(x.id);
const rows=(d,check,key=x=>x.id)=>Array.isArray(d)&&d.every(check)&&new Set(d.map(key)).size===d.length;
const stock=x=>id(x)&&[x.rate_id,x.currency,x.grade].every(text)&&[x.face,x.physical,x.reserved,x.available,x.minimum].every(uint)&&BigInt(x.physical)-BigInt(x.reserved)===BigInt(x.available);
const cash=x=>loc(x)&&uint(x.amount);
const shift=x=>id(x)&&text(x.operator)&&stamp(x.opened_at)&&uint(x.opening_idr)&&(['OPEN','CLOSED'].includes(x.status))&&(x.status==='OPEN'||(stamp(x.closed_at)&&uint(x.closing_idr)));
const recon=x=>id(x)&&stamp(x.at)&&[x.expected_idr,x.actual_idr].every(uint)&&signed(x.variance_idr)&&BigInt(x.actual_idr)-BigInt(x.expected_idr)===BigInt(x.variance_idr);
const movement=x=>id(x)&&stamp(x.at)&&text(x.actor)&&['DEPOSIT','WITHDRAW'].includes(x.direction)&&[x.amount_idr,x.before_idr,x.after_idr].every(uint)&&BigInt(x.before_idr)+(x.direction==='DEPOSIT'?1n:-1n)*BigInt(x.amount_idr)===BigInt(x.after_idr);
const transfer=x=>id(x)&&[x.to_location,x.maker].every(text)&&uint(x.pieces)&&['IN_TRANSIT','RECEIVED'].includes(x.status);
const history=x=>id(x)&&stamp(x.at)&&[x.label,x.kind,x.actor,x.reference].every(text)&&[x.before,x.after].every(v=>v==null||uint(v))&&(x.delta==null||signed(x.delta))&&(x.face==null||uint(x.face))&&validMovementRow(x);
const pending=x=>id(x)&&text(x.invoice_no)&&text(x.review)&&uint(x.remaining_cash_idr);
export const financeReadValidators={'cash/reconciliation/chain':validCashChain,'stock/reconciliation/chain':validInventoryChain,stock:d=>rows(d,stock),'cash/accounts':d=>rows(d,cash,x=>JSON.stringify([x.tenant,x.branch,x.location])),shifts:d=>rows(d,shift),'cash/reconciliations':d=>rows(d,recon),'stock/transfers':d=>rows(d,transfer),'stock/history/detail':d=>rows(d,history),'cash/pending':d=>rows(d,pending)};
export function validFinanceHistory(path,d){const check=({'shifts':shift,'cash/movements':movement,'cash/reconciliations':recon})[path];return !!check&&isReadDirectory(d)&&Number.isSafeInteger(d.limit)&&d.limit>=1&&d.limit<=100&&d.pages===Math.ceil(d.total/d.limit)&&d.items.length===Math.min(d.limit,Math.max(0,d.total-(d.page-1)*d.limit))&&rows(d.items,check)}
export async function readFinanceWorkspace(api,page,tab,signal){const base=page==='stock'?'stock':page==='cash'?'cash/accounts':null;if(!base)throw Error('Unknown finance page');const entries=[['rows',base],...Object.entries(workspaceExtraReads(page,tab))];const all=Object.fromEntries(await Promise.all(entries.map(async ([key,path])=>[key,await readScopedData(api,path,signal,financeReadValidators[path])])));signal.throwIfAborted();const {rows,...extras}=all;return {rows,extras}}
// Acknowledged operations are not retried when a subsequent GET fails.
export async function refreshAcknowledgedFinance(reload){try{await reload();return true}catch(e){if(isWorkspaceSessionFailure(e))throw e;return false}}
