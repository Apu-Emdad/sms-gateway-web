# SMS Gateway Dashboard (React + NestJS API)

[![CI](https://github.com/Apu-Emdad/sms-gateway-react-nest/actions/workflows/ci.yml/badge.svg)](https://github.com/Apu-Emdad/sms-gateway-react-nest/actions/workflows/ci.yml)

An internal dashboard for the SMS gateway. It runs against the NestJS API in [sms-gateway-nest-backend](https://github.com/Apu-Emdad/sms-gateway-nest-backend), so field names are camelCase, as that API returns them. Built from [react-starter-pack](https://github.com/Apu-Emdad/react-starter-pack).

## Features

One page, with these cards:

| Card           | API                                            | What it does                                                                                                                                                         |
| -------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Counts         | `GET /v1/balance`                              | The tenant's balance and a count of messages in each of the 7 statuses                                                                                               |
| Send: Single   | `POST /v1/messages/quote`, `POST /v1/messages` | Encoding, units, segments and price update while you type. An `Idempotency-Key` is sent, so a double click sends once                                                |
| Send: Batch    | `POST /v1/messages/batch`                      | Up to 1,000 rows from a CSV file or pasted text (`to, from, text, client_ref`). All or nothing                                                                       |
| Messages       | `GET /v1/messages`                             | Filters for status, client ref and created date, with paging                                                                                                         |
| Message detail | `GET /v1/messages/{uid}`                       | A modal with the full event history of the message picked in the list or the live feed                                                                               |
| Live updates   | `GET /v1/stream`                               | The latest status of each message as it changes (Server-Sent Events): ID, to, text, status and last update. Changes also refresh the counts, the list and the detail |
| Webhook        | `GET /v1/balance`, `PUT /v1/callback-url`      | Shows the saved callback URL and whether webhooks are on; save a URL or turn them off. When off, the field holds the mock carrier's receiver                         |

- **Tenant picker:** every API call needs a tenant's `X-API-Key`. The header picker holds the two seed tenants and remembers the choice. The API only returns the caller's own data, so the picker is also the tenant filter.
- **Live badge:** the header shows Live, Connecting or Offline for the stream. A dropped stream reconnects after 5 s.
- **States:** every card has a loading, an empty and an error state.
- **Light and dark mode.**

## Tech stack

| Area         | Tools                                            |
| ------------ | ------------------------------------------------ |
| Build        | Vite, TypeScript, Node.js 24                     |
| UI           | React 19, Mantine, Tabler Icons                  |
| Server data  | TanStack Query, Axios                            |
| Client state | Redux Toolkit (tenant, live stream)              |
| Forms        | React Hook Form, Zod                             |
| Tooling      | Yarn 4, oxlint, Prettier, GitHub Actions, Docker |

## Run it

Start the backend first (API on `http://localhost:5000`, worker and mock carrier). See its README. Its `WEB_ORIGIN` must be `http://localhost:5001` (the default), or the browser blocks the requests.

**With Docker:**

```bash
cp .env.example .env
docker compose up --build
```

**For development:**

```bash
nvm use
corepack enable
yarn install
cp .env.example .env
yarn dev
```

Open `http://localhost:5001`. More detail is in [docs/local-setup.md](docs/local-setup.md).

## Scripts

| Command             | What it does                      |
| ------------------- | --------------------------------- |
| `yarn dev`          | Start the dev server on port 5001 |
| `yarn build`        | Build the app into `dist/`        |
| `yarn preview`      | Serve the built app on port 4173  |
| `yarn lint`         | Run oxlint                        |
| `yarn typecheck`    | Type-check the project            |
| `yarn format`       | Format the code with Prettier     |
| `yarn format:check` | Check the formatting              |

## Notes

- **No tests:** the frontend has no automated tests on purpose. The backend has the test suite.
- **Batch price:** the API has no batch quote, so the total price shows after the batch is accepted.

More about the code layout is in [docs/architecture.md](docs/architecture.md).
