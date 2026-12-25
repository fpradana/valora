// KYC payloads are synthetic only. Bind metadata, payload and customer before disclosure.
import {createHash} from 'node:crypto';
export const sameCustomerBinding=(a,b)=>!!a&&!!b&&typeof a.tenant==='string'&&!!a.tenant&&typeof a.branch==='string'&&!!a.branch&&typeof a.customer_id==='string'&&!!a.customer_id&&a.tenant===b.tenant&&a.branch===b.branch&&a.customer_id===b.customer_id;
export const sameDocumentBinding=(d,p)=>sameCustomerBinding(d,p)&&typeof d.id==='string'&&!!d.id&&d.id===p.document_id;
export function documentContentValid(p){return !!p&&typeof p.content==='string'&&Buffer.byteLength(p.content,'utf8')<=8192&&/^DEMO DOCUMENT\n[\p{L}\p{N} .,:;!?()_\-\n]+$/u.test(p.content)&&!/[0-9]{8,}/.test(p.content)&&p.byte_length===Buffer.byteLength(p.content,'utf8')&&p.sha256===createHash('sha256').update(p.content,'utf8').digest('hex')}
export function documentCustomerExists(s,d){return (s.customers||[]).filter(c=>c.id===d.customer_id&&c.tenant===d.tenant&&c.branch===d.branch).length===1}
// A duplicate payload is ambiguous even if one of the copies has a valid binding.
export function documentPayloads(s,d){return (s.document_payloads||[]).filter(p=>p.tenant===d.tenant&&p.document_id===d.id)}
export function documentAttachmentAvailable(s,d){const ps=documentPayloads(s,d);return (s.kyc_documents||[]).filter(x=>x.id===d.id&&x.tenant===d.tenant).length===1&&ps.length===1&&sameDocumentBinding(d,ps[0])&&documentCustomerExists(s,d)}
export function validateDocumentBindings(s){for(const p of s.document_payloads||[]){const docs=(s.kyc_documents||[]).filter(d=>d.id===p.document_id&&d.tenant===p.tenant);if(docs.length!==1||!documentAttachmentAvailable(s,docs[0])||!documentContentValid(p))throw Error('Checksum lampiran atau referensi tidak valid');}return s}
