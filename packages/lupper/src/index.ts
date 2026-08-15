import { LupperClient, type LupperClientOptions } from './client.js';
import { Emails } from './resources/emails.js';
import { Events } from './resources/events.js';
import { Orders, Products } from './resources/commerce.js';
import { Profiles } from './resources/profiles.js';
import { Segments } from './resources/segments.js';
import { Suppressions } from './resources/suppressions.js';
import { Webhooks } from './resources/webhooks.js';

export { LupperError } from './error.js';
export { WEBHOOK_EVENTS, type WebhookEvent } from './resources/webhooks.js';
export type { LupperClientOptions } from './client.js';
export type { IngestEventBody } from './resources/events.js';
export type { SendEmailBody } from './resources/emails.js';
export type { SuppressionBody } from './resources/suppressions.js';
export type { CreateWebhookBody } from './resources/webhooks.js';

export class Lupper {
  readonly profiles: Profiles;
  readonly events: Events;
  readonly emails: Emails;
  readonly orders: Orders;
  readonly products: Products;
  readonly segments: Segments;
  readonly suppressions: Suppressions;
  readonly webhooks: Webhooks;

  constructor(options: LupperClientOptions | string) {
    const client = new LupperClient(typeof options === 'string' ? { apiKey: options } : options);
    this.profiles = new Profiles(client);
    this.events = new Events(client);
    this.emails = new Emails(client);
    this.orders = new Orders(client);
    this.products = new Products(client);
    this.segments = new Segments(client);
    this.suppressions = new Suppressions(client);
    this.webhooks = new Webhooks(client);
  }
}

export default Lupper;
