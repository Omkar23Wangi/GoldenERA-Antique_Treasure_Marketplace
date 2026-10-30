// Neon Postgres + Drizzle ORM connection via pg Pool (singleton for Next.js)
import pkg from 'pg';
const { Pool } = pkg;
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema.js';

let db;

if (!globalThis._drizzleDb) {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  globalThis._drizzleDb = drizzle(pool, { schema });
}

db = globalThis._drizzleDb;

export { db };
export default db;
