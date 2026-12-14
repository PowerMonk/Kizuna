# Kizuna: current state and next steps

This document records what is implemented in the repository today, what remains a prototype, and a recommended order for the next implementation phase. It supplements `agents.md`; it does not replace the product decisions that are still open.

## Product direction

Kizuna is a multi-tenant loyalty and customer-retention platform for local businesses. The product is intended to have three connected experiences:

- **Business OS:** owners configure loyalty programs, branding, rewards, staff, promotions, and view activity.
- **Staff Terminal:** authorized staff identify a customer, record a qualifying visit or purchase, and eventually redeem rewards.
- **Customer Wallet:** customers manage memberships, points, rewards, and promotions across businesses in one mobile-friendly web experience.

The preferred long-term architecture remains a modular monolith with a shared user identity, business memberships/roles, PostgreSQL/Supabase, server-side authorization, and RLS. These are goals—not guarantees provided by the current UI.

## Implemented UI

| Route | Current purpose |
| --- | --- |
| `/` | Spanish public landing page with a colorful card hero, responsive bento “Cómo funciona” section, and multi-column footer. |
| `/negocio/configuracion-inicial/` | Seven-step owner onboarding demo. |
| `/negocio/` | Business dashboard preview with sample metrics, a visits chart, frequent customers, recent activity, and promotions. |
| `/negocio/promociones/` | Active, scheduled, and draft promotion preview. |
| `/negocio/promociones/nueva/` | Promotion-builder UI preview; save/publish is not connected. |
| `/staff/` | Camera QR scanner, manual numeric-code fallback, and customer-name confirmation. It is shown inside the business shell for the owner preview. |
| `/wallet/` | Customer wallet with colorful merchant-specific membership cards, QR identity, promotions, and a flip-to-promotions card detail view. |

### Onboarding demo

The wizard is blank for a new demo and contains these steps:

1. Business name and category, plus an optional primary-location name.
2. Select a theme preset (Cobalto, Bosque, Lavanda, or Arcilla), choose an accent, and optionally add a logo.
3. Choose **visits** or **spend-based points**. Item-quantity rewards are excluded from the initial flow.
4. Define the first reward.
5. Create the required first promotion from a simple template or custom copy.
6. The owner is the first person allowed to scan; a staff invite is optional.
7. Review and create the demo setup.

The draft is saved locally in the browser under `kizuna:demo:business-onboarding:v1`. The logo accepts PNG/JPG/WebP up to 1 MB, is displayed through a circular mask in the card preview, and is stored as a data URL in local storage. There is no interactive crop/pan editor yet. **Nothing is uploaded to server storage or written to Supabase.** `Reiniciar demo` clears this local draft. On completion, optional setup tasks can be checked off and disappear. The completion screen links to `/negocio/`, which currently displays the separate Café Olmo demo dashboard.

### Demo interactions and fixtures

- `src/data/mock-data.ts` contains typed fixtures for promotions, customers, recent activity, wallet memberships, and wallet offers. It is TypeScript data, not a JSON database.
- Several KPI and chart values are hard-coded in `src/pages/negocio/index.astro`; they are not derived from stored transactions.
- The wallet QR encodes the demo member token `KZ-MEMBER-1042`. The staff scanner maps it to Karol Cruz; manual codes `482193` and `208521` map to the two demo members.
- Camera scanning and manual lookup open a confirmation dialog. **Neither path awards points or writes a transaction.**
- The promotion pages show example content, not saved campaigns or actual campaign performance.

## Current technical state

- Astro static pages with Tailwind CSS v4 via `@tailwindcss/vite`; Bun scripts are defined in `package.json`.
- `qrcode` generates static wallet QR images. `qr-scanner` powers the staff camera workflow.
- Styling uses Tailwind utilities and shared design/animation tokens in `src/styles/global.css`.
- Client-side behavior is in external modules: `public/scripts/business-onboarding.js`, `public/scripts/landing-cards.js`, `public/scripts/wallet-memberships.js`, and `src/scripts/staff-scanner.ts`. Astro pages do not contain inline JavaScript bodies.
- There is currently **no `supabase/` directory, schema, migration, seed configuration, Supabase client, API route, auth flow, or server data layer** in this repository. The local Supabase environment on the developer’s machine has not been connected to the project.

## Not implemented yet

- Owner/customer authentication, sessions, global identity, account linking, and recovery.
- Businesses, memberships, locations, programs, rewards, promotions, customers, or loyalty accounts persisted in a database.
- Tenant-scoped server authorization, RLS policies, production role enforcement, or server-side validation. The owner shell is visible in the staff preview; production staff access must be restricted by auth and permissions.
- Backend loyalty calculations, an append-only transaction ledger, idempotency, atomic redemptions, reversal/audit records, or real transaction history.
- Real staff invitations, campaign scheduling/delivery, marketing consent, notifications, or customer discovery.
- Real logo upload/storage; the onboarding logo preview is browser-local only.
- New-business empty/loading/error views for real data. Current owner dashboard values are demo data and should not be shown as live activity for a newly created business.

## Remaining UI/UX work

- Test the onboarding wizard and logo editor across phone sizes, keyboard navigation, camera permission states, reduced-motion settings, and refresh/reset behavior.
- Define clear empty, loading, and retryable error states for a new business dashboard, customer/activity lists, promotions, and staff scan lookup.
- Replace demo metrics with explicit empty states for a new business while keeping the sample dashboard available as a design preview.
- Validate the first-promotion templates and required fields with actual local businesses.
- Refine logo editing after selecting storage: crop positioning, zoom, image limits, persisted branding, and recovery when upload fails.
- Review staff navigation after the role model exists so employees cannot access owner analytics merely by using a URL.

## Recommended implementation order

1. **Preserve demo fixtures, separate new-business state.** Keep the existing sample dashboard for preview; a new business starts with blank records and honest empty states. Avoid inserting Café Olmo or sample customers as if they were real tenants.
2. **Finalize the onboarding/data contract.** The current wizard captures name/category, theme/accent, a visits or spend rule, a reward, a first promotion, owner scan access, and an optional staff invite. Item-count rules remain deferred. The full paid amount including tips is intended for spend-based earning; remainder/rounding behavior still needs a decision.
3. **Create a minimal local Supabase schema after the contract is agreed.** Likely foundations: `businesses`, `business_members`, `locations`, `loyalty_programs`, `rewards`, `business_theme`, and `promotions`. Keep user identity global and business access in memberships. Add loyalty accounts, ledger entries, and redemptions before live transaction processing.
4. **Add tenant authorization with the schema.** Scope business-owned rows to their business and enforce membership access with RLS and server checks. Test cross-business reads and writes before connecting UI data. Frontend-selected business IDs or roles are never authority.
5. **Wire onboarding first, then business data in slices.** Save the owner’s setup to local Supabase; make the new-business dashboard load empty; then connect customer enrollment, server-side earning rules, staff transactions, rewards/redemptions, and promotions.
6. **Choose auth before production access.** The project direction prefers one global identity for customer/owner/staff relationships, but auth providers and account recovery are still open. Keep the current demo wizard post-auth for now; add real signup/session behavior once that decision is made.

The Supabase CLI supports versioned migrations and rebuilding a local database from migrations and configured seed data. Keep test/demo seeds separate from real onboarding records, and use local resets only when the local data may be discarded. See the [Supabase CLI migration workflow](https://github.com/supabase/cli/blob/develop/apps/cli/src/commands/skill/content/migrations.md) and [multi-tenant isolation guidance](https://github.com/supabase/supabase/blob/master/apps/kb/src/content/faqs/database/multi-tenant-isolation.mdx).
