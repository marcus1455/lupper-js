import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Lupper, LupperError, type LupperClientOptions } from 'lupper';
import { z } from 'zod';

export const LUPPER_MCP_TOOL_NAMES = [
  'lupper_docs',
  'lupper_profiles',
  'lupper_events_ingest',
  'lupper_emails_send',
  'lupper_suppressions',
  'lupper_webhooks',
] as const;

const NOT_IN_PUBLIC_API =
  'Not in the public API: campaign blasts, SMS send, or creating automations/onsite campaigns. Use https://docs.lupper.se for the contract.';

function jsonResult(data: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(error: unknown) {
  const message =
    error instanceof LupperError
      ? `${error.code} (${error.status}): ${error.message}`
      : error instanceof Error
        ? error.message
        : String(error);
  return {
    isError: true,
    content: [{ type: 'text' as const, text: message }],
  };
}

export function createLupperMcpServer(options: LupperClientOptions) {
  const lupper = new Lupper(options);
  const server = new McpServer({
    name: 'lupper',
    version: '0.1.0',
  });

  server.registerTool(
    'lupper_docs',
    {
      description: `Where to find the Lupper public API contract. ${NOT_IN_PUBLIC_API}`,
    },
    async () =>
      jsonResult({
        openapi: 'https://docs.lupper.se/api/swagger',
        docs: 'https://docs.lupper.se',
        docs_en: 'https://docs.lupper.io',
        llms: 'https://docs.lupper.se/llms.txt',
        support: 'https://app.lupper.se/support?guide=api-and-webhooks',
        note: NOT_IN_PUBLIC_API,
      })
  );

  server.registerTool(
    'lupper_profiles',
    {
      description: `List, get, create, update, or GDPR-delete profiles. ${NOT_IN_PUBLIC_API}`,
      inputSchema: {
        action: z.enum(['list', 'get', 'create', 'update', 'delete']),
        id: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        q: z.string().optional(),
        first_name: z.string().optional(),
        last_name: z.string().optional(),
        limit: z.number().int().positive().max(1000).optional(),
        offset: z.number().int().min(0).optional(),
      },
    },
    async (args) => {
      try {
        if (args.action === 'list') {
          return jsonResult(
            await lupper.profiles.list({
              q: args.q,
              email: args.email,
              phone: args.phone,
              limit: args.limit,
              offset: args.offset,
            })
          );
        }
        if (args.action === 'get') {
          if (!args.id) throw new Error('id is required');
          return jsonResult(await lupper.profiles.get(args.id));
        }
        if (args.action === 'create') {
          return jsonResult(
            await lupper.profiles.create({
              email: args.email,
              phone: args.phone,
              first_name: args.first_name,
              last_name: args.last_name,
            })
          );
        }
        if (args.action === 'update') {
          if (!args.id) throw new Error('id is required');
          return jsonResult(
            await lupper.profiles.update(args.id, {
              email: args.email,
              phone: args.phone,
              first_name: args.first_name,
              last_name: args.last_name,
            })
          );
        }
        if (!args.id) throw new Error('id is required');
        return jsonResult(await lupper.profiles.delete(args.id));
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.registerTool(
    'lupper_events_ingest',
    {
      description: `Ingest a server-side event and optionally create the profile. ${NOT_IN_PUBLIC_API}`,
      inputSchema: {
        event_type: z.string(),
        profile_id: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        customer_id: z.string().optional(),
        unique_id: z.string().optional(),
        properties: z.record(z.unknown()).optional(),
      },
    },
    async (args) => {
      try {
        return jsonResult(await lupper.events.ingest(args));
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.registerTool(
    'lupper_emails_send',
    {
      description: `Send one email via a saved template or HTML/MJML. From must be a verified company domain. ${NOT_IN_PUBLIC_API}`,
      inputSchema: {
        to: z.string().optional(),
        profile_id: z.string().optional(),
        template_id: z.string().optional(),
        subject: z.string().optional(),
        html: z.string().optional(),
        mjml: z.string().optional(),
        type: z.enum(['transactional', 'marketing']).optional(),
      },
    },
    async (args) => {
      try {
        return jsonResult(await lupper.emails.send(args));
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.registerTool(
    'lupper_suppressions',
    {
      description: `List, add, or remove email/SMS marketing suppressions. ${NOT_IN_PUBLIC_API}`,
      inputSchema: {
        action: z.enum(['list', 'create', 'remove']),
        profile_id: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        channel: z.enum(['email', 'sms', 'all']).optional(),
        limit: z.number().int().positive().max(1000).optional(),
      },
    },
    async (args) => {
      try {
        if (args.action === 'list') {
          return jsonResult(await lupper.suppressions.list({ channel: args.channel, limit: args.limit }));
        }
        const body = {
          profile_id: args.profile_id,
          email: args.email,
          phone: args.phone,
          channel: args.channel,
        };
        if (args.action === 'create') return jsonResult(await lupper.suppressions.create(body));
        return jsonResult(await lupper.suppressions.remove(body));
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  server.registerTool(
    'lupper_webhooks',
    {
      description: `Manage outbound webhook endpoints (Lupper POSTs signed JSON to your HTTPS URL). Paid plan required. ${NOT_IN_PUBLIC_API}`,
      inputSchema: {
        action: z.enum(['list', 'get', 'create', 'update', 'delete']),
        id: z.string().optional(),
        name: z.string().optional(),
        url: z.string().url().optional(),
        events: z
          .array(
            z.enum([
              'profile.created',
              'profile.updated',
              'profile.deleted',
              'event.ingested',
              'email.sent',
              'suppression.created',
              'suppression.removed',
              'onsite.conversion',
            ])
          )
          .optional(),
        is_active: z.boolean().optional(),
      },
    },
    async (args) => {
      try {
        if (args.action === 'list') return jsonResult(await lupper.webhooks.list());
        if (args.action === 'get') {
          if (!args.id) throw new Error('id is required');
          return jsonResult(await lupper.webhooks.get(args.id));
        }
        if (args.action === 'create') {
          if (!args.name || !args.url || !args.events?.length) {
            throw new Error('name, url and events are required');
          }
          return jsonResult(
            await lupper.webhooks.create({ name: args.name, url: args.url, events: args.events })
          );
        }
        if (args.action === 'update') {
          if (!args.id) throw new Error('id is required');
          return jsonResult(
            await lupper.webhooks.update(args.id, {
              name: args.name,
              url: args.url,
              events: args.events,
              is_active: args.is_active,
            })
          );
        }
        if (!args.id) throw new Error('id is required');
        return jsonResult(await lupper.webhooks.delete(args.id));
      } catch (error) {
        return errorResult(error);
      }
    }
  );

  return server;
}
