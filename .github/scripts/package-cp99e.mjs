#!/usr/bin/env node
// CP99E engineering-candidate packaging. Node stdlib only; no install step.
// Lives outside CANDIDATE_PATHS so packaging tooling never enters the candidate.
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,readdirSync,lstatSync,writeFileSync} from 'node:fs';
import {join,resolve,relative,dirname,sep} from 'node:path';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
import {candidateFingerprint,copyQaCandidate,sameCandidate} from '../../scripts/candidate-source-v20.mjs';
import {assertBuildIdentity} from '../../scripts/release-gate99.mjs';

const ZIP_NAME='VALORA_V20_CP99_ENGINEERING_CANDIDATE.zip';
const MANIFEST_NAME='VALORA_V20_CP99_ENGINEERING_CANDIDATE.manifest.json';
const EXPECTED_FILES=Number(process.env.CP99_EXPECTED_FILES||1030);
const EXPECTED_BYTES=Number(process.env.CP99_EXPECTED_BYTES||8039934);
const EXPECTED_BASE_SHA=process.env.CP99_EXPECTED_BASE_SHA||'79e738d0b5b93c25859bbf050dd890afd6cb8859';
const fail=m=>{throw Error(m)};
const sha256=b=>createHash('sha256').update(b).digest('hex');
const args=process.argv.slice(2);
const opt=(name,fallback)=>{const i=args.indexOf(name);return i>=0&&args[i+1]?args[i+1]:fallback};
const source=resolve(opt('--source',process.cwd()));
const out=resolve(opt('--out',join(process.env.RUNNER_TEMP||process.cwd(),'valora-cp99e')));
if(out===source||out.startsWith(source+sep)||source.startsWith(out+sep))fail('Output must be isolated from source');
if(existsSync(out)&&readdirSync(out).length)fail('Output directory is not empty');
mkdirSync(out,{recursive:true});
const candidateDir=join(out,'candidate');
const extractedDir=join(out,'extracted');

// 1. Source fingerprint, isolated copy (copyQaCandidate re-fingerprints), equality.
const sourceFingerprint=candidateFingerprint(source);
// Bind this checkpoint's inherited CI evidence to the exact verified source bytes.
const VERIFIED_CP99_DIGEST='8fbd60a43e9d27d89e80fddbb4f0e50c1e6ae67d0e7a740d63daed2a67adc72f';
if(sourceFingerprint.digest!==VERIFIED_CP99_DIGEST)fail('CP99 verified source fingerprint mismatch; new source requires fresh evidence');
const candidateFingerprintResult=copyQaCandidate(source,candidateDir);
if(!sameCandidate(candidateFingerprintResult,sourceFingerprint))fail('Candidate fingerprint differs from source');

// 2. Inventory + prohibited paths + symlinks.
const PROHIBITED=/(^|\/)(\.env(?:\.[^/]*)?|\.git|\.github|node_modules|\.next|private-beta|QA_[^/]*|coverage|__pycache__)(\/|$)|\.(pem|key|pfx|p12|sqlite|sqlite3|db|log|zip|bak)$/i;
const entries=[];
const walk=(root,dir=root)=>{for(const name of readdirSync(dir).sort()){const p=join(dir,name);const rel=relative(root,p).split(sep).join('/');const st=lstatSync(p);
  if(st.isSymbolicLink())fail('Symlink in candidate: '+rel);
  if(PROHIBITED.test(rel)||rel.startsWith('../')||rel.includes('\\'))fail('Prohibited candidate path: '+rel);
  if(st.isDirectory())walk(root,p);else if(st.isFile())entries.push({rel,path:p,size:st.size});else fail('Non-regular candidate file: '+rel);}};
walk(candidateDir);
entries.sort((a,b)=>a.rel<b.rel?-1:1);
const inventoryBytes=entries.reduce((n,e)=>n+e.size,0);
if(entries.length!==EXPECTED_FILES||inventoryBytes!==EXPECTED_BYTES)
  fail(`Candidate inventory mismatch: ${entries.length} files/${inventoryBytes} bytes, expected ${EXPECTED_FILES}/${EXPECTED_BYTES}`);
if(sourceFingerprint.files!==entries.length)fail('Fingerprint file count differs from inventory');

