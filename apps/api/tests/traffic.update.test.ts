import request from 'supertest';
import app from '../src/app';
import { testDb } from './setup';
import { detections } from '../drizzle/schema';

describe('PATCH /api/traffic/:id', () => {
  it('updates an existing detection', async () => {
    const [created] = await testDb
      .insert(detections)
      .values({ country: 'Germany', countryCode: 'DE', vehicleType: 'CAR', confidence: 0.8 })
      .returning();

    const res = await request(app)
      .patch(`/api/traffic/${created.id}`)
      .send({ confidence: 0.99 });

    expect(res.status).toBe(200);
    expect(res.body.data.confidence).toBe(0.99);
    expect(new Date(res.body.data.updatedAt).getTime()).toBeGreaterThan(
      new Date(created.updatedAt).getTime(),
    );
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app)
      .patch('/api/traffic/00000000-0000-0000-0000-000000000000')
      .send({ confidence: 0.5 });

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).patch('/api/traffic/not-a-uuid').send({ confidence: 0.5 });

    expect(res.status).toBe(400);
  });
});
