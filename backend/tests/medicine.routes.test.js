import express from 'express';
import bodyParser from 'body-parser';
import request from 'supertest';
import medicineRouter from '../routes/medicineRoutes.js';

const app = express();
app.use(bodyParser.json());
app.use((req, res, next) => { req.user = { _id: 'u1', role: 'Pharmacy' }; next(); });
app.use('/api/medicines', medicineRouter);

describe('Medicine routes validation', () => {
  test('POST /api/medicines requires fields', async () => {
    const res = await request(app).post('/api/medicines').send({});
    expect(res.status).toBe(400);
  });

  test('PUT /api/medicines/:id rejects invalid quantity', async () => {
    const res = await request(app).put('/api/medicines/123').send({ quantity: -5 });
    expect(res.status).toBe(400);
  });
});
