# Tasks: Simple Personal Finance Tracker Demo

**Input**: Design documents from `/specs/001-simple-finance-demo/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Compliance**: All tasks must maintain constitution compliance, particularly Financial Data Accuracy (DECIMAL types), Test-First Development, and Simple UX principles.

**Tests**: Tests are included following TDD approach as mandated by constitution Principle II.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

Based on plan.md, this is a **Web application** with:
- Backend: `backend/src/`, `backend/tests/`
- Frontend: `frontend/src/`, `frontend/tests/`
- Database: `backend/migrations/`, `database/seeds/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure for backend and frontend

- [X] T001 Create backend directory structure per plan.md (src/entities, src/routes, src/services, src/middleware, src/config, tests/)
- [X] T002 Create frontend directory structure per plan.md (src/components, src/pages, src/services, src/types, src/utils, tests/)
- [X] T003 [P] Initialize backend Node.js 20 project with package.json and install dependencies (Express 4.x, MikroORM 6.x, pg, Vitest, Supertest, TypeScript 5.3+)
- [X] T004 [P] Initialize frontend React 18 project with package.json and install dependencies (React 18, Vite, React Testing Library, Vitest, TypeScript 5.3+)
- [X] T005 [P] Configure TypeScript for backend in backend/tsconfig.json (strict mode, ES2022 target)
- [X] T006 [P] Configure TypeScript for frontend in frontend/tsconfig.json (strict mode, JSX support)
- [X] T007 [P] Configure Vitest for backend in backend/vitest.config.ts
- [X] T008 [P] Configure Vitest for frontend in frontend/vitest.config.ts
- [X] T009 [P] Configure ESLint and Prettier for backend in backend/.eslintrc.json
- [X] T010 [P] Configure ESLint and Prettier for frontend in frontend/.eslintrc.json
- [X] T011 [P] Create backend environment configuration file backend/.env.example with DATABASE_URL, PORT, CORS_ORIGIN
- [X] T012 [P] Create frontend environment configuration file frontend/.env.example with VITE_API_URL

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T013 Setup PostgreSQL database schema: create database `money_track` and user per quickstart.md instructions
- [X] T014 Configure MikroORM in backend/mikro-orm.config.ts (PostgreSQL driver, entities path, migrations config)
- [X] T015 Create initial database migration in backend/migrations/Migration20260105000000_InitialSchema.ts with categories and transactions tables per data-model.md
- [X] T016 Create Category seed data file in database/seeds/categories.sql with 11 default categories (Salary, Freelance, Investment, Other Income, Food, Housing, Transportation, Entertainment, Utilities, Healthcare, Other Expense)
- [ ] T017 Run migration up to create database schema: `npm run migration:up` from backend/
- [ ] T018 Run category seed script to populate default categories
- [X] T019 [P] Create Category entity in backend/src/entities/Category.entity.ts using MikroORM decorators per data-model.md (id, name, type enum, displayOrder)
- [X] T020 [P] Create Transaction entity in backend/src/entities/Transaction.entity.ts using MikroORM decorators per data-model.md (id, type enum, amount as DecimalType, transactionDate, categoryId FK, notes, createdAt, updatedAt, deletedAt)
- [X] T021 [P] Setup Express app in backend/src/server.ts with CORS middleware, JSON body parser, error handling middleware
- [X] T022 [P] Create global error handler middleware in backend/src/middleware/errorHandler.ts
- [X] T023 [P] Create request logging middleware in backend/src/middleware/logger.ts (excluding sensitive data per constitution)
- [X] T024 [P] Create API router index in backend/src/routes/index.ts
- [X] T025 [P] Create base API client service in frontend/src/services/api.ts with fetch wrapper, base URL from env, error handling

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create Income/Expense Transactions (Priority: P1) 🎯 MVP

**Goal**: Enable users to record daily income and expenses with type, amount, date, category, and optional notes. This is the foundational capability for financial tracking.

**Independent Test**: Create a transaction form, enter valid data (type=expense, amount=45.50, date=today, category=Food, notes="Grocery"), save, and verify transaction appears in simple list with correct values.

### Tests for User Story 1 (TDD: Write these FIRST, ensure they FAIL)

