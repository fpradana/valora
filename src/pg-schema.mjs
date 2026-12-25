import {pgSchema,text,integer,jsonb,timestamp,primaryKey} from 'drizzle-orm/pg-core';
export const sandbox=pgSchema('valora_sandbox');
export const lock=sandbox.table('state_lock',{id:integer('id').primaryKey(),revision:integer('revision').notNull()});
export const records=sandbox.table('records',{collection:text('collection').notNull(),key:text('record_key').notNull(),tenant:text('tenant').notNull(),payload:jsonb('payload').notNull()},t=>[primaryKey({columns:[t.collection,t.key]})]);
export const metadata=sandbox.table('metadata',{key:text('key').primaryKey(),payload:jsonb('payload').notNull()});
