---
name: api-test-conventions
description: How to write tests for an Express API that uses node:test and supertest, as in course-api/. Use when adding or fixing a test for an HTTP endpoint, covering an untested route path, or when a test needs to prove a bug in a route.
---

# Writing API tests the house way

## Setup at the top of every test file
```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());
```
- `node:test` + `node:assert` only. No Jest, Mocha or other frameworks, and no new dependencies.
- Import the app from `server.js`. It only listens when run directly, so tests never open a port.
- `store.reset()` before each test, so every test starts from the two seeded users (ids 1 and 2).

## One behaviour per test
- Name it `'<METHOD> <path> <what happens>'`, e.g. `'PUT /users/:id returns 404 for a missing user'`.
- Every endpoint gets at least: the happy path, the `404` path (use id `999`), and the `400` path for bad input.
- Assert the status first, then the body: `assert.equal(res.status, 404)` then `assert.equal(res.body.error, 'User not found')`. Errors are always `{ error: '...' }`.
- For writes, check the result through the API (a follow-up `GET`), not by reading the store.

## Run it
From `course-api/`: `npm test` for everything, `node --test --test-name-pattern="404"` for a subset. `npm run lint` must pass too, since tests are linted.