- [ ] T026 [P] [US1] Contract test for POST /api/transactions in backend/tests/contract/transactions.test.ts (validates request/response schemas match contracts/transactions.yaml)
- [ ] T027 [P] [US1] Integration test for creating valid income transaction in backend/tests/integration/createTransaction.test.ts (validates database persistence, DECIMAL precision, timestamp generation)
- [ ] T028 [P] [US1] Integration test for creating valid expense transaction in backend/tests/integration/createTransaction.test.ts
- [ ] T029 [P] [US1] Integration test for validation errors in backend/tests/integration/createTransaction.test.ts (amount=0, amount negative, missing required fields, invalid category type mismatch)
- [ ] T030 [P] [US1] Integration test for edge cases in backend/tests/integration/createTransaction.test.ts (amount=0.01, amount=999999999.99, notes with special characters, future date)
- [ ] T031 [P] [US1] Contract test for GET /api/transactions in backend/tests/contract/transactions.test.ts (validates list response schema)

### Implementation for User Story 1

- [X] T032 [P] [US1] Implement TransactionService.create() method in backend/src/services/TransactionService.ts (validate amount > 0, validate category type matches transaction type, persist with MikroORM)
- [X] T033 [P] [US1] Implement TransactionService.findAll() method in backend/src/services/TransactionService.ts (fetch with category join, order by transaction_date DESC)
- [X] T034 [US1] Create POST /api/transactions route handler in backend/src/routes/transactions.ts (parse request body, call TransactionService.create(), return 201 with created transaction)
- [X] T035 [US1] Create GET /api/transactions route handler in backend/src/routes/transactions.ts (call TransactionService.findAll(), return 200 with transaction list)
- [X] T036 [US1] Add input validation middleware for POST /api/transactions in backend/src/middleware/validators/transactionValidator.ts (validate required fields, amount pattern, date format, categoryId integer)
- [X] T037 [US1] Register transaction routes in backend/src/routes/index.ts
- [X] T038 [US1] Add logging for transaction creation in TransactionService (log type and category, exclude amount per constitution privacy)

### Frontend Implementation for User Story 1

- [X] T039 [P] [US1] Create TypeScript types in frontend/src/types/transaction.ts (Transaction, TransactionType enum, TransactionCreateRequest)
- [X] T040 [P] [US1] Create TypeScript types in frontend/src/types/category.ts (Category, CategoryType enum)
- [X] T041 [P] [US1] Create API service method createTransaction() in frontend/src/services/transactionService.ts (POST to /api/transactions)
- [X] T042 [P] [US1] Create API service method fetchTransactions() in frontend/src/services/transactionService.ts (GET from /api/transactions)
- [X] T043 [P] [US1] Create API service method fetchCategories() in frontend/src/services/categoryService.ts (GET from /api/categories)
- [X] T044 [P] [US1] Create TransactionForm component in frontend/src/components/TransactionForm.tsx (form with type selector, amount input, date picker defaulting to today, category dropdown, notes textarea)
- [X] T045 [US1] Add form validation to TransactionForm (amount > 0, amount pattern, required fields, category type filtering)
- [X] T046 [US1] Implement form submission handler in TransactionForm (call createTransaction service, show success toast, reset form on success, show error toast on failure)
- [X] T047 [P] [US1] Create TransactionList component in frontend/src/components/TransactionList.tsx (table with columns: Date, Type, Category, Amount, Notes)
- [X] T048 [US1] Add visual distinction for income/expense in TransactionList (green for income, red for expense, icons)
- [X] T049 [P] [US1] Create TransactionsPage in frontend/src/pages/TransactionsPage.tsx (render TransactionForm and TransactionList, fetch transactions on mount)
- [X] T050 [P] [US1] Create utility function formatAmount() in frontend/src/utils/format.ts (format decimal to 2 places)
- [X] T051 [P] [US1] Create utility function formatDate() in frontend/src/utils/format.ts (format YYYY-MM-DD to display format)

### Frontend Tests for User Story 1

- [ ] T052 [P] [US1] Component test for TransactionForm in frontend/tests/components/TransactionForm.test.tsx (renders form, validates inputs, calls onSubmit)
- [ ] T053 [P] [US1] Component test for TransactionList in frontend/tests/components/TransactionList.test.tsx (renders transactions, applies visual distinction)
- [ ] T054 [P] [US1] Integration test for transaction creation flow in frontend/tests/integration/createTransaction.test.tsx (fill form, submit, verify list updates)

**Checkpoint**: At this point, User Story 1 should be fully functional - users can create transactions and see them in a list

---

