# AGENTS.md

# Project Overview & Engineering Guidelines

> **Project status:** Early concept / pre-MVP  
> **Document purpose:** Provide context, product direction, architectural principles, constraints, and open questions to AI coding agents and contributors.  
> **Important:** This project is still evolving. Not every product or technical decision has been finalized. Do not treat proposals in this document as immutable specifications.

---

# 1. Project Vision

We are building a **digital loyalty and customer-retention platform** designed to connect local businesses with their customers.

The platform aims to make loyalty programs accessible to businesses of different sizes and industries, while providing customers with a unified place to manage all their loyalty memberships, points, rewards, and promotions.

The central idea is simple:

- Businesses get tools to attract customers, encourage repeat visits, and understand customer behavior.
- Customers get a convenient, unified digital wallet for all participating businesses.
- The platform handles the infrastructure, authentication, loyalty logic, transactions, and customer relationships.

This should not become just another digital stamp-card application.

The long-term vision is to build a platform that helps businesses **understand and retain their customers**, rather than simply count visits or distribute discounts.

## 1.1 Target Businesses

The platform should be flexible enough to support different types of businesses, including:

- Restaurants and cafés.
- Barbershops.
- Nail studios and beauty salons.
- Tattoo studios.
- Retail stores.
- Other local service businesses.

Different industries have different customer-retention patterns. The product should accommodate these differences through configurable loyalty programs, templates, and business-specific settings.

We should avoid building a separate application or custom implementation for every business.

The goal is one platform with configurable experiences.

---

# 2. Core Product Experiences

The platform is expected to have three main interfaces.

These are different experiences within the same ecosystem, not necessarily separate applications or backend services.

## 2.1 Business OS

The Business OS is the business-facing administration interface.

Its purpose is to allow business owners and authorized employees to manage their loyalty programs.

Potential functionality:

- Business registration and onboarding.
- Business profile and branding customization.
- Loyalty program creation and configuration.
- Customer management.
- Employee management and permissions.
- Rewards and redemption management.
- Transaction history.
- Campaign and promotion management.
- Basic customer-retention analytics.
- Multi-location management.

The experience should prioritize simplicity.

Many target business owners will not be particularly technical. They should be able to configure a basic loyalty program without needing to understand complicated software or marketing terminology.

A guided onboarding process is preferred.

## 2.2 Staff Terminal

The Staff Terminal is an operational interface for employees.

It should be optimized for speed and simplicity, particularly on mobile devices.

Potential functionality:

- Scan a customer's loyalty QR code.
- Register purchases or qualifying services.
- Award points according to the business's loyalty rules.
- Process reward redemptions.
- Generate temporary transaction QR codes if that workflow is implemented.
- View recent transactions.
- Identify the employee responsible for each operation.

The Staff Terminal should not expose the full Business OS.

Employees should only have access to the operations and information required for their assigned role.

The goal is to make a transaction take only a few seconds.

## 2.3 Customer Wallet

The Customer Wallet is the consumer-facing experience.

A customer should be able to manage loyalty programs from multiple businesses through a single account.

Potential functionality:

- View all joined loyalty programs.
- See points, stamps, visits, and progress.
- View available rewards.
- Access a personal QR code for identification.
- View transaction history.
- Discover promotions and participating businesses.
- Manage account and authentication methods.

**A customer must not need to install a native application to use the platform.**

The initial experience should be web-based and mobile-friendly, with PWA capabilities considered.

A native mobile application may be explored later if user demand justifies it.

---

# 3. Product Principles

These principles should guide implementation decisions.

## 3.1 One Account, Multiple Relationships

A person should have one global identity within the platform.

That identity can have multiple relationships:

- Customer of one or more businesses.
- Employee of a business.
- Manager of a business.
- Owner of a business.

A person may simultaneously be a customer and a business owner.

Do not create separate authentication systems or user identities for customers and business owners.

Roles and permissions should determine which parts of the platform a user can access.

## 3.2 Universal Customer Wallet

A customer should not need a separate account for every participating business.

For example:

A customer might have:

