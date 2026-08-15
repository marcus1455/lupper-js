import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createLupperMcpServer, LUPPER_MCP_TOOL_NAMES } from './server.js';

describe('createLupperMcpServer', () => {
  it('exposes the public API tools', () => {
    expect(createLupperMcpServer({ apiKey: 'lupper_test' })).toBeTruthy();
    expect([...LUPPER_MCP_TOOL_NAMES]).toEqual([
      'lupper_docs',
      'lupper_profiles',
      'lupper_events_ingest',
      'lupper_emails_send',
      'lupper_suppressions',
      'lupper_webhooks',
    ]);
  });

  it('depends on the workspace SDK by semver, not a file: path', () => {
    const pkg = JSON.parse(
      readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../package.json'), 'utf8')
    ) as { dependencies: Record<string, string> };
    expect(pkg.dependencies.lupper).toMatch(/^\^?\d/);
    expect(pkg.dependencies.lupper).not.toMatch(/^file:/);
  });
});