## Phase 4: User Story 2 - View Monthly Dashboard with Totals (Priority: P2)

**Goal**: Display aggregated financial summary for current month showing total income, total expenses, and net balance.

**Independent Test**: Pre-load system with 3 income transactions ($3000 total) and 5 expense transactions ($1200 total) for current month, navigate to dashboard, verify displays: Total Income: $3000.00, Total Expenses: $1200.00, Balance: +$1800.00.

### Tests for User Story 2 (TDD: Write these FIRST)

- [ ] T055 [P] [US2] Contract test for GET /api/dashboard/summary in backend/tests/contract/dashboard.test.ts (validates response schema matches contracts/dashboard.yaml)
- [ ] T056 [P] [US2] Integration test for dashboard calculations in backend/tests/integration/dashboard.test.ts (seed transactions, verify correct totals with DECIMAL precision)
- [ ] T057 [P] [US2] Integration test for empty dashboard in backend/tests/integration/dashboard.test.ts (no transactions, verify zeros)
- [ ] T058 [P] [US2] Integration test for dashboard with only income in backend/tests/integration/dashboard.test.ts (verify expense=0, balance=income)
- [ ] T059 [P] [US2] Integration test for dashboard with only expenses in backend/tests/integration/dashboard.test.ts (verify income=0, balance=negative)
- [ ] T060 [P] [US2] Integration test for dashboard month boundary in backend/tests/integration/dashboard.test.ts (transactions in different months, verify correct filtering)

### Implementation for User Story 2

- [ ] T061 [US2] Implement TransactionService.getDashboardSummary() method in backend/src/services/TransactionService.ts (calculate totals using PostgreSQL SUM() for DECIMAL precision, filter by month parameter, include category breakdown)
- [ ] T062 [US2] Create GET /api/dashboard/summary route handler in backend/src/routes/dashboard.ts (parse month query param, call getDashboardSummary(), return 200 with summary)
- [ ] T063 [US2] Add validation middleware for GET /api/dashboard/summary in backend/src/middleware/validators/dashboardValidator.ts (validate month format YYYY-MM, default to current month if not provided)
- [ ] T064 [US2] Register dashboard routes in backend/src/routes/index.ts

### Frontend Implementation for User Story 2

- [ ] T065 [P] [US2] Create TypeScript types in frontend/src/types/dashboard.ts (DashboardSummary, CategoryBreakdown)
- [ ] T066 [P] [US2] Create API service method fetchDashboardSummary() in frontend/src/services/dashboardService.ts (GET from /api/dashboard/summary with month param)
- [ ] T067 [P] [US2] Create DashboardCard component in frontend/src/components/DashboardCard.tsx (displays metric label, value, optional icon)
- [ ] T068 [P] [US2] Create CategoryBreakdownChart component in frontend/src/components/CategoryBreakdownChart.tsx (displays category spending/income breakdown)
- [ ] T069 [US2] Create DashboardPage in frontend/src/pages/DashboardPage.tsx (fetch current month summary, render 3 cards: Total Income, Total Expenses, Balance)
- [ ] T070 [US2] Add visual styling to Balance card in DashboardPage (green for positive, red for negative, grey for zero)
- [ ] T071 [US2] Add empty state message to DashboardPage (when transaction count is 0, show "No transactions yet. Add your first transaction!")

### Frontend Tests for User Story 2

- [ ] T072 [P] [US2] Component test for DashboardCard in frontend/tests/components/DashboardCard.test.tsx (renders label and value correctly)
- [ ] T073 [P] [US2] Component test for DashboardPage in frontend/tests/components/DashboardPage.test.tsx (renders cards with correct data, shows empty state)
- [ ] T074 [P] [US2] Integration test for dashboard display in frontend/tests/integration/dashboard.test.tsx (mock API, verify calculations display)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - users can create transactions and view aggregated summaries

---

## Phase 5: User Story 3 - Filter and Search Transactions (Priority: P3)

**Goal**: Enable users to filter transaction list by type, category, date range, and search by text in notes. Multiple filters combine with AND logic.

**Independent Test**: Create 10 diverse transactions (mix of types, categories, dates, some with notes), apply filters (type=Expense + category=Food), verify only matching transactions appear. Clear filters and verify all transactions return.

### Tests for User Story 3 (TDD: Write these FIRST)

