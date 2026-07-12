import request from 'supertest';
import app from '../src/app';
import { testDb } from './setup';
import { detections } from '../drizzle/schema';

describe('GET /api/traffic/by-vehicle-type', () => {
  it('groups detection counts by vehicle type', async () => {
    await testDb.insert(detections).values([
      { country: 'Brazil', countryCode: 'BR', vehicleType: 'CAR', confidence: 0.9 },
      { country: 'Brazil', countryCode: 'BR', vehicleType: 'CAR', confidence: 0.8 },
      { country: 'Brazil', countryCode: 'BR', vehicleType: 'BUS', confidence: 0.7 },
    ]);

    const res = await request(app).get('/api/traffic/by-vehicle-type');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual(
      expect.arrayContaining([
        { vehicleType: 'CAR', count: 2 },
        { vehicleType: 'BUS', count: 1 },
      ]),
    );
    expect(res.body.data).toHaveLength(2);
  });
});
