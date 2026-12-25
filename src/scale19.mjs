// Explicit synthetic draft workload. No financial postings or actual customer data.
import {run,profiles} from './domain.mjs';
export function generateScaleDrafts(s,n=5000){if(!Number.isInteger(n)||n<100||n>10000||s.transactions.length||s.events.length)throw Error('Scale requires a fresh synthetic dataset and 100–10000 drafts.');for(let i=0;i<n;i++){const u=profiles[i%10===0?6:0];run(s,u,'POST','transactions',{direction:i%2?'BNS':'BNB'},{},'scale19-'+String(i).padStart(6,'0'))}return {total:n,tenantA:n-Math.ceil(n/10),tenantB:Math.ceil(n/10)};}
