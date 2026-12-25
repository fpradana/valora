import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {resolve,join} from 'node:path';import {createBackup,verifyBackup,restoreNewDirectory} from '../src/backup.mjs';
try{
 const [action,arg,target]=process.argv.slice(2);if(process.env.DATABASE_URL)throw Error('Backup JSON tidak mendukung PostgreSQL. Gunakan pg_dump/pg_restore terpisah.');if(!arg)throw Error('backup <file> | verify <file> | restore <file> <new-dir>');
 const read=(path,hint)=>{if(!existsSync(path))throw Error(hint+' ('+path+')');return JSON.parse(readFileSync(path,'utf8'))};
 if(action==='backup'){const dir=resolve(process.env.VALORA_DATA_DIR||'.valora');if(existsSync(join(dir,'writer.lock')))throw Error('Writer aktif/lock tersisa. Stop server dahulu.');let b=createBackup(read(join(dir,'demo-state.json'),'Database lokal belum tersedia. Untuk instalasi baru jalankan npm.cmd run seed:demo; jika ingin data lama, salin backup .valora lama dahulu.'));writeFileSync(resolve(arg),JSON.stringify(b),{flag:'wx',mode:0o600});console.log('Backup verified:',b.sha256,'Simpan privat, jangan upload QA.')}
 else if(action==='verify'){let s=verifyBackup(read(arg,'File backup belum ada. Jalankan backup:local dan pastikan berhasil dahulu.'));console.log('Checksum dan invariant dasar valid:',s.transactions.length,'transaksi')}
 else if(action==='restore'&&target)console.log('Restored to new directory:',resolve(target),restoreNewDirectory(read(arg,'File backup belum ada. Jangan menimpa data yang tersedia.'),resolve(target)));
 else throw Error('Argumen tidak valid');
}catch(e){console.error('BACKUP ERROR:',e.message);process.exitCode=1}
