# Tent — Frontend PRD

## What
Tent is a Splitwise-style expense-splitting mobile app with a camping/outdoors metaphor. Every UI concept is themed: Groups → Tents, Members → Tentmates, "You owe" → Camp debt, Settle → "Clear the campsite".

## Tech stack (implemented)
- Expo SDK 54 + Expo Router v6 (file-based routing)
- React Native + React Native Web (single codebase, mobile + PWA)
- TanStack Query v5 (server state, 5min staleTime, 30min gcTime)
- Zustand + `expo-secure-store` (auth) / AsyncStorage (web) — persisted
- React Hook Form + Zod (forms + validation)
- Axios (normalized error envelope)
- Reanimated 3 (sheet springs, FAB entrance, shimmer skeletons)
- react-native-gesture-handler (custom bottom sheet with drag-to-dismiss)
- react-native-svg (all icons + donut/bar charts — no emoji icons)
- date-fns, expo-haptics, @react-native-community/netinfo
- expo-camera / expo-sharing (receipt capture stub, share settle link)

## Backend
Remote backend at `https://tent-backend-569154582043.asia-south1.run.app/api/v1`. Fully documented in `/app/api_gaps.md`.

## Routes
| Path | Purpose |
|---|---|
| `/(auth)/login` | Email+password, Google stub |
| `/(auth)/register` | Name, email, password (with strength meter) |
| `/(auth)/verify-otp` | 6-digit box with resend cooldown |
| `/(auth)/forgot-password` | Temp-password email flow |
| `/(tabs)/` | **Home** — greeting, net balance pill, Camp log (activity feed) |
| `/(tabs)/tents` | Your tents list + Pitch-a-tent sheet |
| `/(tabs)/balances` | Cross-tent balances + Simplify-debts toggle |
| `/(tabs)/settings` | Profile, password, theme, export (stubs) |
| `/tent/[id]/` | Tent detail — expenses, quick actions, settle hint, FAB |
| `/tent/[id]/settle` | Clear the campsite — settle plan with share-link |
| `/tent/[id]/insights` | Trail map — donut + 6-month bars + top spender |
| `/tent/[id]/members` | Invite / remove tentmates |
| `/expense/[id]` | Expense detail + (stub) edit/delete |

## Key design decisions
- **Vocabulary** — `src/utils/vocabulary.ts` is single source for all user-facing strings in the Tent world.
- **Custom SVG icon set** — no emoji anywhere in UI. 14 icons incl. category-specific (Mess tent, Trail, Base camp, Lantern, Fuel stop...).
- **Amount arithmetic in integer paise** — avoids float drift across splits; only converted to rupees at I/O boundary.
- **Responsive nav** — Tabs on mobile (< 1024px), Sidebar on desktop web, same route tree.
- **Optimistic UI** — mutations invalidate TanStack cache; offline mutations queued via AsyncStorage (`src/utils/offlineQueue.ts`).
- **Auth token gap** — spec-noted. Client passes `user.id` as query param; TODO in code for future JWT.

## Differentiators shipped
1. Smart split suggestion (historical ratio between two users in same category, ≥3 past tx)
2. Insights dashboard (donut + M-o-M bars, all client-side)
3. Share-settle link via Expo Share
4. Offline banner + NetInfo
5. Smart category auto-suggest from description keywords
6. Debt simplification (cross-group minimum payments)
7. Receipt button (capture stub, backend field missing → see api_gaps)
8. CSV import (stub — UI toast)

## What's stubbed (backend-blocked)
- Edit / delete transaction → shows "coming soon" toast (no PUT/DELETE endpoint)
- Archive / pack-up tent → swipe action disabled
- Multi-currency → default ₹ only
- Persistent receipts → captured but not stored
- Push notifications → permission toggle only
- CSV import → UI only
- Google OAuth → button shows "coming soon"

## Business angle
Tent's moat vs Splitwise is emotional, not functional: warm voice ("All squared away 🏕️") + fast Tent-It gesture + client-side insights. The app could layer a subscription ("Tent Pro" at ₹99/mo) later: recurring expenses, unlimited tents, multi-currency, OCR receipts — once the backend ships those fields.
