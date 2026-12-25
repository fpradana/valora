import {randomBytes} from 'node:crypto';
// A wrapper can correlate a single sanitized evidence report, never by newest folder.
export function securityRunId(env=process.env){const value=env.VALORA_SECURITY_RUN_ID;if(value===undefined)return randomBytes(16).toString('hex');if(typeof value!=='string'||!(/^[a-f0-9]{32}$/.test(value)))throw Error('Invalid security QA run identifier');return value;}
