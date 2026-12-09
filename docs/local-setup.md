# Local setup

## What runs where

| Service      | Address                 | Started by                                        |
| ------------ | ----------------------- | ------------------------------------------------- |
| Dashboard    | `http://localhost:5001` | `yarn dev`, or `docker compose up --build`        |
| API          | `http://localhost:5000` | `sms-gateway-nest-backend` (`yarn dev` or Docker) |
| Mock carrier | `http://localhost:5002` | `sms-gateway-nest-backend`                        |

Use one of `yarn dev` and `docker compose` at a time, since both use port 5001. The worker must run too, or messages stay `ACCEPTED`.

## Run with Docker

```bash
cp .env.example .env
docker compose up --build
```

The image is built with `VITE_API_URL` from `.env`. Change it, then run `docker compose up --build` again. The image serves the built app with `vite preview`, which is fine for local runs and demos.

## Run for development

```bash
nvm use
yarn install
cp .env.example .env
yarn dev
```

## CORS

The API allows requests only from its `WEB_ORIGIN`, which must match the dashboard's address exactly (`http://localhost:5001`).

## Watching a load run

Start the dashboard, then run `yarn load-test` in the backend. Pick ShopFast to watch the campaign drain, or Acme Bank to watch the OTPs. The counts and the list refresh once a second while the live feed shows each change.
