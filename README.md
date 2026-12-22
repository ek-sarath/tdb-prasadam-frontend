# Prasadam pre-order

A web app for ordering temple prasadam in advance and collecting it at a temple counter on a chosen date.

Built with React, TypeScript (strict mode), Vite and Tailwind CSS. There is no backend: `src/api/` is a mock API that keeps its data in memory, so new orders and cancellations reset on refresh.

## Run the app

Requires Node.js 22.22.0 or later.

```bash
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

### Mock API failures

Each call takes 200 to 1000 ms and fails 10% of the time. To change the failure rate, create `.env.local` with a value from 0 to 1 and restart the dev server:

```
VITE_API_FAILURE_RATE=0.5
```

## Checks

```bash
npm test
npm run lint
npm run build
```

## Pull requests

None yet.
