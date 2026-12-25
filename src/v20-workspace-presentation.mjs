import {journalColumns as expandedJournalColumns} from './v20-journal-register.mjs';
// Read-only presentation helpers; callers own draft validation and scoped server data.
export function allocationPresentation(direction,total,allocated){
 const expected=BigInt(total),actual=BigInt(allocated),delta=expected-actual;
 return [{label:direction==='BNS'?'Tagihan':'Pembayaran',value:expected},{label:'Total alokasi',value:actual},{label:delta<0n?'Kelebihan alokasi':'Sisa alokasi',value:delta<0n?-delta:delta}];
}
const expectedColumns=['CIF','Nama','Jenis','Cabang','Identitas','KYC','Status CIF','Aksi'];
export function supportsCustomerCards(columns,rows){return columns.length===expectedColumns.length&&expectedColumns.every((c,i)=>c===columns[i])&&rows.every(r=>Array.isArray(r)&&r.length===expectedColumns.length)}

// Presentation-only: no new counts or permission grants. Missing values are explicit.
export function managerPriorityV20(data={},analytics={},actions=[]){
 const allowed=new Set(actions.map(([page])=>page)),r=analytics.roleData||{};
 return [['Review transaksi',analytics.pending_review,'review'],['Shift terbuka',r.open_shifts,'cash'],['Stok rendah',r.low_stock,'stock']].map(([label,value,page])=>({label,value:value??'—',page:allowed.has(page)?page:null}));
}
const journalColumns=['Resi / draft','Nasabah','Jenis','Total IDR','Workflow','Pembayaran','Waktu WIB','Ringkas'];
export function supportsJournalCards(columns,rows){return [journalColumns,[...expandedJournalColumns,'Waktu WIB','Ringkas']].some(schema=>columns.length===schema.length&&schema.every((c,i)=>c===columns[i])&&rows.every(r=>Array.isArray(r)&&r.length===schema.length))}
