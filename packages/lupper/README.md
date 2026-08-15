# lupper

TypeScript client for the [Lupper public API](https://docs.lupper.se).

```ts
import { Lupper } from 'lupper';

const lupper = new Lupper({ apiKey: process.env.LUPPER_API_KEY! });
await lupper.events.ingest({
  event_type: 'Viewed Product',
  email: 'jane@example.com',
});
```

Not on npm yet. From the monorepo root: `npm install && npm run build -w lupper`.

Webhook signatures: `lupper.webhooks.verify(payload, header, secret)`.
