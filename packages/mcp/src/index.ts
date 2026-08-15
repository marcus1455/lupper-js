#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createLupperMcpServer } from './server.js';

const apiKey = process.env.LUPPER_API_KEY?.trim();
if (!apiKey) {
  console.error('LUPPER_API_KEY is required');
  process.exit(1);
}

const server = createLupperMcpServer({
  apiKey,
  baseUrl: process.env.LUPPER_BASE_URL,
});

const transport = new StdioServerTransport();
await server.connect(transport);