// 3. High-confidence secret scan. Report path + rule only, never the value.
//    Obvious examples/placeholders are not treated as live credentials.
const SECRET_RULES=[
 ['private-key',/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g],
 ['aws-access-key',/\bAKIA[0-9A-Z]{16}\b/g],
 ['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b/g],
 ['slack-token',/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g],
 ['stripe-live-key',/\b[rs]k_live_[A-Za-z0-9]{24,}\b/g],
 ['openai-key',/\bsk-proj-[A-Za-z0-9_-]{32,}\b/g],
 ['google-api-key',/\bAIza[0-9A-Za-z_-]{35}\b/g],
];
const findings=[];
for(const e of entries){const text=readFileSync(e.path).toString('latin1');
  for(const [rule,re] of SECRET_RULES)for(const m of text.matchAll(re))
    if(!/example|placeholder|dummy|fake|sample/i.test(m[0]))findings.push(`${e.rel} [${rule}]`);}
if(findings.length)fail('Secret scan findings (values withheld): '+findings.join('; '));

// 4. Package/runtime version identity (candidate copy + existing release gate).
const pkg=JSON.parse(readFileSync(join(candidateDir,'package.json'),'utf8'));
const runtime=readFileSync(join(candidateDir,'src/version.mjs'),'utf8').match(/VERSION\s*=\s*'([^']+)'/)?.[1];
if(!pkg.version||pkg.version!==runtime)fail(`Package/runtime version mismatch: ${pkg.version} vs ${runtime}`);
if(assertBuildIdentity()!==pkg.version)fail('Release-gate build identity mismatch');

// 5. Frozen Classic integrity against the shipped baseline hashes.
const classic=JSON.parse(readFileSync(join(candidateDir,'docs/UI24_CLASSIC_BASELINE_HASHES.json'),'utf8'));
const classicEntries=Object.entries(classic);
if(!classicEntries.length)fail('Classic baseline hash file is empty');
for(const [rel,expected] of classicEntries){
  if(rel.startsWith('/')||rel.split('/').includes('..'))fail('Unsafe Classic baseline path: '+rel);
  const p=join(candidateDir,...rel.split('/'));
  if(!existsSync(p)||sha256(readFileSync(p))!==expected)fail('Frozen Classic integrity mismatch: '+rel);
}

// 6. Deterministic ZIP (sorted entries, fixed DOS timestamp, deflate).
const CRC_TABLE=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const x of b)c=CRC_TABLE[(c^x)&0xff]^(c>>>8);return (c^0xffffffff)>>>0};
const localParts=[],centralParts=[];let offset=0;
for(const e of entries){
  const data=readFileSync(e.path),name=Buffer.from(e.rel,'utf8');
  const compressed=data.length?deflateRawSync(data,{level:9}):data;
  const method=data.length?8:0,crc=crc32(data);
  const local=Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(0x0800,6);
  local.writeUInt16LE(method,8);local.writeUInt16LE(0,10);local.writeUInt16LE(0x21,12); // 1980-01-01
  local.writeUInt32LE(crc,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(data.length,22);
  local.writeUInt16LE(name.length,26);local.writeUInt16LE(0,28);
  const central=Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50,0);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);
  central.writeUInt16LE(0x0800,8);central.writeUInt16LE(method,10);
  central.writeUInt16LE(0,12);central.writeUInt16LE(0x21,14);
  central.writeUInt32LE(crc,16);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(data.length,24);
  central.writeUInt16LE(name.length,28);central.writeUInt32LE(0x81a40000,38); // regular file 0644
  central.writeUInt32LE(offset,42);
  localParts.push(local,name,compressed);centralParts.push(central,name);
  offset+=30+name.length+compressed.length;
}
const centralDir=Buffer.concat(centralParts);
const eocd=Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50,0);eocd.writeUInt16LE(entries.length,8);eocd.writeUInt16LE(entries.length,10);
eocd.writeUInt32LE(centralDir.length,12);eocd.writeUInt32LE(offset,16);
const zip=Buffer.concat([...localParts,centralDir,eocd]);
const zipPath=join(out,ZIP_NAME);
writeFileSync(zipPath,zip,{flag:'wx'});

