import {DemoStore} from './store.mjs';import {storageMode} from './storage-config.mjs';
export async function createStore(){if(storageMode()==='postgresql'){const {PgStore}=await import('./pg-store.mjs');return new PgStore()}return new DemoStore()}
