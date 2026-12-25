import {monitoringFilters} from './customer-monitor109.mjs';
export const journalComplianceRoles=['Manager','Compliance'];
export const journalComplianceEnums={threshold:['RECORDED','NOT_RECORDED'],tkt:['RECORDED','NOT_RECORDED'],tkm:['RECORDED','NOT_RECORDED'],screening:monitoringFilters.screening,pep:monitoringFilters.pep,risk:monitoringFilters.risk};
export const journalComplianceRequested=q=>Object.keys(journalComplianceEnums).some(k=>q[k]!==undefined&&q[k]!=='');
