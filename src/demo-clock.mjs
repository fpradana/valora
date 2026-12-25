import {AsyncLocalStorage} from 'node:async_hooks';
const clock=new AsyncLocalStorage();
// Only the offline seed script imports withDemoClock. No HTTP parameter or env override.
export const clockDate=()=>new Date(clock.getStore()??Date.now());
export const businessDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(clockDate());
export function withDemoClock(at,fn){if(!Number.isFinite(at)||at>Date.now())throw Error('Invalid synthetic clock');return clock.run(at,fn)}
