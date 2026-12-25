import {mkdirSync,existsSync,readFileSync,writeFileSync,renameSync,openSync,closeSync,unlinkSync,fsyncSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {seed,DomainError} from './domain.mjs';
// Fail-closed cross-process writer mutex. Never remove a stale lock automatically.
export class DemoStore {
 constructor(dir=process.env.VALORA_DATA_DIR||'.valora'){this.dir=dir;mkdirSync(dir,{recursive:true});this.file=join(dir,'demo-state.json');this.lock=join(dir,'writer.lock');if(!existsSync(this.file))this.withLock(()=>{if(!existsSync(this.file))this.save(seed())})}
 withLock(fn){let fd;try{fd=openSync(this.lock,'wx',0o600)}catch(e){if(e.code==='EEXIST')throw new DomainError('STORE_BUSY','Penyimpanan sedang digunakan atau lock tersisa. Coba kembali; jangan hapus lock saat server aktif.',503);throw e}try{writeFileSync(fd,JSON.stringify({pid:process.pid,at:new Date().toISOString()}));return fn()}finally{closeSync(fd);unlinkSync(this.lock)}}
 read(){return JSON.parse(readFileSync(this.file,'utf8'))}
 save(s){const tmp=this.file+'.'+randomUUID()+'.tmp';let fd;try{fd=openSync(tmp,'wx',0o600);writeFileSync(fd,JSON.stringify(s,null,2));fsyncSync(fd);closeSync(fd);fd=undefined;renameSync(tmp,this.file)}finally{if(fd!==undefined)closeSync(fd);if(existsSync(tmp))unlinkSync(tmp)}}
 execute(fn,write=false){const work=()=>{let s=this.read(),r=fn(s);if(r&&typeof r.then==='function')throw Error('JSON store requires synchronous commands');if(write)this.save(s);return r};return write?this.withLock(work):work()}
}
