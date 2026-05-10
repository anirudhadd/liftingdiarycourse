import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

const url = new URL(process.env.DATABASE_URL!);
url.searchParams.delete('channel_binding');
const sql = neon(url.toString());
const db = drizzle(sql, { schema });

export { db };
