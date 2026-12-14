# Kizuna: current state and next steps

This document records what is implemented in the repository today, what remains a prototype, and a recommended order for the next implementation phase. It supplements `agents.md`; it does not replace the open product decisions there.

## Product direction

Kizuna is a multi-tenant loyalty and customer-retention platform for local businesses. The intended product has three experiences:

- **Business OS:** owners configure a loyalty program, manage promotions, staff, customers, and activity.
- **Staff Terminal:** staff identify customers, record eligible visits/purchases, and eventually redeem rewards.
- **Customer Wallet:** customers keep loyalty memberships, progress, rewards, and promotions in one mobile-friendly web experience.

The preferred long-term architecture remains a modular monolith using a shared user identity, business memberships/roles, PostgreSQL/Supabase, server-side authorization, and RLS. These are product/architecture intentions, not implemented backend guarantees.

## What exists today

### Routes and UI

| Route | Current purpose |
| --- | --- |
| `/` | Spanish public landing page, colorful hero cards, responsive bento “Cómo funciona” section, and marketing footer. |
| `/negocio/configuracion-inicial/` | Seven-step business onboarding prototype. |
| `/negocio/` | Owner dashboard preview with sample metrics, a sample visits chart, frequent customers, recent activity, and promotions. |
| `/negocio/promociones/` | Sample active, scheduled, and draft promotions. |
| `/negocio/promociones/nueva/` | Promotion-builder UI preview; save/publish is not connected. |
| `/staff/` | Camera QR scanner, manual numeric-code fallback, and customer-name confirmation. It is rendered inside the business shell for the owner preview. |
| `/wallet/` | Customer wallet with colorful merchant-specific membership cards, QR identity, promotions, and card-flip detail view. |

### Onboarding prototype

The owner flow has seven steps:

1. Business name and category, with an optional primary-location name.
2. One of four starter themes (Cobalto, Bosque, Lavanda, Arcilla), an accent-color choice, and an optional logo.
3. One of two loyalty mechanics: visits or spend. Item-quantity rewards are deliberately absent from V1.
4. First reward.
5. Required first promotion, with starter templates.
6. Owner scanner access by default; optional staff-invite email.
7. Review and create the demo business.

The draft is saved in browser `localStorage` under `kizuna:demo:business-onboarding:v1`; **it does not create Supabase records**. “Reiniciar demo” clears that draft. After completion, an optional checklist hides each item when marked complete. A selected PNG/JPG/WebP logo up to 1 MB is previewed on the sample membership card and kept as a data URL in local browser storage; it is not uploaded to server storage.

The final action opens the existing dashboard preview, which still shows Café Olmo sample analytics. The new business draft is not yet connected to that dashboard’s data.

### Demo data and interactions

`src/data/mock-data.ts` contains typed fixtures for promotions, wallet memberships/offers, recent activity, and frequent customers. These are TypeScript fixtures rather than a JSON database. Several owner-dashboard KPI values and chart points are also currently hard-coded in `src/pages/negocio/index.astro`.

- The staff scanner uses `qr-scanner` and recognizes the demo QR token `KZ-MEMBER-1042`; the manual codes `482193` and `208521` are demo lookups. A successful lookup only opens a confirmation dialog—it does not award points or create a transaction.
- Wallet QR images are generated at build/render time from demo member tokens. The flipped membership card shows that business’s sample offers and progress.
- The promotion builder and dashboards display sample values; they do not save or calculate real campaigns, metrics, rewards, or balances.

### Current implementation stack

- Astro static pages with Tailwind CSS v4 through `@tailwindcss/vite`.
- Bun for installing and running the project.
- `qrcode` for static wallet QR generation and `qr-scanner` for the staff camera workflow.
- Tailwind utilities and shared tokens/animations in `src/styles/global.css`.
- Client behavior is isolated in external scripts: `public/scripts/business-onboarding.js`, `public/scripts/landing-cards.js`, `public/scripts/wallet-memberships.js`, and the bundled `src/scripts/staff-scanner.ts`. Astro page markup has no inline script bodies.

## What is not implemented

