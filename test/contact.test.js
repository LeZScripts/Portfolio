import test from 'node:test';
import assert from 'node:assert/strict';
import contact from '../api/contact.js';

const body = { name: 'Visitor', email: 'visitor@example.org', subject: 'Hello', message: 'Testing' };
async function submit(data = body) {
  const res = {
    status(code) { this.code = code; return this; },
    json(value) { return { code: this.code, ...value }; }
  };
  return contact({ method: 'POST', body: data }, res);
}

test('contact delivery', async t => {
  const env = { ...process.env };
  t.after(() => { process.env = env; });
  delete process.env.MONGODB_URI;
  delete process.env.RESEND_API_KEY;
  assert.equal((await submit()).code, 503);
  assert.equal((await submit({ ...body, message: ' ' })).code, 400);
  assert.equal((await submit({ ...body, email: 'invalid' })).code, 400);
  process.env.RESEND_API_KEY = 'test';
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test' }));
  assert.deepEqual(await submit(), { code: 201, success: true });
  const payload = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.equal(payload.reply_to, body.email);
  assert.equal(payload.subject, '[Portfolio] Hello');
  assert.deepEqual(payload.to, ['zlekhit@gmail.com']);
  send.mock.mockImplementation(async () => new Response(null, { status: 403 }));
  assert.equal((await submit()).code, 502);
});
