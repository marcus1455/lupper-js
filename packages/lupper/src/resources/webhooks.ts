import type { LupperClient } from '../client.js';
import { signWebhookPayload, verifyWebhookSignature } from '../webhooks/verify.js';

export const WEBHOOK_EVENTS = [
  'profile.created',
  'profile.updated',
  'profile.deleted',
  'event.ingested',
  'email.sent',
  'suppression.created',
  'suppression.removed',
  'onsite.conversion',
] as const;

export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];

export type CreateWebhookBody = {
  name: string;
  url: string;
  events: WebhookEvent[];
  is_active?: boolean;
};

export type UpdateWebhookBody = {
  name?: string;
  url?: string;
  events?: WebhookEvent[];
  is_active?: boolean;
};

export class Webhooks {
  constructor(private readonly client: LupperClient) {}

  list() {
    return this.client.request('GET', '/api/v1/webhook-endpoints');
  }

  get(id: string) {
    return this.client.request('GET', `/api/v1/webhook-endpoints/${encodeURIComponent(id)}`);
  }

  create(body: CreateWebhookBody) {
    return this.client.request('POST', '/api/v1/webhook-endpoints', { body });
  }

  update(id: string, body: UpdateWebhookBody) {
    return this.client.request('PATCH', `/api/v1/webhook-endpoints/${encodeURIComponent(id)}`, {
      body,
    });
  }

  delete(id: string) {
    return this.client.request('DELETE', `/api/v1/webhook-endpoints/${encodeURIComponent(id)}`);
  }

  verify(payload: string, signatureHeader: string, secret: string, options?: { tolerance?: number }) {
    return verifyWebhookSignature(payload, signatureHeader, secret, options);
  }

  sign(secret: string, timestamp: number, body: string) {
    return signWebhookPayload(secret, timestamp, body);
  }
}