- 150 points at Café Aurora.
- 80 points at Barbería El Patrón.
- 240 points at Sushi House.

All these loyalty accounts belong to the same global user identity.

However, each business maintains its own loyalty rules, balances, rewards, and transaction history.

## 3.3 Business Independence

Each business should be able to customize its loyalty program.

This includes:

- Business name and logo.
- Primary and secondary colors.
- Card appearance.
- Reward descriptions.
- Loyalty rules.
- Promotions.
- Program-specific messaging.

A customer should be able to recognize each business's identity inside the universal wallet.

The platform should use configurable themes and data-driven rendering rather than separate frontend implementations for every business.

## 3.4 Simplicity Over Feature Count

Do not build complicated features simply because they are technically interesting.

Prioritize:

1. A business can create a loyalty program.
2. A customer can join that program.
3. A business can register a valid transaction.
4. The customer receives the correct points or stamps.
5. The customer can redeem a reward.
6. The business can understand basic customer activity.

Everything else is secondary until the core experience works reliably.

---

# 4. Multi-Tenant Architecture

The platform is expected to follow a multi-tenant architecture.

A tenant represents a business or organization using the platform.

Multiple businesses share the same application infrastructure and database, while their data remains logically isolated.

Example:

```text
Platform
│
├── Café Aurora (Tenant A)
│   ├── Locations
│   ├── Employees
│   ├── Customers
│   ├── Loyalty Programs
│   └── Transactions
│
├── Barbería El Patrón (Tenant B)
│   ├── Locations
│   ├── Employees
│   ├── Customers
│   ├── Loyalty Programs
│   └── Transactions
│
└── Nails Studio (Tenant C)
    ├── Locations
    ├── Employees
    ├── Customers
    ├── Loyalty Programs
    └── Transactions
```

Businesses must never be able to access another business's private data without explicit authorization.

## 4.1 Important Architectural Distinction

Multi-tenancy does NOT imply microservices.

The initial architecture should favor a **modular monolith**.

A single backend application can expose different API endpoints for:

- Business OS.
- Staff Terminal.
- Customer Wallet.

These interfaces share business logic and infrastructure.

Do not introduce independent backend services, distributed systems, or unnecessary deployment complexity without a concrete reason.

## 4.2 Proposed Domain Structure

The following domains are conceptual and may evolve:

- Authentication and identity.
- Users.
- Businesses.
- Business memberships and roles.
- Locations.
- Customers.
- Loyalty programs.
- Loyalty rules.
- Loyalty accounts.
- Transactions.
- Rewards.
- Redemptions.
- Campaigns.
- Notifications.

## 4.3 Business vs. Location

A business and a physical location are not necessarily the same entity.

A business may own multiple locations.

For example:

```text
Business: Café Aurora
│
├── Location: Downtown
├── Location: Plaza Ágora
└── Location: La Quinta
```

An important product decision remains open:

Should loyalty programs be shared across all locations by default, or should businesses be allowed to create different programs for each location?

The initial preference is to support a shared program across locations, while preserving the possibility of location-specific configuration in the future.

Do not hardcode assumptions that prevent multi-location support.

---

# 5. Authentication and Identity

Authentication should be convenient for consumers without sacrificing reasonable security.

Traditional passwords should not be mandatory for customers.

The preferred direction is passwordless or social authentication.

## 5.1 Potential Authentication Providers

Options under consideration:

- Google OAuth.
- Apple OAuth.
- Email OTP.
- Email magic links.
- Passkeys.
- Phone OTP.

The initial implementation should favor a small number of reliable authentication methods.

Google and email OTP/magic links are strong candidates for the first iteration. Apple authentication should also be considered, particularly for iOS users.

Passkeys are an interesting future option.

Do not implement every provider simultaneously without evaluating complexity, costs, and user experience.

## 5.2 Identity Linking

A user should be able to associate multiple authentication methods with one global account.

For example:

```text
User: Juan
│
├── Google identity
├── Apple identity
├── Verified email
└── Verified phone (optional)
```

Identity linking must be secure.