- [ ] T075 [P] [US3] Integration test for type filter in backend/tests/integration/filterTransactions.test.ts (filter by income, verify only income returned)
- [ ] T076 [P] [US3] Integration test for category filter in backend/tests/integration/filterTransactions.test.ts (filter by category ID, verify only that category returned)
- [ ] T077 [P] [US3] Integration test for date range filter in backend/tests/integration/filterTransactions.test.ts (filter startDate to endDate, verify correct date range)
- [ ] T078 [P] [US3] Integration test for search filter in backend/tests/integration/filterTransactions.test.ts (search "grocery", verify case-insensitive partial match in notes)
- [ ] T079 [P] [US3] Integration test for combined filters in backend/tests/integration/filterTransactions.test.ts (type + category + date range, verify AND logic)
- [ ] T080 [P] [US3] Integration test for empty filter results in backend/tests/integration/filterTransactions.test.ts (filters match nothing, return empty array)

### Implementation for User Story 3

- [ ] T081 [US3] Update TransactionService.findAll() method in backend/src/services/TransactionService.ts to accept filter parameters (type, categoryId, startDate, endDate, search)
- [ ] T082 [US3] Implement filter logic in TransactionService.findAll() using MikroORM QueryBuilder (WHERE clauses for each filter, ILIKE for case-insensitive notes search)
- [ ] T083 [US3] Update GET /api/transactions route handler in backend/src/routes/transactions.ts to parse query parameters (type, categoryId, startDate, endDate, search) and pass to service
- [ ] T084 [US3] Add validation for filter query parameters in backend/src/middleware/validators/transactionValidator.ts (validate date formats, validate categoryId is integer)

### Frontend Implementation for User Story 3

- [ ] T085 [P] [US3] Create FilterPanel component in frontend/src/components/FilterPanel.tsx (type dropdown, category dropdown, start date picker, end date picker, search input, Clear Filters button)
- [ ] T086 [US3] Implement filter state management in TransactionsPage (useState for each filter, update URL query params)
- [ ] T087 [US3] Update fetchTransactions call in TransactionsPage to include filter parameters
- [ ] T088 [US3] Implement Clear Filters handler in FilterPanel (reset all filters to default, trigger refetch)
- [ ] T089 [US3] Add visual indicator in TransactionList when filters are active (e.g., "Showing 5 of 100 transactions")

### Frontend Tests for User Story 3

- [ ] T090 [P] [US3] Component test for FilterPanel in frontend/tests/components/FilterPanel.test.tsx (renders filters, calls onChange handlers, clears filters)
- [ ] T091 [P] [US3] Integration test for filtering flow in frontend/tests/integration/filterTransactions.test.tsx (apply filters, verify filtered list, clear filters, verify full list)

**Checkpoint**: All core features now functional - users can create, view summaries, and filter transactions

---

## Phase 6: User Story 4 - Export Transactions to CSV (Priority: P3)

**Goal**: Enable users to export their transaction list to CSV file for external processing, backup, or analysis. Export respects currently applied filters.

**Independent Test**: Load sample transactions, apply filters (only expenses in December), click Export CSV, verify downloaded file contains exactly the filtered transactions with columns: Date, Type, Category, Amount, Note in correct format.

### Tests for User Story 4 (TDD: Write these FIRST)

- [ ] T092 [P] [US4] Contract test for GET /api/export/csv in backend/tests/contract/export.test.ts (validates CSV format, headers, content-type)
- [ ] T093 [P] [US4] Integration test for CSV generation in backend/tests/integration/exportCSV.test.ts (seed transactions, verify CSV output matches database exactly)
- [ ] T094 [P] [US4] Integration test for CSV with filters in backend/tests/integration/exportCSV.test.ts (apply filters, verify CSV contains only filtered transactions)
- [ ] T095 [P] [US4] Integration test for CSV special characters in backend/tests/integration/exportCSV.test.ts (notes with commas, quotes, newlines - verify proper escaping)
- [ ] T096 [P] [US4] Integration test for empty CSV in backend/tests/integration/exportCSV.test.ts (no transactions, verify headers-only CSV)

### Implementation for User Story 4

