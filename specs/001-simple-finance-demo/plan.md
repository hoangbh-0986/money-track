# Implementation Plan: Simple Personal Finance Tracker Demo

**Branch**: `001-simple-finance-demo` | **Date**: 2026-01-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-simple-finance-demo/spec.md`

## Summary

Build a single-user web application for tracking personal income and expenses. Users can create transactions with categories, view monthly financial summaries on a dashboard, filter/search transactions, and export data to CSV. This MVP demo prioritizes financial data accuracy (decimal arithmetic, ACID storage) and simple UX (sensible defaults, clear feedback). Technical approach: Node.js + Express backend with PostgreSQL database, React frontend with TypeScript, test-first development for all financial calculations.

## Technical Context

**Language/Version**: Node.js 20 LTS (backend), TypeScript 5.3+ (both)  
**Primary Dependencies**: Express 4.x (backend API), React 18 (frontend), PostgreSQL 16 (database), MikroORM 6.x (type-safe ORM), Vitest (testing)  
**Storage**: PostgreSQL with DECIMAL(15,2) for amounts, TIMESTAMPTZ for dates  
**Testing**: Vitest for unit/integration tests, Supertest for API testing, React Testing Library for frontend  
**Target Platform**: Web browsers (Chrome, Firefox, Safari latest 2 versions), Node.js server on Linux/macOS  
**Project Type**: Web application (backend + frontend separation)  
**Performance Goals**: Dashboard calculations <2s for 10k transactions, transaction list rendering <1s, CSV export <5s for 10k rows  
**Constraints**: Single-user demo (no authentication required), local development focus, must handle up to 10,000 transactions gracefully  
**Scale/Scope**: Demo/MVP scope with 3 entities (Transaction, Category, computed Summary), 4 user stories, approximately 10 API endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Phase 1 Assessment

### Principle I: Financial Data Accuracy (NON-NEGOTIABLE)
**Compliance Strategy**:
- ✅ PostgreSQL DECIMAL(15,2) type for all amount fields (never FLOAT/DOUBLE)
- ✅ MikroORM DecimalType ensures type safety from database to application
- ✅ All aggregation queries (SUM) performed in database using decimal arithmetic
- ✅ Frontend displays amounts with `.toFixed(2)` for consistent 2-decimal rendering
- ✅ Test cases MUST cover: edge amounts (0.01, 999999999.99), many small transactions summing, rounding scenarios

**Gate**: PASS — Technology choices enforce decimal precision throughout stack.

### Principle II: Test-First Development for Financial Logic
**Compliance Strategy**:
- ✅ Tests written BEFORE implementing dashboard calculation logic (FR-010)
- ✅ Integration tests validate transaction creation → dashboard display → CSV export flow
- ✅ Contract tests verify API endpoint schemas match documentation
- ✅ Edge case tests cover: empty states, special characters in notes, large amounts, date boundaries

**Gate**: PASS — TDD workflow mandated in tasks.md; Vitest + Supertest support test-first approach.

### Principle III: User Privacy & Data Protection
**Compliance Strategy**:
- ⚠️  Authentication deferred for single-user demo (acceptable per spec scope)
- ✅ CSV export requires explicit user click (FR-016) — no automatic data exports
- ✅ Server logs configured to exclude transaction amounts and personal notes
- ✅ PostgreSQL connection uses local socket (no network exposure in dev)
- ⚠️  Production deployment (if added) MUST add: database encryption at rest, HTTPS/TLS, authentication

**Gate**: PASS with conditions — Demo scope accepted; production deployment requires security hardening.

### Principle IV: Simple, Intuitive User Experience
**Compliance Strategy**:
- ✅ Transaction form defaults to today's date (FR-004)
- ✅ Category selector filtered by transaction type (income/expense compatibility)
- ✅ Visual distinction for income (green) vs expense (red) with icons
- ✅ Toast notifications for all actions: "Transaction saved", "Export complete", validation errors
- ✅ Empty states with helpful messages: "No transactions yet. Add your first transaction!"
- ✅ Clear Filters button resets all filters with one click

**Gate**: PASS — UX design follows constitution guidelines for clarity and efficiency.

### Principle V: Data Integrity & Auditability
**Compliance Strategy**:
- ✅ PostgreSQL ACID guarantees via transactions for all writes
- ✅ created_at, updated_at timestamps on Transaction entity (automatic via MikroORM)
- ✅ Foreign key constraints enforce category_id → categories.id relationship
- ✅ Soft delete implemented: deleted_at nullable timestamp (not hard DELETE)
- ✅ CSV export uses ISO 8601 date format (YYYY-MM-DD) for portability
- ✅ Integration test verifies exported CSV matches database byte-for-byte

**Gate**: PASS — Data integrity enforced at database level with audit timestamps.

### Post-Phase 1 Re-Assessment

### Principle I: Financial Data Accuracy (NON-NEGOTIABLE)
**Design Verification**:
- ✅ data-model.md enforces DECIMAL(15,2) in migrations and entity definitions
- ✅ API contracts specify string format for amounts with pattern `^\d+(\.\d{1,2})?$`
- ✅ Database indexes (idx_transactions_date, idx_transactions_category) enable fast aggregation
- ✅ Dashboard contract uses database SUM() — no client-side aggregation
- ✅ CSV export contract specifies 2-decimal formatting (e.g., "3000.00")

**Gate**: PASS — Design artifacts maintain decimal precision throughout all layers.

### Principle II: Test-First Development for Financial Logic
**Design Verification**:
- ✅ data-model.md includes validation rules ready for test implementation
- ✅ API contracts define all error cases (400, 404, 500) for test coverage
- ✅ Query patterns documented support integration test scenarios
- ✅ quickstart.md includes test commands (`npm test`, `npm run test:coverage`)

**Gate**: PASS — Design supports comprehensive test-first workflow.

### Principle III: User Privacy & Data Protection
**Design Verification**:
- ✅ export.yaml shows CSV as GET endpoint requiring explicit user request
- ✅ No automatic background exports in any contract
- ✅ Error schemas use generic messages (no sensitive data in 400/500 responses)
- ✅ Soft delete pattern (deleted_at) prevents accidental data loss

**Gate**: PASS — Privacy safeguards maintained in API design.

### Principle IV: Simple, Intuitive User Experience
**Design Verification**:
- ✅ transactions.yaml POST request body has sensible required/optional fields
- ✅ dashboard.yaml summary includes categoryBreakdown for spending insights
- ✅ All contracts use consistent date format (YYYY-MM-DD)
- ✅ Filter parameters (type, categoryId, startDate, endDate, search) are intuitive

**Gate**: PASS — API design supports clear, efficient UX flows.

### Principle V: Data Integrity & Auditability
**Design Verification**:
- ✅ Transaction entity includes createdAt/updatedAt timestamps
- ✅ Foreign key constraints documented in migration (category_id references categories)
- ✅ Soft delete trigger in migration preserves audit trail
- ✅ CSV export preserves ID, Date, Type, Category, Amount, Notes for auditability

**Gate**: PASS — Audit trail and data integrity maintained in design.

**Complexity Justification**: None required. Standard web stack (Express + React + PostgreSQL) with ORM. No architectural complexity violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-simple-finance-demo/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (technology decisions, best practices)
├── data-model.md        # Phase 1 output (entities, relationships, migrations)
├── quickstart.md        # Phase 1 output (dev setup, run instructions)
├── contracts/           # Phase 1 output (API endpoint specifications)
│   ├── transactions.yaml
│   ├── categories.yaml
│   └── dashboard.yaml
└── checklists/
    └── requirements.md  # Already created during specification
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── entities/          # MikroORM entities (Transaction, Category)
│   ├── migrations/        # Database migrations
│   ├── routes/            # Express route handlers
│   ├── services/          # Business logic (calculations, CSV generation)
│   ├── middleware/        # Express middleware (error handling, logging)
│   ├── config/            # Database config, environment variables
│   └── server.ts          # Express app entry point
├── tests/
│   ├── contract/          # API contract tests (schema validation)
│   ├── integration/       # End-to-end tests (API → database)
│   └── unit/              # Service layer unit tests
├── package.json
├── tsconfig.json
├── mikro-orm.config.ts    # ORM configuration
└── vitest.config.ts       # Test configuration

frontend/
├── src/
│   ├── components/        # React components (TransactionForm, Dashboard, etc.)
│   ├── pages/             # Page components (DashboardPage, TransactionsPage)
│   ├── services/          # API client (fetch wrappers)
│   ├── types/             # TypeScript interfaces
│   ├── utils/             # Helpers (date formatting, amount display)
│   └── App.tsx            # React app root
├── tests/
│   ├── components/        # Component tests (React Testing Library)
│   └── integration/       # E2E user flows
├── package.json
├── tsconfig.json
├── vite.config.ts         # Vite bundler config
└── index.html

database/
└── seeds/
    └── categories.sql     # Seed data for income/expense categories

docs/
└── architecture.md        # System architecture overview (optional)
```

**Structure Decision**: Selected **Option 2: Web application** structure with backend/frontend separation. This choice is driven by:
- Clear separation of concerns (API vs UI)
- Independent deployment potential
- Different technology stacks (Node.js/Express vs React)
- Easier testing isolation (API tests vs component tests)
- Standard pattern for web applications with database
