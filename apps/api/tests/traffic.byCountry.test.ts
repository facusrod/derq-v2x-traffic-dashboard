import request from 'supertest';
import app from '../src/app';
import { testDb } from './setup';
import { detections } from '../drizzle/schema';

describe('GET /api/traffic/by-country', () => {
  it('groups detection counts by country', async () => {
    await testDb.insert(detections).values([
      {
        country: 'United Arab Emirates',
        countryCode: 'AE',
        vehicleType: 'CAR',
        confidence: 0.9,
      },
      {
        country: 'United Arab Emirates',
        countryCode: 'AE',
        vehicleType: 'TRUCK',
        confidence: 0.85,
      },
      {
        country: 'Germany',
        countryCode: 'DE',
        vehicleType: 'BICYCLE',
        confidence: 0.95,
      },
    ]);

    const res = await request(app).get('/api/traffic/by-country');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(
      expect.arrayContaining([
        { country: 'United Arab Emirates', countryCode: 'AE', count: 2 },
        { country: 'Germany', countryCode: 'DE', count: 1 },
      ]),
    );
    expect(res.body.data).toHaveLength(2);
  });

  it('returns an empty array when there is no data', async () => {
    const res = await request(app).get('/api/traffic/by-country');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});
