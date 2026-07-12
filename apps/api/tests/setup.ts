import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { detections } from '../drizzle/schema';

dotenv.config({ path: '.env.test' });

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set for tests');
}

if (!connectionString.includes('test')) {
  throw new Error(
    `DATABASE_URL "${connectionString}" does not look like a test database (missing "test" in the name). Refusing to run tests to avoid wiping dev/prod data.`,
  );
}

export const testPool = new Pool({ connectionString });
export const testDb = drizzle(testPool);

beforeEach(async () => {
  await testDb.delete(detections);
});

afterAll(async () => {
  await testPool.end();
});