Never automatically merge accounts simply because two users provide the same name.

Account recovery and identity verification are important product requirements.

## 5.3 Sessions

The application should support persistent sessions.

A customer should not need to authenticate every time they open the wallet.

Consider:

- Access token expiration.
- Refresh token rotation and renewal.
- Secure session storage.
- Logout and session revocation.
- Account recovery.
- Reauthentication for sensitive operations.

The implementation should follow the official security recommendations of the selected authentication provider.

Business owners may require additional authentication for sensitive administrative actions.

## 5.4 Roles and Permissions

A global user identity can have different roles in different businesses.

Conceptual example:

```text
User: usr_123
│
├── Customer
│   ├── Café Aurora
│   └── Barbería El Patrón
│
└── Business Membership
    └── Café Aurora
        └── Role: Owner
```

Potential business roles:

- Owner.
- Manager.
- Staff.

The permission model should be explicit.

Frontend navigation is not an authorization mechanism. All permissions must be validated on the backend.

---

# 6. Loyalty Programs

Different businesses require different loyalty mechanics.

The initial system should support a small number of reusable loyalty models.

Potential models:

### Visit-based

A customer receives one stamp for each qualifying visit.

Example:

Buy 8 coffees and receive the 9th free.

### Amount-based

A customer receives points according to the amount spent.

Example:

10 points for every $100 MXN spent.

### Service-based

A customer receives stamps or points for specific services.

Example:

After 5 haircuts, receive a free haircut.

The platform may eventually support combinations of these models.

However, avoid implementing a highly complex rules engine during the initial development stage.

Prefer configurable templates and simple, predictable rules.

## 6.1 Loyalty Rules

The backend must calculate awarded points or stamps.

The frontend and staff terminal should not be trusted to determine balances.

Business rules may include:

- Minimum qualifying purchase.
- Points per amount spent.
- Eligible services.
- Maximum points per transaction.
- Expiration policies.
- Reward eligibility.

These rules are still subject to product design and validation.

---

# 7. QR-Based Transactions

QR codes are expected to be one of the primary ways customers and businesses interact.

Two workflows are under consideration.

## 7.1 Customer QR

The customer has a personal QR code.

The employee scans it and registers a qualifying purchase or service.

The backend validates the operation and calculates the awarded points.

Important considerations:

- The QR should contain an opaque identifier or token.
- Never expose personal information or point balances inside the QR.
- QR codes must not function as authentication credentials.
- Tokens should be revocable.
- Transaction operations must be validated server-side.

A dynamic QR may be considered later for additional protection.

## 7.2 Employee-Generated Transaction QR

The employee registers a purchase and generates a temporary QR code.

The customer scans the code and receives the corresponding points.

The QR should be:

- Single-use.
- Time-limited.
- Associated with a business and employee.
- Associated with a specific transaction.
- Atomically consumed by the backend.

A one-time QR prevents reuse of the same token, but it does not eliminate employee fraud or collusion.

## 7.3 Fraud Prevention

Potential controls:

- Employee-specific accounts.
- Transaction history and audit logs.
- Per-transaction limits.
- Idempotency protection.
- Expiring transaction tokens.
- Redemption authorization.
- Unusual activity detection.
- Reversible transactions with audit history.

Do not assume that employees will never abuse the system.

The system should make unauthorized activity difficult to perform and easy to investigate.

---

# 8. Data Integrity and Transaction Ledger

The loyalty balance is important business data.

Avoid treating a mutable `points` field as the only source of truth.

The preferred direction is an append-only transaction ledger.

Example:

```text
Loyalty Account
│
├── +100 points  Purchase
├── +50 points   Purchase
├── -100 points  Reward redemption
└── +25 points   Adjustment
```

The balance is derived from the ledger, or maintained as a materialized balance updated transactionally.

Every operation should record relevant information:

- Business.
- Customer.
- Employee.
- Location.
- Transaction type.
- Points or stamps.
- Timestamp.
- Reference to the originating transaction.
- Reason or metadata when appropriate.

Reversals should create auditable compensating entries rather than silently modifying historical records.

