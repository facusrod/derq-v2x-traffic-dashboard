import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../../drizzle/schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const isNeon = connectionString.includes('neon.tech');

export const db = isNeon
  ? drizzleNeon(neon(connectionString), { schema })
  : drizzlePg(new Pool({ connectionString }), { schema });

export type Database = typeof db;