- [ ] T097 [P] [US4] Implement CSV generation utility in backend/src/utils/csvGenerator.ts (convert transaction array to CSV format, proper escaping, UTF-8 encoding)
- [ ] T098 [US4] Implement ExportService.generateCSV() method in backend/src/services/ExportService.ts (fetch transactions with filters, format as CSV per FR-017 to FR-020)
- [ ] T099 [US4] Create GET /api/export/csv route handler in backend/src/routes/export.ts (accept same filter params as transaction list, call ExportService.generateCSV(), set headers: Content-Type: text/csv, Content-Disposition with timestamped filename)
- [ ] T100 [US4] Add validation for export query parameters in backend/src/middleware/validators/exportValidator.ts (reuse transaction filter validation)
- [ ] T101 [US4] Register export routes in backend/src/routes/index.ts

### Frontend Implementation for User Story 4

- [ ] T102 [P] [US4] Create utility function downloadCSV() in frontend/src/utils/download.ts (trigger browser download from blob)
- [ ] T103 [P] [US4] Create API service method exportTransactionsCSV() in frontend/src/services/exportService.ts (GET from /api/export/csv with filter params, return blob)
- [ ] T104 [US4] Add Export CSV button to TransactionsPage toolbar
- [ ] T105 [US4] Implement export handler in TransactionsPage (call exportTransactionsCSV with current filters, trigger download, show "Export complete" toast)
- [ ] T106 [US4] Add loading state to Export CSV button during export (disable button, show spinner)

### Frontend Tests for User Story 4

- [ ] T107 [P] [US4] Integration test for export flow in frontend/tests/integration/exportCSV.test.tsx (mock API, click export button, verify download triggered)

**Checkpoint**: All user stories complete - full feature set implemented and independently testable

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final touches, performance optimization, error handling improvements, documentation