Financial and loyalty operations must be atomic where necessary.

Concurrent requests must not allow duplicate rewards or incorrect balances.

---

# 9. Personalization and Branding

Each business should have its own visual identity within the platform.

The customer wallet should not feel like a collection of identical generic cards.

Potential customization:

- Logo.
- Primary color.
- Secondary color.
- Background.
- Cover image.
- Typography style.
- Loyalty iconography.
- Reward descriptions.
- Program name.

The implementation should be data-driven.

Conceptual example:

```ts
interface BusinessTheme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  logoUrl: string;
  coverUrl?: string;
  fontStyle: "modern" | "classic" | "playful";
}
```

This is an illustrative model, not a finalized schema.

Consider predefined templates for businesses that do not want to customize everything manually.

---

# 10. Customer Retention and Marketing

The long-term value proposition should extend beyond digital loyalty cards.

Potential future functionality:

- Birthday promotions.
- Inactive customer campaigns.
- Double-points campaigns.
- Customer referrals.
- Exclusive rewards.
- Customer segmentation.
- Personalized promotions.
- Visit-frequency insights.
- Customer-retention analytics.

The platform should eventually help businesses answer questions such as:

- Which customers have stopped visiting?
- How frequently do customers return?
- Which rewards are being redeemed?
- Which campaigns generate engagement?
- Which customers are approaching a reward?

However, do not build a complex marketing automation system before validating the core loyalty workflow.

## 10.1 Communication and Consent

Potential channels:

- Web push notifications.
- Email.
- WhatsApp Business Platform.

Authentication information must be separate from marketing consent.

Having a customer's email or phone number does not automatically mean the platform has permission to send marketing communications.

Communication preferences, opt-in records, and unsubscribe mechanisms must be considered from the beginning.

Messaging costs should also be evaluated before including unlimited campaigns in a low-cost subscription.

---

# 11. Proposed Technical Stack

The following technologies are current preferences, not immutable requirements.

| Layer                  | Proposed Technology      |
| ---------------------- | ------------------------ |
| Backend runtime        | Bun                      |
| Backend language       | TypeScript               |
| Backend architecture   | Modular monolith         |
| API                    | REST                     |
| Database               | PostgreSQL               |
| Database/Auth provider | Supabase                 |
| Frontend               | Astro                    |
| Styling                | Tailwind CSS             |
| Interactive UI         | Svelte where appropriate |
| File storage           | Supabase Storage         |
| Deployment             | To be evaluated          |
| Mobile experience      | Responsive web / PWA     |

The developer is familiar with TypeScript, Bun, Astro, Tailwind, Svelte, PostgreSQL, and Supabase.

Prefer technologies already understood by the project owner unless there is a clear technical reason to introduce something new.

## 11.1 Architecture Preferences

- Start with a modular monolith.
- Keep business logic independent from UI components.
- Use REST endpoints with clear domain boundaries.
- Keep database access and business rules organized.
- Avoid unnecessary abstractions.
- Avoid premature microservices.
- Avoid Kubernetes and distributed infrastructure for the MVP.
- Do not introduce Redis, GraphQL, or additional infrastructure without a concrete requirement.
- Keep the architecture extensible without overengineering it.

## 11.2 Supabase Considerations

Supabase is being considered for:

- PostgreSQL.
- Authentication.
- Storage.
- Row Level Security.

RLS policies should provide an additional layer of protection for tenant isolation.

Never expose privileged credentials such as the Supabase service-role key in frontend code.

Backend authorization must remain explicit, even when RLS is enabled.

---

# 12. Preliminary Data Model

The following entities are conceptual starting points.

They are not a finalized database schema.

```text
users
│
├── business_members
│   ├── business_id
│   └── role
│
├── customers
│   └── business_id
│
└── loyalty_accounts
    ├── business_id
    └── loyalty_program_id


businesses
│
├── locations
├── business_members
├── loyalty_programs
│   ├── loyalty_rules
│   └── rewards
│
├── transactions
│   ├── ledger_entries
│   └── redemptions
│
├── campaigns
└── business_theme
```

