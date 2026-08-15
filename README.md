# lupper-js

Official TypeScript SDK (`lupper`) and stdio MCP server (`@lupper/mcp`) for the [Lupper public API](https://docs.lupper.se).

This is a separate repo from the Lupper CDP app so npm publishing is not mixed with product deploys.

**Not on npm yet.** Do not run `npx @lupper/mcp` until the packages are published. Until then, build from this repo.

## Packages

| Package | Role |
| --- | --- |
| [`lupper`](./packages/lupper) | HTTP client. No runtime dependencies. |
| [`@lupper/mcp`](./packages/mcp) | MCP tools wrapping the SDK. Depends on `lupper` via the workspace (publishable semver, not `file:`). |

## Setup

```bash
npm install
npm test
npm run build
```

CI builds `dist/` before tests that import the compiled SDK. Each package owns its TypeScript and Vitest dependencies.

## MCP from source (Cursor / Claude)

After `npm run build`:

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

Optional: `LUPPER_BASE_URL` (defaults to `https://app.lupper.se`).

## Publish (later)

From this repo, after CI is green:

```bash
npm publish -w lupper --access public
npm publish -w @lupper/mcp --access public
```

`@lupper/mcp` depends on `lupper@^0.1.0`, not a local `file:` path.
