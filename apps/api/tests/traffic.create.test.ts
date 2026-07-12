import request from 'supertest';
import app from '../src/app';

describe('POST /api/traffic', () => {
  it('creates a detection', async () => {
    const res = await request(app)
      .post('/api/traffic')
      .send({
        country: 'Brazil',
        countryCode: 'BR',
        vehicleType: 'CAR',
        confidence: 0.92,
        speedKph: 55.5,
      });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      country: 'Brazil',
      countryCode: 'BR',
      vehicleType: 'CAR',
      confidence: 0.92,
    });
    expect(res.body.data.id).toBeDefined();
  });

  it('rejects an invalid vehicleType', async () => {
    const res = await request(app)
      .post('/api/traffic')
      .send({
        country: 'Brazil',
        countryCode: 'BR',
        vehicleType: 'SPACESHIP',
        confidence: 0.5,
      });

    expect(res.status).toBe(400);
  });

  it('rejects confidence out of range', async () => {
    const res = await request(app)
      .post('/api/traffic')
      .send({
        country: 'Brazil',
        countryCode: 'BR',
        vehicleType: 'CAR',
        confidence: 1.5,
      });

    expect(res.status).toBe(400);
  });
});
