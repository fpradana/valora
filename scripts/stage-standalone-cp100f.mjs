// Engineering-only standalone staging; use a new output directory outside the source checkout.
import {cpSync,existsSync,lstatSync,mkdirSync,readdirSync,readFileSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {dirname,isAbsolute,join,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const inside=(base,path)=>{const rel=relative(base,path);return rel===''||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))};
function inventory(base,{allowInternalLinks=false,cacheTarget}={}){
 const files=[],links=[];
 function walk(dir){for(const name of readdirSync(dir).sort()){
  const path=join(dir,name),rel=relative(base,path).split(sep).join('/'),stat=lstatSync(path);
  if(/^\.env(?:\.|$)/i.test(name))throw Error(`Environment file in runtime artifact: ${rel}`);
  if(stat.isSymbolicLink()){
   const target=realpathSync(path);
   if(cacheTarget&&rel==='.next/server/route-cache'&&target===realpathSync(cacheTarget)){links.push({path:rel,target,kind:'designated-runtime-cache'});continue;}
   if(!allowInternalLinks||!inside(base,target))throw Error(`Nonportable link: ${rel}`);
   links.push({path:rel,target:relative(base,target).split(sep).join('/')});
  }else if(stat.isDirectory())walk(path);
  else if(stat.isFile())files.push({path:rel,bytes:stat.size,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')});
  else throw Error(`Unsupported runtime entry: ${rel}`);
 }}
 walk(base);return {files,links};
}
const [command,arg,manifestPath,dataArg]=process.argv.slice(2);
if(!['stage','manifest'].includes(command)||!arg||!manifestPath)throw Error('Usage: node scripts/stage-standalone-cp100f.mjs stage|manifest <new runtime directory> <new manifest file> [isolated data directory]');
const target=resolve(arg),manifest=resolve(manifestPath);
if(inside(root,target)||inside(target,root)||inside(root,manifest)||inside(target,manifest)||existsSync(manifest))throw Error('Use a new external runtime and manifest path');
const data=dataArg?realpathSync(resolve(dataArg)):null,cacheTarget=data?join(data,'next-route-cache'):null;
if(data&&(process.platform!=='win32'||inside(root,data)||inside(data,root)||inside(target,data)||inside(data,target)||inside(data,manifest)))throw Error('Windows proof requires a separate external runtime and isolated data directory');
if(command==='stage'){
 const raw=join(root,'.next','standalone');
 for(const path of [join(raw,'server.js'),join(root,'.next','static'),join(root,'public')])if(!existsSync(path))throw Error(`Missing build input: ${path}`);
 if(existsSync(target))throw Error('Runtime output already exists');
 const rawInventory=inventory(raw,{allowInternalLinks:true});
 mkdirSync(dirname(target),{recursive:true});
 cpSync(raw,target,{recursive:true,dereference:true,errorOnExist:true,force:false});
 cpSync(join(root,'.next','static'),join(target,'.next','static'),{recursive:true,errorOnExist:true,force:false});
 cpSync(join(root,'public'),join(target,'public'),{recursive:true,errorOnExist:true,force:false});
 // cpSync preserves some links as absolute paths into the build tree (e.g.
 // Next .next/node_modules/pg-<hash>); materialize every staged link so the
 // runtime artifact is portable and contains no link into the source checkout.
 const materialize=dir=>{for(const name of readdirSync(dir)){const path=join(dir,name),stat=lstatSync(path);
  if(stat.isSymbolicLink()){const resolved=realpathSync(path);rmSync(path,{recursive:true,force:true});cpSync(resolved,path,{recursive:true,dereference:true});}
  else if(stat.isDirectory())materialize(path);}};
 materialize(target);
 console.log(JSON.stringify({rawFiles:rawInventory.files.length,materializedLinks:rawInventory.links}));
 // Next's default route cache is mutable. Keep it on the data volume without replacing its cache handler.
 if(cacheTarget){const link=join(target,'.next','server','route-cache');if(existsSync(link)||existsSync(cacheTarget))throw Error('Use a fresh route cache directory');mkdirSync(cacheTarget);symlinkSync(cacheTarget,link,'junction');}
}
const result=inventory(realpathSync(target),{cacheTarget});
if(cacheTarget&&!result.links.some(l=>l.kind==='designated-runtime-cache'))throw Error('Designated runtime cache junction is missing');
writeFileSync(manifest,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({runtime:target,files:result.files.length,bytes:result.files.reduce((n,f)=>n+f.bytes,0),links:result.links.length,manifest}));
