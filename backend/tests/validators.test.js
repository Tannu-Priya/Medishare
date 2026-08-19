import request from 'supertest';
import express from 'express';
import bodyParser from 'body-parser';
import { sendTransferValidators, processTransferValidators, ensureCanProcessRequests } from '../middleware/validators.js';

const app = express();
app.use(bodyParser.json());

app.post('/test/send', sendTransferValidators, (req, res) => res.status(200).json({ ok: true }));
app.put('/test/process', processTransferValidators, ensureCanProcessRequests, (req, res) => res.status(200).json({ ok: true }));

describe('Validators middleware', () => {
  describe('sendTransferValidators', () => {
    test('rejects missing fields', async () => {
      const res = await request(app).post('/test/send').send({});
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('message', 'Validation error');
    });

    test('rejects non-positive quantity', async () => {
      const res = await request(app).post('/test/send').send({ toStoreId: 'id', medicineId: 'mid', quantity: 0 });
      expect(res.status).toBe(400);
    });

    test('accepts valid payload', async () => {
      const res = await request(app).post('/test/send').send({ toStoreId: 'id', medicineId: 'mid', quantity: 2 });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('ok', true);
    });
  });

  describe('processTransferValidators & role check', () => {
    test('rejects invalid status', async () => {
      const res = await request(app).put('/test/process').send({ status: 'Unknown' });
      expect(res.status).toBe(400);
    });

    test('rejects non-string note', async () => {
      const res = await request(app).put('/test/process').send({ status: 'Accepted', note: 123 });
      expect(res.status).toBe(400);
    });

    test('enforces role check', async () => {
      // Pre-middleware to set a non-allowed user
      app.use('/test/process', (req, res, next) => {
        req.user = { role: 'Visitor' };
        next();
      });

      const res = await request(app).put('/test/process').send({ status: 'Accepted' });
      expect(res.status).toBe(403);
    });

    test('allows valid status and allowed role', async () => {
      // Overwrite req.user for this route to be an allowed role
      app.use('/test/process', (req, res, next) => {
        req.user = { role: 'Pharmacy' };
        next();
      });

      const res = await request(app).put('/test/process').send({ status: 'Accepted' });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('ok', true);
    });
  });
});
