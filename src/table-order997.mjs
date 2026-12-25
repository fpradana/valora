import {validDate} from './calendar.mjs';
import {compareCells} from './table-sort.mjs';
const months=['jan','feb','mar','apr','mei','jun','jul','agu','sep','okt','nov','des'];
const blank=v=>v==null||v===''||v==='—'||v==='-';
const stamp=(date,h='00',m='00',s='00')=>validDate(date)&&+h<24&&+m<60&&+s<60?Date.parse(`${date}T${h.padStart(2,'0')}:${m}:${s}+07:00`):null;
// Only parse known date displays. Never apply chronological parsing to reference IDs.
export function chronologicalValue(v){if(typeof v!=='string')return null;let a;
 if(/^\d{4}-\d{2}-\d{2}$/.test(v))return stamp(v);
 if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)&&validDate(v.slice(0,10))&&/(?:Z|[+-]\d{2}:\d{2})$/.test(v)){const t=Date.parse(v);return Number.isFinite(t)?t:null;}
 if(a=v.match(/^(\d{2})\/(\d{2})\/(\d{4})$/))return stamp(`${a[3]}-${a[2]}-${a[1]}`);
 if(a=v.match(/^(\d{4}-\d{2}-\d{2})[ ,]+(\d{2}):(\d{2})(?::(\d{2}))?(?: WIB)?$/))return stamp(a[1],a[2],a[3],a[4]||'00');
 if(a=v.match(/^(\d{1,2}) ([A-Za-z]{3}) (\d{4}), (\d{1,2})[.:](\d{2})(?:[.:](\d{2}))? WIB$/)){const month=months.indexOf(a[2].toLowerCase())+1;if(!month)return null;return stamp(`${a[3]}-${String(month).padStart(2,'0')}-${a[1].padStart(2,'0')}`,a[4],a[5],a[6]||'00');}
 return null;
}
export const isDateColumn=c=>/^(?:tanggal|waktu|dicatat|as of)(?:\b|$)/i.test(c);
export function sortTableRows(rows,column,index,dir=1){const chronological=isDateColumn(column);return [...rows].sort((a,b)=>{const x=a[index],y=b[index];if(blank(x)||blank(y))return blank(x)===blank(y)?0:blank(x)?1:-1;if(chronological){const t=chronologicalValue(x),u=chronologicalValue(y);if(t!==null||u!==null){if(t===null)return 1;if(u===null)return -1;return Math.sign(t-u)*dir;}}return compareCells(x,y)*dir;});}
