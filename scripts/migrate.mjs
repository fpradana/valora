import {VERSION} from '../src/version.mjs';
import {loadMigrations} from './migration-plan9999.mjs';import pg from 'pg';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL belum diset. Atur environment DATABASE_URL sesuai README.');if(/^\/valora_(?:dev|qa)13_/.test(new URL(process.env.DATABASE_URL).pathname))throw Error('DEV 0.13 database quarantined; no migration. Use fresh setup.');const migrations=loadMigrations();const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});const c=await pool.connect();try{await c.query('BEGIN');for(const migration of migrations){await c.query(migration.sql);console.log('Applied '+migration.name)}await c.query('COMMIT');console.log('Migration DEV '+VERSION+' selesai.')}catch(e){await c.query('ROLLBACK');throw e}finally{c.release();await pool.end()}

// Backfill projection for pre-existing DEV 0.2 database in one storage transaction.
const {PgStore}=await import('../src/pg-store.mjs');const store=new PgStore();try{await store.execute(s=>({transactions:s.transactions.length}),true);console.log('Relational projection synchronized.')}finally{await store.close()}
