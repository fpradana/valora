// Read-only context manifest; no file contents, network or model calls.
import {execFileSync} from 'node:child_process';
import {lstatSync} from 'node:fs';
import {resolve} from 'node:path';
const root=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
const git=(args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const kind=process.argv[2]||'routine';
const routes={routine:['efficient-engineering'],complex:['software-engineering','token-efficiency'],ui:['anti-slop'],financial:['financial-security','software-engineering'],handoff:[],mixed:['efficient-engineering','anti-slop','financial-security','software-engineering','token-efficiency']};
if(!Object.hasOwn(routes,kind)) throw Error('Use routine, complex, ui, financial, handoff or mixed');
const paths=['AGENTS.md','CURRENT.md','HANDOFF.md','docs/ai/CONTEXT_PROTOCOL.md',...routes[kind].map(s=>'.agents/skills/'+s+'/SKILL.md')];
const entries=paths.map(path=>{try{let p=root;for(const part of path.split('/')){p=resolve(p,part);if(lstatSync(p).isSymbolicLink())throw Error('symlink');}const s=lstatSync(p);if(!s.isFile())throw Error('not file');return {path,bytes:s.size};}catch(e){return {path,missingOrUnsafe:true};}});
console.log(JSON.stringify({branch:git(['branch','--show-current']),head:git(['rev-parse','HEAD']),kind,entries,note:'Read mandatory project instructions first; select latest applicable handoff section, not entire history. Bytes are not tokens. Mixed tasks require additional relevant skills.'},null,2));
if(entries.some(e=>e.missingOrUnsafe))process.exitCode=1;
