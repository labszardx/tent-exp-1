# Tent API Gaps — v1

## Critical
- **No auth token mechanism documented**: Login returns a `User` object with no token field.
  No `Authorization` header in spec. Client stores full `User` in localStorage + sessionStorage
  and passes `user.id` as `userId`/`requesterId` query params. Backend must clarify if
  a Bearer token or cookie session is intended.
- **No transaction update/delete endpoint**: `POST /transactions` creates; `GET` reads;
  no `PUT` or `DELETE`. Edit and delete expense are core flows — blocked until backend ships.
- **No friends/direct-split concept**: All expenses must belong to a group. Workaround:
  implicit 2-person groups. Backend should expose a first-class friends API.
- **No user search endpoint**: Member add requires exact email via `POST /auth/validateUser`.
  No search-by-name. Onboarding is email-only.
- **`GET /transactions/group/{groupId}` is not paginated**: Returns unbounded array.
  Will cause performance issues in large groups.
- **No multi-currency fields on Transaction**: No `currency` or `exchangeRate`.
  Multi-currency UI will be built but writes are blocked.
- **No receipt/attachment field on Transaction**: Receipt OCR cannot persist URLs
  until backend adds `receiptUrl`.
- **No recurring expense support**: No `recurrence` field on Transaction schema.

## Minor
- `PUT /auth/temporaryPassword` should semantically be POST.
- `GET /groups` uses query param `userId` instead of path param — inconsistent with REST.
- `Activity.targetId` semantics undocumented — assumed to be transaction or group ID.
- No WebSocket/SSE endpoint — real-time sync implemented via polling (5s interval).
- `operationId` collision: `getUserById` used for both GET and PUT operations.
