import { describe, expect, it, vi } from 'vitest';
import { Lupper, LupperError } from './index.js';

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

describe('Lupper SDK', () => {
  it('sends Bearer auth and JSON bodies', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe('https://app.lupper.se/api/v1/events');
      expect(init?.method).toBe('POST');
      expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer lupper_test');
      expect(JSON.parse(String(init?.body))).toEqual({
        event_type: 'Viewed Product',
        email: 'jane@example.com',
      });
      return jsonResponse(200, { success: true, data: { event_id: 'evt_1' } });
    });

    const lupper = new Lupper({ apiKey: 'lupper_test', fetch: fetchMock as unknown as typeof fetch });
    const result = await lupper.events.ingest({
      event_type: 'Viewed Product',
      email: 'jane@example.com',
    });
    expect(result).toEqual({ success: true, data: { event_id: 'evt_1' } });
  });

  it('throws LupperError on API failures', async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse(403, { success: false, error: 'FORBIDDEN', message: 'Free plan' }, {
        'x-request-id': 'req_1',
      })
    );
    const lupper = new Lupper({ apiKey: 'lupper_test', fetch: fetchMock as unknown as typeof fetch });
    await expect(lupper.webhooks.create({ name: 'ERP', url: 'https://example.com/hook', events: ['email.sent'] })).rejects.toMatchObject({
      name: 'LupperError',
      status: 403,
      code: 'FORBIDDEN',
      message: 'Free plan',
      requestId: 'req_1',
    } satisfies Partial<LupperError>);
  });

  it('verifies webhook signatures', () => {
    const lupper = new Lupper('lupper_test');
    const body = '{"id":"1"}';
    const header = lupper.webhooks.sign('whsec_test', Math.floor(Date.now() / 1000), body);
    expect(lupper.webhooks.verify(body, header, 'whsec_test')).toBe(true);
    expect(lupper.webhooks.verify('{"id":"2"}', header, 'whsec_test')).toBe(false);
  });

  it('rejects stale webhook signatures', () => {
    const lupper = new Lupper('lupper_test');
    const body = '{"id":"1"}';
    const header = lupper.webhooks.sign('whsec_test', 1_700_000_000, body);
    expect(lupper.webhooks.verify(body, header, 'whsec_test', { tolerance: 60 })).toBe(false);
  });
});
