import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { buildErrorWebhookPayload } from '@utils/errorWebhook';

describe('buildErrorWebhookPayload', () => {
  const secret = 'global-api-key-must-not-leave-0123456789';

  it('carries the error details and no API key', () => {
    const err = Object.assign(new Error('boom'), { status: 400, error: 'Bad Request', apikey: secret });
    const payload = buildErrorWebhookPayload(err, 'https://evo.example.test', '2026-12-26T09:00:00.000Z');

    expect(payload).toEqual({
      event: 'error',
      data: { error: 'Bad Request', message: 'boom', status: 400, response: { message: 'boom' } },
      date_time: '2026-12-26T09:00:00.000Z',
      server_url: 'https://evo.example.test',
    });
    expect(payload).not.toHaveProperty('api_key');
    expect(payload).not.toHaveProperty('apikey');
    expect(JSON.stringify(payload)).not.toContain(secret);
  });

  it('falls back to a 500 for an error with no details', () => {
    const payload = buildErrorWebhookPayload({}, '', 'now');
    expect(payload.data).toEqual({
      error: 'Internal Server Error',
      message: 'Internal Server Error',
      status: 500,
      response: { message: 'Internal Server Error' },
    });
  });
});

describe('global error handler in main.ts', () => {
  it('builds the errors webhook body without reading the API key', () => {
    const src = readFileSync(join(__dirname, '../../src/main.ts'), 'utf8');
    const start = src.indexOf('webhook.EVENTS.ERRORS_WEBHOOK');
    const handler = src.slice(start, src.indexOf('httpService.post', start));

    expect(start).toBeGreaterThan(-1);
    expect(handler).toContain('buildErrorWebhookPayload(');
    expect(handler).not.toMatch(/API_KEY|api_key|apikey/i);
  });
});
