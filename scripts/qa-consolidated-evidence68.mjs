// Reuse CP63 validated JSON/security contracts; extend the PostgreSQL RBAC evidence contract.
import {VERSION} from '../src/version.mjs';
import {assertCandidate} from './candidate-source-v20.mjs';
import {PG_RBAC_CASES as prior,validateRunId} from './qa-consolidated-evidence63.mjs';
export {findRunReport,validateRunId,verifyJson,verifySecurity} from './qa-consolidated-evidence63.mjs';
export const PG_RBAC_CASES=Object.freeze([...prior.slice(0,-1),'Owner grants and personal preference persistence','Super Admin rate mutation and persistence','Super Admin customer update and persistence','Super Admin inventory threshold and balance integrity','Super Admin independent transaction approval',prior.at(-1)]);
export function verifyPgRbac(report,id,fingerprint){validateRunId(id);if(report?.run_id!==id||report.version!==VERSION)throw Error('Evidence identity mismatch');assertCandidate(report.source_fingerprint,fingerprint);if(report.checkpoint!==68||report.mode!=='DISPOSABLE_PG_RBAC'||report.migration!=='PASS'||report.cleanup!=='PASS'||report.source_integrity!=='PASS'||report.exit_code!==0||report.release_accepted!==false||!Array.isArray(report.cases)||report.cases.length!==PG_RBAC_CASES.length||PG_RBAC_CASES.some((n,i)=>report.cases[i]?.name!==n||report.cases[i].status!=='PASS'))throw Error('PostgreSQL RBAC evidence incomplete');return true;}
