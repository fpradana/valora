import {DemoStore} from './store.mjs';import {storageMode} from './storage-config.mjs';
export async function createStore(env=process.env){
 const mode=storageMode(env),databaseUrl=env.DATABASE_URL,dataDir=env.VALORA_DATA_DIR;
 if(mode==='postgresql'){const {PgStore}=await import('./pg-store.mjs');return new PgStore(databaseUrl)}
 return new DemoStore(dataDir||'.valora');
}
