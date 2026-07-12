import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { detections, type NewDetection } from './schema';

const COUNTRIES: Array<{ country: string; countryCode: string }> = [
  { country: 'United Arab Emirates', countryCode: 'AE' },
  { country: 'Saudi Arabia', countryCode: 'SA' },
  { country: 'United States', countryCode: 'US' },
  { country: 'Germany', countryCode: 'DE' },
  { country: 'India', countryCode: 'IN' },
  { country: 'United Kingdom', countryCode: 'GB' },
  { country: 'Japan', countryCode: 'JP' },
  { country: 'Brazil', countryCode: 'BR' },
];

const VEHICLE_TYPE_WEIGHTS: Array<{ type: NewDetection['vehicleType']; weight: number }> = [
  { type: 'CAR', weight: 45 },
  { type: 'TRUCK', weight: 15 },
  { type: 'BUS', weight: 8 },
  { type: 'MOTORCYCLE', weight: 15 },
  { type: 'BICYCLE', weight: 10 },
  { type: 'PEDESTRIAN', weight: 7 },
];

const CITIES_BY_COUNTRY: Record<string, string[]> = {
  AE: ['Dubai', 'Abu Dhabi', 'Sharjah'],
  SA: ['Riyadh', 'Jeddah'],
  US: ['New York', 'Los Angeles', 'Austin'],
  DE: ['Berlin', 'Munich'],
  IN: ['Mumbai', 'Bengaluru'],
  GB: ['London', 'Manchester'],
  JP: ['Tokyo', 'Osaka'],
  BR: ['Sao Paulo', 'Rio de Janeiro'],
};

const TOTAL_ROWS = 750;
const DAYS_OF_HISTORY = 30;

function pickWeighted<T>(pool: Array<{ type: T; weight: number }>): T {
  const totalWeight = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const entry of pool) {
    roll -= entry.weight;
    if (roll <= 0) return entry.type;
  }
  return pool[pool.length - 1].type;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function randomDetectedAt(): Date {
  const now = Date.now();
  const msAgo = Math.random() * DAYS_OF_HISTORY * 24 * 60 * 60 * 1000;
  return new Date(now - msAgo);
}

function buildRow(): NewDetection {
  const { country, countryCode } = pickRandom(COUNTRIES);
  const vehicleType = pickWeighted(VEHICLE_TYPE_WEIGHTS);
  const isVehicle = vehicleType !== 'PEDESTRIAN' && vehicleType !== 'BICYCLE';

  return {
    country,
    countryCode,
    city: pickRandom(CITIES_BY_COUNTRY[countryCode]),
    intersectionId: `INT-${String(Math.floor(Math.random() * 60) + 1).padStart(3, '0')}`,
    vehicleType,
    speedKph: isVehicle ? Math.round((Math.random() * 80 + 10) * 10) / 10 : null,
    confidence: Math.round((Math.random() * 0.25 + 0.75) * 1000) / 1000,
    detectedAt: randomDetectedAt(),
  };
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  console.log('Clearing existing detections...');
  await db.delete(detections);

  console.log(`Inserting ${TOTAL_ROWS} seed detections...`);
  const rows = Array.from({ length: TOTAL_ROWS }, buildRow);

  const BATCH_SIZE = 100;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(detections).values(rows.slice(i, i + BATCH_SIZE));
  }

  console.log(`Seed complete: ${rows.length} rows inserted.`);
  await pool.end();
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
