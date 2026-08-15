import type { LupperClient } from '../client.js';

export type SuppressionChannel = 'email' | 'sms' | 'all';

export type SuppressionBody = {
  profile_id?: string;
  email?: string;
  phone?: string;
  channel?: SuppressionChannel;
};

export class Suppressions {
  constructor(private readonly client: LupperClient) {}

  list(query: { channel?: SuppressionChannel; limit?: number; offset?: number } = {}) {
    return this.client.request('GET', '/api/v1/suppressions', { query });
  }

  create(body: SuppressionBody) {
    return this.client.request('POST', '/api/v1/suppressions', { body });
  }

  remove(body: SuppressionBody) {
    return this.client.request('DELETE', '/api/v1/suppressions', { body });
  }
}