Potential additional entities:

- Transaction tokens.
- Customer preferences.
- Authentication identities.
- Notification preferences.
- Consent records.
- Campaign execution logs.

Important design questions remain open:

- Should `customers` be an independent business-customer relationship, or should loyalty participation be represented directly by `loyalty_accounts`?
- Can one business have multiple loyalty programs?
- Can one customer have multiple accounts within the same business?
- How should program enrollment and account deletion work?
- How should data retention and privacy requests be handled?

Resolve these questions before finalizing migrations.

---

# 13. Initial MVP Scope

The first version should prove that the platform provides real value to both businesses and customers.

The initial focus should be the complete loyalty transaction lifecycle.

## Essential Business Functionality

- Business registration.
- Business profile.
- Basic loyalty program configuration.
- Basic branding.
- Employee access.
- Customer list.
- Transaction history.

## Essential Staff Functionality

- Authentication.
- Customer QR scanning.
- Purchase or service registration.
- Reward redemption.
- Recent transaction history.

## Essential Customer Functionality

- Registration and login.
- Join a loyalty program.
- View joined programs.
- View points or stamps.
- Personal QR code.
- View rewards.
- View transaction history.

## Essential Platform Functionality

- Global user identity.
- Multi-tenant data isolation.
- Role-based permissions.
- Secure authentication and sessions.
- Server-side loyalty calculations.
- Transaction ledger.
- Basic auditability.

## Explicitly Not Required for the First MVP

Unless validated as necessary, avoid prioritizing:

- Native iOS and Android applications.
- Advanced analytics.
- AI-powered recommendations.
- Complex marketing automation.
- Geofencing.
- Advanced referral systems.
- Sophisticated membership tiers.
- Extensive integrations with POS systems.
- Complex loyalty rule engines.

The MVP should be small enough to test with real businesses.

---

# 14. Major Challenges to Investigate

These are important engineering and product challenges. Agents should help investigate and propose solutions instead of assuming they are already solved.

## 14.1 Authentication and Account Recovery

How can customers authenticate with minimal friction while maintaining account security?

How should multiple authentication providers be linked?

How can a customer recover an account after losing access to a device or authentication provider?

## 14.2 Multi-Tenant Security

How can we guarantee that a business cannot access another business's data?

How should RLS, backend authorization, and tenant-scoped queries work together?

How should cross-business customer identities be represented?

## 14.3 Fraud Prevention

How can the platform prevent unauthorized point awards and reward redemptions?

How should employee activity be audited?

How should QR tokens expire, be revoked, and be consumed safely?

## 14.4 Loyalty Rule Flexibility

How can the platform support restaurants, cafés, salons, and other industries without implementing custom code for every business?

How flexible should the initial rules engine be?

## 14.5 Customer Adoption

How do we make the wallet useful enough that customers actually return to it?

How can onboarding remain simple without creating unnecessary friction?

How should customers discover participating businesses?

## 14.6 Business Adoption

How do we make onboarding easy for non-technical business owners?

How do we communicate the value of customer retention rather than simply selling digital points?

How can the platform provide useful insights without overwhelming the owner?

## 14.7 Operating Costs

Evaluate:

- Authentication costs.
- Database and storage costs.
- Hosting.
- Transaction volume.
- Messaging and notification costs.
- Support requirements.
- Scaling considerations.

Avoid designing infrastructure around hypothetical large-scale traffic before validating demand.

---

# 15. Product and Design Direction

The project already has an initial UI draft created in Lovable.

**The Lovable design is an important visual reference, but it should not be interpreted as a finalized product specification.**

Before implementing major UI changes:

1. Inspect the available design files, screenshots, components, and existing implementation.
2. Identify the visual language, layout patterns, typography, spacing, and interactions.
3. Preserve the strongest existing design decisions.
4. Identify inconsistencies or usability problems.
5. Propose improvements before making substantial visual changes.

Do not blindly replace the existing UI with a generic SaaS template.

The product should feel cohesive across Business OS, Staff Terminal, and Customer Wallet, while allowing each interface to serve its own users.

