# Architecture

## Folders

```
src/
  main.tsx                  # entry point
  app/                      # the app shell
    App.tsx                 # puts the providers, layout and dashboard together
    layout/                 # page layout and header
    providers/              # data fetching (TanStack Query) and theme setup
    store/                  # the Redux store
  features/
    dashboard/              # the one page of the app
      pages/                # the dashboard page
      components/           # cards, forms, filters, message detail
      api/                  # calls to the gateway API
      hooks/                # the live stream
      store/                # live feed state
      schemas/              # form rules (Zod)
      utils/                # CSV reading, idempotency key, status helpers
      types.ts              # types of the API data
    tenant/                 # the tenant picker
      components/           # the picker
      store/                # the chosen API key
  shared/                   # used by more than one feature
    api/                    # the Axios client
    components/ui/          # table, form fields, loading, empty and error states
    constants/              # the two seed tenants
    utils/                  # formatting
  theme/                    # Mantine theme and global CSS
```

- `shared/` never imports from `features/`, and features don't import each other. `app/` puts them together.
- A component used by one feature stays in that feature's `components/`.

## Requests

1. `shared/api/interceptor.ts` holds the Axios client. Its base URL is `VITE_API_URL`.
2. Every request gets the chosen tenant's key in `X-API-Key`. The store passes a getter to the client once, so the client doesn't import the store.
3. Errors use the API's shape: `message` is shown, and validation errors listed in `data` (for example `messages.1.to must be an E.164 phone number`) are shown under it.
4. Changing the tenant clears the query cache, so every card loads the new tenant's data.

## Live stream

`features/dashboard/hooks/useStatusStream.ts` runs once, in the layout.

1. It reads `GET /v1/stream` with `fetch`, since `EventSource` can't send the `X-API-Key` header, and splits the Server-Sent Events by blank lines.
2. `ready` marks the stream Live. Each `status` event (`uid`, `to`, `text`, `status`, `at`) goes to the live feed. The `stream` slice keeps one row per message: a new status replaces the row and moves it to the top, up to 50 messages.
3. Events are added to the live feed once per frame, not one store update each. The counts, the message list and an open message detail refetch at most once a second, so a load run doesn't flood the API or the browser.
4. When the stream drops, the badge shows Offline and it reconnects after 5 s. A new tenant starts a new stream.

## Sending

- **Single:** React Hook Form with a Zod schema that copies the API's rules. The quote is fetched 300 ms after typing stops.
- **Batch:** the CSV is parsed in the browser (quoted fields may hold commas). Rows with a missing field are listed before sending; the API checks every field again.
- **Idempotency:** each form keeps one `Idempotency-Key` until a send succeeds, so a double click or a retry after an error never sends twice. Changing a batch makes a new key.
