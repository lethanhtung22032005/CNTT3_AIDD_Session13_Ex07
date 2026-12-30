import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

// AGENTS.md rule 7: cancelling only changes the status, rows are never deleted.
describe('Bookings are never deleted', () => {
  let server;
  before(async () => {
    server = await startServer();
  });
  after(async () => {
    await server.stop();
  });

  const statusOf = async (id) => (await server.api('/api/bookings')).body.find((row) => row.id === id)?.status;

  it('has no route that deletes a booked booking', async () => {
    assert.equal((await server.api('/api/bookings/3', {method: 'DELETE'})).status, 404);
    assert.equal(await statusOf(3), 'booked');
  });

  it('keeps a cancelled booking in the list', async () => {
    assert.equal((await server.api('/api/bookings/1/cancel', {method: 'PATCH', body: '{}'})).status, 200);
    assert.equal((await server.api('/api/bookings/1', {method: 'DELETE'})).status, 404);
    assert.equal(await statusOf(1), 'cancelled');
  });
});