Prioritize:

- Mobile-first customer experiences.
- Fast operational workflows for staff.
- Clear dashboards for business owners.
- Accessible typography and contrast.
- Consistent design tokens.
- Responsive layouts.
- Reusable components.
- Clear loading, error, and empty states.

The actual Lovable UI should be inspected before making assumptions about the visual direction.

---

# 16. Development Guidelines for AI Agents

AI agents working on this project should follow these guidelines.

## 16.1 Do Not Assume Everything Is Decided

This document describes a direction, not a complete specification.

When encountering an unresolved decision:

1. Identify the decision.
2. Explain the available alternatives.
3. Describe the technical and product implications.
4. Recommend a reasonable default.
5. Ask for clarification when the decision significantly affects architecture or user experience.

Do not silently turn an assumption into a permanent architectural decision.

## 16.2 Avoid Premature Implementation

Before implementing major features:

- Understand the existing codebase.
- Inspect the UI draft.
- Review existing conventions.
- Identify dependencies.
- Understand the affected domain.
- Consider security and multi-tenant implications.

Do not generate large amounts of code simply to demonstrate progress.

## 16.3 Prefer Small, Coherent Changes

- Implement one feature or domain at a time.
- Avoid unrelated refactors.
- Preserve existing working functionality.
- Keep modules maintainable.
- Add tests for critical business logic.
- Explain important architectural decisions.

## 16.4 Security Is Not Optional

Never:

- Trust client-provided point balances.
- Trust client-provided business permissions.
- Expose service-role credentials.
- Use a customer QR as an authentication credential.
- Allow cross-tenant access.
- Modify historical transaction records without an auditable process.
- Treat frontend route protection as sufficient authorization.

Always consider authentication, authorization, validation, and data isolation.

## 16.5 Documentation and Decisions

When making significant architectural decisions, document:

- The problem.
- The selected approach.
- Alternatives considered.
- Trade-offs.
- Future implications.

For significant unresolved decisions, consider maintaining an Architecture Decision Record (ADR).

---

# 17. Current Open Decisions

The following questions are intentionally unresolved.

Agents should not assume answers without discussion.

| Topic                           | Current Direction           | Status              |
| ------------------------------- | --------------------------- | ------------------- |
| Backend architecture            | Modular monolith            | Preferred           |
| Backend runtime                 | Bun + TypeScript            | Preferred           |
| Database                        | PostgreSQL / Supabase       | Preferred           |
| Frontend                        | Astro + Tailwind            | Preferred           |
| Interactive components          | Svelte                      | Under consideration |
| Customer authentication         | Passwordless / social       | Needs finalization  |
| Apple authentication            | Include if feasible         | Open                |
| Passkeys                        | Future possibility          | Open                |
| Business roles                  | Owner, Manager, Staff       | Preliminary         |
| Loyalty models                  | Visits, amounts, services   | Preliminary         |
| QR transaction workflow         | Customer QR first           | Preferred           |
| Employee-generated QR           | Possible alternative        | Open                |
| Multi-location programs         | Shared by default           | Preferred           |
| PWA                             | Initial customer experience | Preferred           |
| Native mobile applications      | Future possibility          | Deferred            |
| Messaging                       | Email, Push, WhatsApp       | Open                |
| Pricing and business model      | To validate with businesses | Open                |
| Final deployment infrastructure | To evaluate                 | Open                |

---

# 18. Project Philosophy

This project should be developed with a balance of product thinking and engineering discipline.

We do not want to build a complicated system just because we can.

We also do not want to take shortcuts that create serious security, scalability, or maintainability problems later.

The priorities are:

1. Solve a real problem for local businesses.
2. Make the customer experience extremely simple.
3. Build a reliable and secure multi-tenant foundation.
4. Validate the product with real businesses.
5. Expand functionality based on actual usage and feedback.

**Build the smallest product that delivers the complete value proposition, not the largest product that can be imagined.**

The objective is not simply to finish a software project.

The objective is to build a product that businesses are willing to pay for and customers actually want to use.

---

_End of project overview._
