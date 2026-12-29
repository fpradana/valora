// CP110: print environment contract status (names only, never values).
import {validateEnv} from '../src/env-config.mjs';
try{
 const r=validateEnv();
 console.log(`env-check: OK (remote=${r.remote})`);
}catch(e){
 console.error('env-check: INVALID');
 for(const p of e.problems||[e.message])console.error(' -',p);
 process.exit(1);
}
