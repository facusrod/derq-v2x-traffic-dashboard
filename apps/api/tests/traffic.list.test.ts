import request from 'supertest';
import app from '../src/app';
import { testDb } from './setup';
import { detections } from '../drizzle/schema';

describe('GET /api/traffic', () => {
  it('paginates results', async () => {
    const rows = Array.from({ length: 5 }, (_, i) => ({
      country: 'Japan',
      countryCode: 'JP',
      vehicleType: 'CAR' as const,
      confidence: 0.9,
      detectedAt: new Date(Date.now() - i * 1000),
    }));
    await testDb.insert(detections).values(rows);

    const res = await request(app).get('/api/traffic').query({ page: 1, pageSize: 2 });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination).toEqual({
      page: 1,
      pageSize: 2,
      total: 5,
      totalPages: 3,
    });
  });

  it('filters by country', async () => {
    await testDb.insert(detections).values([
      { country: 'Japan', countryCode: 'JP', vehicleType: 'CAR', confidence: 0.9 },
      { country: 'India', countryCode: 'IN', vehicleType: 'BUS', confidence: 0.9 },
    ]);

    const res = await request(app).get('/api/traffic').query({ country: 'Japan' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].country).toBe('Japan');
  });

  it('rejects an invalid pageSize', async () => {
    const res = await request(app).get('/api/traffic').query({ pageSize: 999 });

    expect(res.status).toBe(400);
  });
});