// 7. Extract the ZIP back and verify CRCs, safety, inventory and fingerprint.
const zipBuf=readFileSync(zipPath);
let eocdAt=-1;for(let i=zipBuf.length-22;i>=0;i--)if(zipBuf.readUInt32LE(i)===0x06054b50){eocdAt=i;break}
if(eocdAt<0)fail('ZIP end-of-central-directory not found');
const count=zipBuf.readUInt16LE(eocdAt+10);let p=zipBuf.readUInt32LE(eocdAt+16);
const seen=new Set();let extractedBytes=0;
mkdirSync(extractedDir,{recursive:true});
for(let i=0;i<count;i++){
  if(zipBuf.readUInt32LE(p)!==0x02014b50)fail('Bad ZIP central directory');
  const method=zipBuf.readUInt16LE(p+10),crc=zipBuf.readUInt32LE(p+16);
  const compSize=zipBuf.readUInt32LE(p+20),size=zipBuf.readUInt32LE(p+24);
  const nameLen=zipBuf.readUInt16LE(p+28),extraLen=zipBuf.readUInt16LE(p+30),commentLen=zipBuf.readUInt16LE(p+32);
  const localAt=zipBuf.readUInt32LE(p+42);
  const name=zipBuf.subarray(p+46,p+46+nameLen).toString('utf8');
  if(!name||name.startsWith('/')||name.includes('\\')||name.split('/').includes('..')||PROHIBITED.test(name))fail('Unsafe ZIP entry: '+name);
  if(seen.has(name))fail('Duplicate ZIP entry: '+name);seen.add(name);
  if(zipBuf.readUInt32LE(localAt)!==0x04034b50)fail('Bad ZIP local header: '+name);
  const dataAt=localAt+30+zipBuf.readUInt16LE(localAt+26)+zipBuf.readUInt16LE(localAt+28);
  const comp=zipBuf.subarray(dataAt,dataAt+compSize);
  const data=method===8?inflateRawSync(comp):method===0?Buffer.from(comp):fail('Unsupported ZIP method: '+name);
  if(data.length!==size||crc32(data)!==crc)fail('ZIP CRC/size mismatch: '+name);
  const dest=join(extractedDir,...name.split('/'));
  mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,data,{flag:'wx'});
  extractedBytes+=data.length;p+=46+nameLen+extraLen+commentLen;
}
if(count!==entries.length||extractedBytes!==inventoryBytes)fail('Extracted ZIP inventory mismatch');
const extractedFingerprint=candidateFingerprint(extractedDir);
if(!sameCandidate(extractedFingerprint,sourceFingerprint))fail('Extracted ZIP fingerprint differs from source');

// 8. Sanitized manifest.
const runUrl=process.env.GITHUB_SERVER_URL&&process.env.GITHUB_REPOSITORY&&process.env.GITHUB_RUN_ID
  ?`${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`:null;
const manifest={
  schema:1,status:'ENGINEERING_CANDIDATE_ONLY',artifact:ZIP_NAME,
  repository:process.env.GITHUB_REPOSITORY||'fpradana/valora',
  branch:process.env.GITHUB_REF_NAME||null,commit:process.env.GITHUB_SHA||null,
  expected_base_sha:EXPECTED_BASE_SHA,version:pkg.version,
  candidate_fingerprint:sourceFingerprint,
  inventory:{files:entries.length,bytes:inventoryBytes,expected_files:EXPECTED_FILES,expected_bytes:EXPECTED_BYTES},
  zip:{file:ZIP_NAME,sha256:sha256(zipBuf),bytes:zipBuf.length,entries:count},
  classic_integrity:{entries:classicEntries.length,status:'PASS'},
  checks:{source_fingerprint:'PASS',isolated_candidate_copy:'PASS',candidate_fingerprint:'PASS',
    prohibited_paths:'PASS',secret_scan_high_confidence:'PASS',version_identity:'PASS',
    frozen_classic_integrity:'PASS',zip_extract_fingerprint:'PASS',
    windows_installer:'NOT_RUN',formal_uat:'NOT_RUN',cp92:'POLICY_BLOCKED',
    production:'HOLD',commercial:'HOLD'},
  baseline_evidence_provided_not_rerun:{regression:'1611/1611 PASS',production_build:'PASS',postgresql:'3/3 jobs PASS'},
  workflow:{run_id:process.env.GITHUB_RUN_ID||null,run_attempt:process.env.GITHUB_RUN_ATTEMPT||null,run_url:runUrl},
};
writeFileSync(join(out,MANIFEST_NAME),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(manifest,null,2));
