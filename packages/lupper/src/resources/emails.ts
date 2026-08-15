import type { LupperClient } from '../client.js';

export type SendEmailBody = {
  to?: string;
  profile_id?: string;
  subject?: string;
  template_id?: string;
  mjml?: string;
  html?: string;
  text?: string;
  type?: 'transactional' | 'marketing';
  from?: string;
  from_name?: string;
  reply_to?: string;
  preheader?: string;
  locale?: string;
  order_id?: string;
  variables?: Record<string, string>;
};

export class Emails {
  constructor(private readonly client: LupperClient) {}

  send(body: SendEmailBody) {
    return this.client.request('POST', '/api/v1/emails', { body });
  }
}
