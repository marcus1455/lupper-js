import type { LupperClient } from '../client.js';

export type IngestEventBody = {
  event_type: string;
  profile_id?: string;
  email?: string;
  phone?: string;
  customer_id?: string;
  unique_id?: string;
  event_id?: string;
  timestamp?: string;
  page_url?: string;
  properties?: Record<string, unknown>;
};

export type ListEventsQuery = {
  event_type?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
};

export class Events {
  constructor(private readonly client: LupperClient) {}

  list(query: ListEventsQuery = {}) {
    return this.client.request('GET', '/api/v1/events', { query });
  }

  ingest(body: IngestEventBody) {
    return this.client.request('POST', '/api/v1/events', { body });
  }
}
