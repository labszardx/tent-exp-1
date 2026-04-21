# Tent — Frontend PRD (MVP 1)

## Product
Tent is an expense-splitting PWA with a campfire/camping vocabulary theme. Built as a React SPA targeting the backend at `https://tent-backend-569154582043.asia-south1.run.app/api/v1`.

## Tech Stack
- React 18 + React Router v7
- TailwindCSS 3 + shadcn/ui primitives
- Zustand v5 (auth + UI state, localStorage persisted)
- @tanstack/react-query v5 (server state, 5min staleTime)
- Framer Motion (page transitions, drawer, FAB entrance)
- Axios (API client with 2x retry on 5xx)
- Recharts (PieChart, BarChart for insights)
- Vaul (bottom sheet drawer component)
- date-fns (formatting)
- react-intersection-observer (infinite scroll)

## Design System
- **Theme**: Dark campfire (default) + Light mode via next-themes
- **Primary**: Indigo (#6366f1 / hsl 239 84% 67%)
- **Positive**: Emerald (#10b981)
- **Negative**: Rose (#f43f5e)
- **Surfaces**: Warm dark stone (20 8% 5%, 30 8% 8%, etc.)
- **Typography**: Space Grotesk (headings) + Inter (body), font-tabular for all amounts
- **Tokens**: All in HSL format in index.css

## Screens Built
1. **Auth**: Login, Register (with password strength meter), VerifyOTP (6-digit auto-advance), ForgotPassword
2. **Home**: Activity feed (grouped by date), balance summary card, infinite scroll, "Camp log" branding
3. **Tents List**: TentCard grid with colored balances, "Pitch a tent" action
4. **New Tent**: 2-step form (name → invite members with email validation)
5. **Tent Detail**: Header, action chips (Tent it/Clear/Tentmates/Trail map), expense list by month, sticky settle bar
6. **Add Expense Drawer**: Custom numpad, auto-category detection, split methods (Equal/Shares/Percent/Exact)
7. **Settle Up**: Settlement plan, payment recording, shareable link
8. **Trail Map**: Stats cards, donut chart (category), bar chart (monthly trend), settled progress bar
9. **Balances**: Global net, per-tent cards, "Simplify debts" toggle (greedy algorithm)
10. **Settings**: Profile edit, password change, theme switcher, notifications, CSV import, logout, delete account

## Key Architecture
- **Vocabulary**: All UI copy via `VOCAB.*` and `COPY.*` from `src/theme/vocabulary.js`
- **Mock data fallback**: `src/utils/mockData.js` used when API returns empty (demo mode)
- **Demo login**: "Try demo without signing up" on Login page bypasses API
- **Responsive**: Bottom nav (mobile) ↔ Sidebar (desktop ≥1024px) via single AppShell
- **Amount handling**: MOCK data in rupees; ExpenseCard/TrailMap display without /100 division
- **API gaps**: Documented in `/app/frontend/api_gaps.md`

## Known Issues / TODOs
- Amount handling inconsistency: mock data uses rupees, real API may use paise — needs reconciliation when integrating real data
- No auth token in backend spec — using userId as query param per api_gaps.md
- No edit/delete transactions (API gap)
- Notifications toggle is a stub (Expo push for native)
- CSV import parses file but bulk import POST not implemented
- `api_gaps.md` documents all 8 critical and 5 minor gaps
