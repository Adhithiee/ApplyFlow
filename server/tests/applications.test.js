import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Application } from '../src/models/Application.js';

let mongoServer;

describe('ApplyFlow API integration tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDB(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Application.deleteMany({});
  });

  after(async () => {
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns server & database health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.database, 'connected');
  });

  it('POST /api/applications creates application and initializes statusHistory', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Stripe',
      role: 'Full-Stack Engineer',
      workMode: 'remote',
      status: 'applied',
      priority: 'high',
      salaryRange: { min: 130000, max: 165000, currency: 'USD' },
      jobUrl: 'https://stripe.com/jobs',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.company, 'Stripe');
    assert.equal(res.body.data.status, 'applied');
    assert.ok(res.body.data.appliedDate);
    assert.equal(res.body.data.statusHistory.length, 1);
    assert.equal(res.body.data.statusHistory[0].to, 'applied');
  });

  it('POST /api/applications rejects invalid payloads with 400', async () => {
    const res = await request(app).post('/api/applications').send({
      company: '',
      role: 'Engineer',
      jobUrl: 'not-a-url',
      salaryRange: { min: 180000, max: 120000 },
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 2);
  });

  it('GET /api/applications supports filtering, search, sorting, and pagination', async () => {
    await Application.insertMany([
      {
        company: 'Acme Corp',
        role: 'Backend Developer',
        status: 'applied',
        priority: 'high',
        workMode: 'remote',
        followUpDate: new Date(Date.now() - 86400000),
      },
      {
        company: 'Beta Labs',
        role: 'Frontend Engineer',
        status: 'wishlist',
        priority: 'low',
        workMode: 'onsite',
      },
      {
        company: 'CloudScale',
        role: 'Full-Stack Node Engineer',
        status: 'interview',
        priority: 'high',
        workMode: 'hybrid',
      },
    ]);

    const searchRes = await request(app).get('/api/applications?q=Node');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);
    assert.equal(searchRes.body.data[0].company, 'CloudScale');

    const dueRes = await request(app).get('/api/applications?followUpDue=true');
    assert.equal(dueRes.status, 200);
    assert.equal(dueRes.body.data.length, 1);
    assert.equal(dueRes.body.data[0].company, 'Acme Corp');

    const pagedRes = await request(app).get(
      '/api/applications?sort=company&page=1&limit=2'
    );
    assert.equal(pagedRes.status, 200);
    assert.equal(pagedRes.body.data.length, 2);
    assert.equal(pagedRes.body.data[0].company, 'Acme Corp');
    assert.equal(pagedRes.body.pagination.total, 3);
    assert.equal(pagedRes.body.pagination.totalPages, 2);
  });

  it('handles invalid ObjectId (400) and missing application (404)', async () => {
    const invalidRes = await request(app).get('/api/applications/not-an-id');
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);

    const missingRes = await request(app).get(
      '/api/applications/64b000000000000000000000'
    );
    assert.equal(missingRes.status, 404);
    assert.equal(missingRes.body.success, false);
  });

  it('PATCH /api/applications/:id updates fields, tracks statusHistory, and guards salaryRange', async () => {
    const created = await request(app).post('/api/applications').send({
      company: 'Linear',
      role: 'Product Engineer',
      status: 'wishlist',
      salaryRange: { min: 140000, max: 170000, currency: 'USD' },
    });
    const id = created.body.data._id;

    const badSalaryRes = await request(app)
      .patch(`/api/applications/${id}`)
      .send({ salaryRange: { max: 100000 } });
    assert.equal(badSalaryRes.status, 400);

    const updatedRes = await request(app)
      .patch(`/api/applications/${id}`)
      .send({ status: 'applied', priority: 'high' });

    assert.equal(updatedRes.status, 200);
    assert.equal(updatedRes.body.data.status, 'applied');
    assert.equal(updatedRes.body.data.priority, 'high');
    assert.equal(updatedRes.body.data.salaryRange.min, 140000);
    assert.equal(updatedRes.body.data.statusHistory.length, 2);
    assert.equal(updatedRes.body.data.statusHistory[1].from, 'wishlist');
    assert.equal(updatedRes.body.data.statusHistory[1].to, 'applied');
  });

  it('manages interview rounds and auto-promotes applied -> interview', async () => {
    const created = await request(app).post('/api/applications').send({
      company: 'Vercel',
      role: 'Platform Engineer',
      status: 'applied',
    });
    const id = created.body.data._id;

    const addRes = await request(app)
      .post(`/api/applications/${id}/interviews`)
      .send({
        round: 'Technical Screen',
        scheduledAt: new Date(Date.now() + 2 * 86400000).toISOString(),
        interviewer: 'Sam',
        format: 'video',
      });

    assert.equal(addRes.status, 201);
    assert.equal(addRes.body.data.status, 'interview');
    assert.equal(addRes.body.data.interviews.length, 1);

    const interviewId = addRes.body.data.interviews[0]._id;

    const patchRes = await request(app)
      .patch(`/api/applications/${id}/interviews/${interviewId}`)
      .send({ outcome: 'passed', feedback: 'Great discussion on caching' });

    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.interviews[0].outcome, 'passed');
    assert.equal(
      patchRes.body.data.interviews[0].feedback,
      'Great discussion on caching'
    );

    const delRes = await request(app).delete(
      `/api/applications/${id}/interviews/${interviewId}`
    );
    assert.equal(delRes.status, 200);
    assert.equal(delRes.body.data.interviews.length, 0);
  });

  it('GET /api/applications/stats returns accurate pipeline metrics', async () => {
    const tomorrow = new Date(Date.now() + 86400000);
    const yesterday = new Date(Date.now() - 86400000);

    await Application.insertMany([
      { company: 'A', role: 'SWE', status: 'wishlist' },
      { company: 'B', role: 'SWE', status: 'applied', followUpDate: yesterday },
      {
        company: 'C',
        role: 'SWE',
        status: 'interview',
        interviews: [
          {
            round: 'System Design',
            scheduledAt: tomorrow,
            outcome: 'pending',
          },
        ],
      },
      { company: 'D', role: 'SWE', status: 'rejected' },
    ]);

    const res = await request(app).get('/api/applications/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.total, 4);
    assert.equal(res.body.data.active, 3);
    assert.equal(res.body.data.followUpsDue, 1);
    assert.equal(res.body.data.upcomingInterviews, 1);
    assert.equal(res.body.data.conversionRate, 33);
    assert.equal(res.body.data.byStatus.interview, 1);
  });

  it('DELETE /api/applications/:id deletes record and returns 404 on unknown route', async () => {
    const created = await request(app).post('/api/applications').send({
      company: 'DeleteMe',
      role: 'QA Engineer',
    });
    const id = created.body.data._id;

    const delRes = await request(app).delete(`/api/applications/${id}`);
    assert.equal(delRes.status, 200);

    const getRes = await request(app).get(`/api/applications/${id}`);
    assert.equal(getRes.status, 404);

    const unknownRes = await request(app).get('/api/does-not-exist');
    assert.equal(unknownRes.status, 404);
  });
});
