import type { LupperClient } from '../client.js';

export type ListProfilesQuery = {
  limit?: number;
  offset?: number;
  q?: string;
  email?: string;
  phone?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
};

export type CreateProfileBody = {
  email?: string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  customer_id?: string;
  [key: string]: unknown;
};

export class Profiles {
  constructor(private readonly client: LupperClient) {}

  list(query: ListProfilesQuery = {}) {
    return this.client.request('GET', '/api/v1/profiles', { query });
  }

  get(id: string) {
    return this.client.request('GET', `/api/v1/profiles/${encodeURIComponent(id)}`);
  }

  create(body: CreateProfileBody) {
    return this.client.request('POST', '/api/v1/profiles', { body });
  }

  update(id: string, body: CreateProfileBody) {
    return this.client.request('PUT', `/api/v1/profiles/${encodeURIComponent(id)}`, { body });
  }

  delete(id: string) {
    return this.client.request('DELETE', `/api/v1/profiles/${encodeURIComponent(id)}`);
  }
}