- No `supabase/` project configuration, migrations, schema, seed setup, Supabase client, or API routes currently exist in this repository. The local Supabase installation available on the developer’s machine is not yet connected to this codebase.
- No sign-up/sign-in, sessions, global identity, account linking, password recovery, or business membership records.
- No tenant isolation, RLS policies, server authorization, or production role enforcement. The staff preview currently uses the business shell; staff-only navigation must be restricted by authorization before production.
- No business, location, loyalty-program, theme, reward, promotion, customer, account, ledger, or redemption records are persisted to a database.
- No server-side points calculation, transaction ledger, idempotency, redemption atomicity, reversal/audit handling, or real transaction history.
- No real email invitation, promotion scheduling/delivery, marketing-consent handling, notification service, or customer discovery.
- No real logo upload/storage. The onboarding only stores a small image preview in this browser.
- The spending-point remainder/rounding rule still needs a decision before implementing real awards. The onboarding currently captures the spend threshold and points rate and states that total paid includes tips.

## UI/UX work still worth doing

- Review the onboarding on actual phone sizes and test every step’s validation, saved-draft recovery, reset, theme/accent selection, logo drag/drop, and completion checklist.
- Design true empty, loading, and error states for a newly created business. The current `/negocio/` metrics are deliberately demo data and should not be presented as live activity.
- Finish the real logo editor/upload experience when storage is selected: image validation, crop/preview, and persisted business branding.
- Validate first-promotion copy, campaign templates, eligibility, and duration with real businesses.
- Test wallet flip/QR modals and camera/manual scanning across mobile browsers, keyboard navigation, camera permission denial, and reduced-motion settings.
- Revisit the final onboarding step once authentication, launch/publish semantics, and location requirements are decided.

## Recommended implementation order

1. **Keep demo fixtures separate.** Preserve `src/data/mock-data.ts` for UI previews/tests. A new business should receive an empty business state, not seeded fake transactions or customers. Refactor the owner dashboard to consume a data object so demo, empty, loading, and populated states are explicit.
2. **Confirm the onboarding contract.** Required fields are business name, theme, one loyalty type, its rule, first reward, and one first promotion. The owner is the first scanner; staff invitations and extra locations can remain optional. Keep the two V1 mechanics (visits and spend) and defer item-count rules until itemized sales are available.
3. **Create only the local database foundation needed for onboarding.** Start versioned migrations after the form/data contract is agreed: likely `businesses`, `business_members`, `locations`, `loyalty_programs`, `rewards`, `business_theme`, and `promotions`. Keep users global and represent owner/staff relationships as business memberships. Add transaction/account/ledger/redemption tables before wiring real point awards and redemptions—not as arbitrary onboarding extras.
4. **Add tenant authorization with the schema.** Business-owned rows must be scoped by business membership and protected with RLS; the browser must not choose a tenant or role it is allowed to access. Test cross-business reads/writes before connecting the dashboard or staff UI.
5. **Replace demo persistence in small slices.** First save onboarding to the local Supabase instance; then load a new business’s empty dashboard; then connect customer enrollment, server-side earning rules, staff transactions, rewards/redemptions, and promotions. Keep any local/demo seed data separate from real onboarding records.
6. **Choose authentication before production access.** The product direction prefers one global identity across customer/owner/staff relationships, but providers and account recovery are still open. Server-side role checks must precede exposing owner or staff pages.

The Supabase CLI supports a migration-first local workflow (`migration new`, apply/reset locally, test, then push only when explicitly ready). Local `db reset` rebuilds from migrations and configured seed data, so keep demo seeds isolated and never treat them as new customer businesses. See the [Supabase CLI migration workflow](https://github.com/supabase/cli/blob/develop/apps/cli/src/commands/skill/content/migrations.md) and [multi-tenant isolation guidance](https://github.com/supabase/supabase/blob/master/apps/kb/src/content/faqs/database/multi-tenant-isolation.mdx).

## Decisions to confirm before real point calculation

- **Spending remainder:** the full paid amount, including tips, is intended to count. Should an incomplete `$X → Y points` block round down per transaction, or should leftover spend carry to the next visit? Recommend a simple per-transaction rule for V1 unless merchants strongly value carry-over.
- **Location:** the demo accepts an optional primary-location name. Before migrations, decide whether one primary physical location is required at launch; the product direction prefers shared loyalty programs across locations by default.
- **Promotion launch:** onboarding currently requires one first promotion, separate from the earned loyalty reward. Confirm what minimum fields/validity are needed before a promotion can go live.