- [ ] T108 [P] Add pagination or virtual scrolling to TransactionList component for performance with 1000+ transactions (FR-edge-case)
- [ ] T109 [P] Implement proper timezone handling for transaction dates (store as DATE, display in user's local timezone)
- [ ] T110 [P] Add loading states to all data fetching components (skeleton screens, spinners)
- [ ] T111 [P] Add comprehensive error boundaries in frontend/src/components/ErrorBoundary.tsx
- [ ] T112 [P] Improve accessibility: keyboard navigation, ARIA labels, focus management (target WCAG 2.1 Level A per SC-006)
- [ ] T113 [P] Add toast notification system in frontend/src/components/Toast.tsx for user feedback (success, error, info messages per FR-023)
- [ ] T114 [P] Performance optimization: add database indexes verification (idx_transactions_date, idx_transactions_category per data-model.md)
- [ ] T115 [P] Add database connection pooling configuration in mikro-orm.config.ts for concurrent requests
- [ ] T116 [P] Create README.md in repository root with project overview, setup instructions (reference quickstart.md)
- [ ] T117 [P] Create API documentation in docs/api.md (reference contracts/ YAML files)
- [ ] T118 [P] Review all logging to ensure no sensitive data (amounts, personal notes) are logged per constitution
- [ ] T119 [P] Add integration test for complete user journey in backend/tests/integration/fullFlow.test.ts (create transaction → view dashboard → filter → export CSV)
- [ ] T120 [P] Run performance test with 10,000 transactions to verify SC-002, SC-003, SC-004 criteria met

---

## Implementation Strategy

### MVP First (Recommended Approach)

**Phase 3 (User Story 1) = Minimum Viable Product**

Focus initial implementation on Phase 3 only to achieve a working MVP where users can:
- Create income/expense transactions
- View transaction list
- Basic data validation

This delivers immediate value and validates core architecture before building dependent features.

**Incremental Delivery Order**:
1. Complete Phase 1 & 2 (Setup + Foundation) - **BLOCKING**
2. Complete Phase 3 (US1) - **MVP RELEASE** 🎯
3. Complete Phase 4 (US2) - Adds dashboard insights
4. Complete Phase 5 (US3) - Adds filtering capability
5. Complete Phase 6 (US4) - Adds data export
6. Complete Phase 7 (Polish) - Production-ready quality

### Dependencies Between User Stories

```
Phase 1 (Setup) ────────────────────────────┐
                                            │
Phase 2 (Foundation) ───────────────────────┼──────────────────┐
                                            │                  │
                                            ▼                  ▼
Phase 3: User Story 1 (Create Transactions) ──┐         [Independent]
        [P1 - HIGHEST PRIORITY]               │               │
                                              │               │
                                              ▼               ▼
Phase 4: User Story 2 (Dashboard)             │         [Independent]
        [P2 - Depends on US1 data]            │               │
                                              │               │
                                              ▼               ▼
Phase 5: User Story 3 (Filters) ──────────────┤         [Independent]
        [P3 - Depends on US1 list]            │               │
                                              │               │
                                              ▼               ▼
Phase 6: User Story 4 (CSV Export)            │         [Independent]
        [P3 - Depends on US1 data + US3 filters]             │
                                              │               │
                                              └───────────────┘
                                                      │
                                                      ▼
                                              Phase 7: Polish
```

**Key Insights**:
- User Story 2, 3, 4 can theoretically be implemented in parallel AFTER User Story 1 is complete
- User Story 1 is the critical path - all other stories depend on transaction creation
- User Story 4 (Export) benefits from User Story 3 (Filters) but doesn't strictly depend on it

### Parallel Execution Opportunities

**Within Phase 3 (User Story 1)**:
- T026-T031 (Tests) can all run in parallel
- T032-T033 (Services) can run in parallel
- T039-T043 (Frontend types/services) can run in parallel with backend services
- T044-T051 (Frontend components) can run in parallel after services ready
- T052-T054 (Frontend tests) can run in parallel

**Within Phase 4 (User Story 2)**:
- T055-T060 (Tests) can all run in parallel
- T065-T068 (Frontend types/components) can run in parallel with backend work (T061-T064)
- T072-T074 (Frontend tests) can run in parallel

**Within Phase 5 (User Story 3)**:
- T075-T080 (Tests) can all run in parallel
- T085 (FilterPanel) can be built in parallel with backend filter implementation (T081-T084)
- T090-T091 (Tests) can run in parallel

**Within Phase 6 (User Story 4)**:
- T092-T096 (Tests) can all run in parallel
- T097, T102-T103 (Utilities) can run in parallel
- T107 (Test) independent of other test tasks

**Within Phase 7 (Polish)**:
- Most tasks (T108-T120) can run in parallel as they touch different concerns

---

## Constitution Compliance Verification

### Financial Data Accuracy (Principle I)
**Verified in tasks**:
- T015: Migration uses DECIMAL(15,2) type ✅
- T020: Transaction entity uses MikroORM DecimalType ✅
- T027-T030: Tests verify DECIMAL precision ✅
- T061: Dashboard calculations use PostgreSQL SUM() ✅
- T050: Frontend formatAmount() uses .toFixed(2) ✅
- T097: CSV export formats to 2 decimal places ✅

### Test-First Development (Principle II)
**Verified in tasks**:
- T026-T031: Tests for US1 BEFORE T032-T038 implementation ✅
- T055-T060: Tests for US2 BEFORE T061-T064 implementation ✅
- T075-T080: Tests for US3 BEFORE T081-T084 implementation ✅
- T092-T096: Tests for US4 BEFORE T097-T101 implementation ✅
- T119: Integration test for full user journey ✅

### User Privacy (Principle III)
**Verified in tasks**:
- T023: Logger excludes sensitive data ✅
- T038: Transaction logging excludes amounts ✅
- T105: CSV export requires explicit user action ✅
- T118: Review all logging for privacy compliance ✅

### Simple UX (Principle IV)
**Verified in tasks**:
- T044: Form defaults date to today ✅
- T045: Form validation provides clear feedback ✅
- T048: Visual distinction income/expense ✅
- T071: Empty state with helpful message ✅
- T113: Toast notifications for user feedback ✅

### Data Integrity & Auditability (Principle V)
**Verified in tasks**:
- T020: Entity includes createdAt, updatedAt, deletedAt timestamps ✅
- T032: Service validates data integrity (amount > 0, category type match) ✅
- T097: CSV uses ISO 8601 date format for portability ✅
- T093: Test verifies CSV matches database exactly ✅

---

## Task Summary

**Total Tasks**: 120
- Phase 1 (Setup): 12 tasks
- Phase 2 (Foundation): 13 tasks
- Phase 3 (US1): 29 tasks (11 tests + 18 implementation)
- Phase 4 (US2): 20 tasks (6 tests + 14 implementation)
- Phase 5 (US3): 17 tasks (6 tests + 11 implementation)
- Phase 6 (US4): 16 tasks (5 tests + 11 implementation)
- Phase 7 (Polish): 13 tasks

**Parallel Opportunities**: 65 tasks marked [P] can run in parallel

**MVP Scope** (Phase 1 + 2 + 3): 54 tasks to achieve User Story 1

**Test Coverage**: 34 test tasks (28% of total) ensuring comprehensive validation