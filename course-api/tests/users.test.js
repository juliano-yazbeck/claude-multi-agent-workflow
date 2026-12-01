const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('GET /users returns the seeded list', async () => {
  const res = await request(app).get('/users');
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body));
  assert.equal(res.body.length, 2);
});

test('GET /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).get('/users/999');
  assert.equal(res.status, 404);
});

test('POST /users creates a user', async () => {
  const res = await request(app)
    .post('/users')
    .send({ name: 'Grace Hopper', email: 'grace@example.com' });
  assert.equal(res.status, 201);
  assert.equal(res.body.name, 'Grace Hopper');
  assert.ok(res.body.id);
});

test('PUT /users/:id updates an existing user', async () => {
  const res = await request(app).put('/users/1').send({ name: 'Ada L.' });
  assert.equal(res.status, 200);
  assert.equal(res.body.name, 'Ada L.');
});

test('PUT /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).put('/users/999').send({ name: 'Nobody' });
  assert.equal(res.status, 404);
});

test('GET /users/:id returns an existing user', async () => {
  const res = await request(app).get('/users/1');
  assert.equal(res.status, 200);
  assert.equal(res.body.id, 1);
  assert.equal(res.body.name, 'Ada Lovelace');
});

test('GET /users/:id returns the not found error body for a missing user', async () => {
  const res = await request(app).get('/users/999');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'User not found');
});

test('POST /users returns 400 when name is missing', async () => {
  const res = await request(app).post('/users').send({ email: 'x@example.com' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'name and email are both required');
});

test('POST /users returns 400 when email is missing', async () => {
  const res = await request(app).post('/users').send({ name: 'No Email' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'name and email are both required');
});

test('POST /users returns 400 for an empty body', async () => {
  const res = await request(app).post('/users').send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'name and email are both required');
});

test('POST /users returns 400 when there is no body or content-type', async () => {
  const res = await request(app).post('/users');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('POST /users returns 400 for non-string name and email', async () => {
  const res = await request(app).post('/users').send({ name: 123, email: {} });
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('GET /users shows a created user afterwards', async () => {
  await request(app)
    .post('/users')
    .send({ name: 'Grace Hopper', email: 'grace@example.com' });
  const res = await request(app).get('/users');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 3);
  assert.ok(res.body.some((u) => u.email === 'grace@example.com'));
});

test('PUT /users/:id returns 400 for an empty body object', async () => {
  const res = await request(app).put('/users/1').send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'name or email is required');
});

test('PUT /users/:id returns 400 when there is no body or content-type', async () => {
  const res = await request(app).put('/users/1');
  assert.equal(res.status, 400);
  assert.ok(res.body.error);
});

test('PUT /users/:id updates email only and keeps the name', async () => {
  const res = await request(app).put('/users/1').send({ email: 'new@example.com' });
  assert.equal(res.status, 200);
  assert.equal(res.body.email, 'new@example.com');
  assert.equal(res.body.name, 'Ada Lovelace');
});

test('PUT /users/:id rejects an empty-string name without overwriting', async () => {
  const res = await request(app).put('/users/1').send({ name: '' });
  assert.equal(res.status, 400);
  const check = await request(app).get('/users/1');
  assert.equal(check.body.name, 'Ada Lovelace');
});

test('PUT /users/:id rejects a null name without overwriting', async () => {
  const res = await request(app).put('/users/1').send({ name: null });
  assert.equal(res.status, 400);
  const check = await request(app).get('/users/1');
  assert.equal(check.body.name, 'Ada Lovelace');
});
