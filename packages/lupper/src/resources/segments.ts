import type { LupperClient } from '../client.js';

export type CreateSegmentBody = {
  name: string;
  description?: string;
  segment_key?: string;
  type?: 'dynamic' | 'static';
  rule_definition?: Record<string, unknown>;
};

export class Segments {
  constructor(private readonly client: LupperClient) {}

  list() {
    return this.client.request('GET', '/api/v1/segments');
  }

  get(key: string) {
    return this.client.request('GET', `/api/v1/segments/${encodeURIComponent(key)}`);
  }

  create(body: CreateSegmentBody) {
    return this.client.request('POST', '/api/v1/segments', { body });
  }

  delete(key: string) {
    return this.client.request('DELETE', `/api/v1/segments/${encodeURIComponent(key)}`);
  }

  listProfiles(key: string, query: { limit?: number } = {}) {
    return this.client.request('GET', `/api/v1/segments/${encodeURIComponent(key)}/profiles`, {
      query,
    });
  }

  addProfiles(key: string, profile_ids: string[]) {
    return this.client.request('POST', `/api/v1/segments/${encodeURIComponent(key)}/profiles`, {
      body: { profile_ids },
    });
  }

  removeProfiles(key: string, profile_ids: string[]) {
    return this.client.request('DELETE', `/api/v1/segments/${encodeURIComponent(key)}/profiles`, {
      body: { profile_ids },
    });
  }
}
