import {validCashHistorySort,sortCashHistory} from './cash-history72.mjs';
import {inScope,requireThat} from './domain.mjs';import {validDate} from './calendar.mjs';import {paginate} from './pagination.mjs';
export function reconciliationDirectory(s,u,q={}){
 requireThat(['Teller','Manager','Admin'].includes(u.role),'SCOPE_DENIED','Akses rekonsiliasi tidak tersedia.',403);
 const {from='',to='',status='',branch='',location=''}=q;
 requireThat((!from||validDate(from))&&(!to||validDate(to))&&(!from||!to||from<=to),'INVALID_DATE','Periode rekonsiliasi tidak valid.');
 requireThat(!status||['MATCHED','VARIANCE'].includes(status),'INVALID_ENUM','Status rekonsiliasi tidak valid.');
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'});
 requireThat(validCashHistorySort('reconciliation',q),'INVALID_SORT','Urutan histori tidak valid.');
 return paginate(sortCashHistory(s.reconciliations.filter(x=>inScope(u,x)&&(!branch||branch===x.branch)&&(!location||location===x.location)&&(!status||(BigInt(x.variance_idr)===0n?'MATCHED':'VARIANCE')===status)&&(!from||fmt.format(new Date(x.at))>=from)&&(!to||fmt.format(new Date(x.at))<=to)).reverse(),'reconciliation',q),q);
}
export async function nativeReconciliation38(client,u,q={}){
 reconciliationDirectory({reconciliations:[]},u,q);
 const args=['reconciliations',u.tenant],where=['r.collection=$1','r.tenant=$2'];
 for(const key of ['branch','location'])for(const v of [u[key],q[key]])if(v){args.push(v);where.push(`r.payload->>'${key}'=$${args.length}`)}
 const sql=`SELECT r.payload FROM valora_sandbox.metadata m CROSS JOIN LATERAL jsonb_array_elements_text(m.payload->'order'->$1::text) WITH ORDINALITY AS o(key,ord) JOIN valora_sandbox.records r ON r.record_key=o.key WHERE m.key='state' AND ${where.join(' AND ')} ORDER BY o.ord ASC`;
 const {rows}=await client.query(sql,args);return reconciliationDirectory({reconciliations:rows.map(r=>r.payload)},u,q);
}
