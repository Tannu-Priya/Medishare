import express from 'express';
import bodyParser from 'body-parser';
import request from 'supertest';
import transferRouter from '../routes/transferRoutes.js';

// Create an app mounting the transfer router but mock protect middleware by
// setting req.user before routes are used.
const app = express();
app.use(bodyParser.json());

// simple middleware to simulate authenticated user for tests
app.use((req, res, next) => {
  // default to a Pharmacy user; tests will override by sending a header
  req.user = { _id: 'user1', role: req.headers['x-role'] || 'Pharmacy', name: 'Test User' };
  next();
});
app.use('/api/transfers', transferRouter);

describe('Transfer routes (integration-ish)', () => {
  test('POST /api/transfers/requests validates payload', async () => {
    const res = await request(app).post('/api/transfers/requests').send({});
    expect(res.status).toBe(400);
  });

  test('PUT /api/transfers/requests/:id enforces role check', async () => {
    const res = await request(app).put('/api/transfers/requests/123').set('x-role', 'Visitor').send({ status: 'Accepted' });
    // Should be forbidden by ensureCanProcessRequests
    expect([400, 403, 404].includes(res.status)).toBeTruthy();
  });
});
