# @lupper/mcp

stdio MCP server for the Lupper public API. Wraps the `lupper` SDK.

Not on npm yet. Do not use `npx @lupper/mcp` until this package is published.

## Run from this repo

From the monorepo root:

```bash
npm install
npm run build
```

Then point Cursor (or Claude Code) at the built entry:

```json
{
  "mcpServers": {
    "lupper": {
      "command": "node",
      "args": ["C:/absolute/path/to/lupper-js/packages/mcp/dist/index.js"],
      "env": {
        "LUPPER_API_KEY": "lupper_..."
      }
    }
  }
}
```

`LUPPER_API_KEY` is required. Optional: `LUPPER_BASE_URL`.
