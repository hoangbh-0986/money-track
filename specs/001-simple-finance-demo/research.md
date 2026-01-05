# Research: Simple Personal Finance Tracker Demo

**Phase 0 Output** — Technology decisions, best practices, and rationale for implementation choices.

## Technology Stack Decisions

### Backend: Node.js + Express + TypeScript

**Decision**: Use Node.js 20 LTS with Express 4.x and TypeScript 5.3+

**Rationale**:
- **JavaScript ecosystem maturity**: Extensive package ecosystem for CSV generation, date handling, decimal arithmetic
- **TypeScript safety**: Type safety prevents runtime errors in financial calculations
- **Express simplicity**: Minimal boilerplate for REST API, well-documented, widely adopted
- **Async I/O performance**: Node.js handles concurrent requests efficiently for dashboard calculations
- **Developer velocity**: Fast iteration with hot-reload, familiar to most web developers

**Alternatives Considered**:
- Python + Flask: Considered for simplicity but TypeScript provides better type safety for financial data
- Go: Excellent performance but slower development velocity and less ecosystem support for web UI integration
- Java + Spring Boot: Over-engineered for simple demo; heavyweight runtime

### Database: PostgreSQL 16

**Decision**: Use PostgreSQL with DECIMAL(15,2) for amounts, TIMESTAMPTZ for dates

**Rationale**:
- **DECIMAL precision**: Native arbitrary-precision decimal type prevents floating-point errors
- **ACID guarantees**: Full transaction support ensures data integrity (Constitution Principle I & V)
- **SQL standard compliance**: Portable queries, well-understood migration patterns
- **JSON support**: Flexibility for future enhancements (e.g., metadata on transactions)
- **Open source**: No licensing costs, active community support

**Alternatives Considered**:
- SQLite: Too simple for production scenarios; lacks network access
- MySQL: Decimal support adequate but PostgreSQL has better standard SQL compliance
- MongoDB: Document store inappropriate for relational financial data with foreign keys

### ORM: MikroORM 6.x

**Decision**: Use MikroORM for type-safe database access with decorators

**Rationale**:
- **TypeScript-first**: Designed for TypeScript with full type inference
- **Decimal type support**: Built-in DecimalType for financial amounts
- **Migration management**: Automatic migration generation from entity changes
- **Unit of Work pattern**: Tracks changes efficiently, reduces database round-trips
- **Relationship handling**: Type-safe foreign key relationships

**Alternatives Considered**:
- TypeORM: Similar but less active maintenance, weaker type inference
- Prisma: Strong contender but ORM approach (schema-first) less flexible for iterative development
- Raw SQL: Maximum control but error-prone, no type safety

### Frontend: React 18 + Vite + TypeScript

**Decision**: Use React 18 with Vite bundler and TypeScript

**Rationale**:
- **Component reusability**: TransactionForm, Dashboard, FilterBar can be independent components
- **State management simplicity**: React hooks (useState, useEffect) sufficient for demo scope
- **Vite performance**: Fast hot-module reload improves development experience
- **TypeScript integration**: Shared types between frontend and backend
- **Ecosystem**: Rich component libraries (for future enhancements like date pickers, charts)

**Alternatives Considered**:
- Vue.js: Simpler learning curve but React has larger ecosystem
- Svelte: Excellent performance but smaller community, fewer resources
- Plain JavaScript: Faster initial setup but loses type safety benefits

### Testing: Vitest + Supertest + React Testing Library

**Decision**: Use Vitest for unit/integration tests, Supertest for API testing, RTL for frontend

**Rationale**:
- **Vitest**: Fast, Vite-compatible, Jest-like API, native ESM support
- **Supertest**: Lightweight HTTP assertion library, works seamlessly with Express
- **React Testing Library**: User-centric testing (tests what users see, not implementation details)
- **Unified runner**: Vitest can run both backend and frontend tests

**Alternatives Considered**:
- Jest: Industry standard but slower, harder ESM configuration
- Mocha + Chai: More configuration required, less integrated ecosystem

## Best Practices for Financial Applications

### Decimal Arithmetic

**Practice**: Always use decimal types, never floating-point for money.

**Implementation**:
```typescript
// Database: amount DECIMAL(15,2)
// MikroORM: @Property({ type: DecimalType })
// Frontend: Store as string, display with .toFixed(2)
```

**Pitfall Avoided**: `0.1 + 0.2 !== 0.3` in JavaScript floating-point. Decimal types prevent this.

### Date/Time Handling

**Practice**: Store dates in UTC (TIMESTAMPTZ), display in user's local timezone.

**Implementation**:
- Backend: Store transaction_date as DATE type (no timezone needed for calendar dates)
- Backend: Store created_at/updated_at as TIMESTAMPTZ for audit trail
- Frontend: Use `new Date().toISOString().split('T')[0]` for YYYY-MM-DD format
- Dashboard: Calculate "current month" using user's local timezone but query in UTC

**Pitfall Avoided**: Month boundary issues (e.g., transaction on Jan 31 11pm PST should count toward January, not February UTC).

### Input Validation

**Practice**: Validate on both client and server; client for UX, server for security.

**Implementation**:
- Client: HTML5 validation (required, min, type="number")
- Client: React hook validation before submit
- Server: Express middleware validation (express-validator or zod)
- Database: CHECK constraints (amount > 0, valid enum types)

**Rationale**: Client validation provides immediate feedback (Constitution Principle IV). Server validation prevents malicious inputs (Constitution Principle III).

### CSV Export

**Practice**: Use streaming for large datasets, proper RFC 4180 CSV formatting.

**Implementation**:
```typescript
// Use csv-stringify library for proper escaping
// Stream rows to response to handle 10k+ transactions
// Include BOM (\uFEFF) for Excel UTF-8 compatibility
```

**Pitfall Avoided**: Commas in notes field break naive CSV splitting. Quotes require escaping. Excel doesn't detect UTF-8 without BOM.

### Error Handling

**Practice**: Distinguish client errors (4xx) from server errors (5xx); provide actionable messages.

**Implementation**:
- 400 Bad Request: Validation failures with field-specific errors
- 404 Not Found: Resource doesn't exist (e.g., invalid category ID)
- 500 Internal Server Error: Unexpected failures; log full stack trace but return generic message

**Rationale**: Users need to know how to fix issues (Constitution Principle IV). Server logs need stack traces for debugging (Constitution Principle V).

## Database Schema Design Principles

### Normalization

**Approach**: Normalize to 3NF for data integrity.

**Entities**:
- `categories` (id, name, type, display_order) — seeded, read-only
- `transactions` (id, type, amount, date, category_id, notes, created_at, updated_at, deleted_at)

**Rationale**: Separate categories table prevents typos, ensures referential integrity, allows future category management.

### Soft Deletes

**Approach**: Use `deleted_at` timestamp column instead of hard DELETE.

**Implementation**:
```sql
-- Queries always filter WHERE deleted_at IS NULL
-- "Delete" operation: UPDATE transactions SET deleted_at = NOW() WHERE id = $1
```

**Rationale**: Audit trail requirement (Constitution Principle V). Users may accidentally delete and want recovery.

### Indexes

**Strategy**: Index foreign keys and frequently queried columns.

**Implementation**:
```sql
CREATE INDEX idx_transactions_date ON transactions(transaction_date);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_deleted ON transactions(deleted_at);
```

**Rationale**: Dashboard query (SUM by month) scans by date. Filter UI queries by category. Soft delete filter on every query.

## API Design Patterns

### RESTful Endpoints

**Pattern**: Resource-oriented URLs, standard HTTP verbs.

**Structure**:
```
POST   /api/transactions       — Create transaction
GET    /api/transactions       — List transactions (with query params for filters)
GET    /api/transactions/:id   — Get single transaction (future)
PUT    /api/transactions/:id   — Update transaction (future)
DELETE /api/transactions/:id   — Soft delete transaction (future)

GET    /api/categories         — List all categories

GET    /api/dashboard          — Get dashboard summary (current month)

GET    /api/export/csv         — Export filtered transactions to CSV
```

**Rationale**: Standard REST conventions improve API discoverability.

### Query Parameters for Filtering

**Pattern**: Use query strings for filters, not POST body.

**Example**:
```
GET /api/transactions?type=expense&category=5&start_date=2026-01-01&end_date=2026-01-31&search=grocery
```

**Rationale**: Filters are read operations (idempotent), so GET is semantically correct. Query params allow browser history and bookmarking.

### Response Format

**Pattern**: Consistent JSON structure with data envelope and metadata.

**Example**:
```json
{
  "data": [...],
  "meta": {
    "total": 150,
    "filtered": 23,
    "page": 1
  }
}
```

**Rationale**: Predictable response structure simplifies client-side parsing.

## Security Considerations (for future production deployment)

### Authentication (Deferred for Demo)

**Demo Scope**: Single-user, no authentication required.

**Production Requirements**:
- JWT-based authentication with HTTP-only cookies
- Session management with refresh tokens
- Password hashing with bcrypt (cost factor 12+)

### HTTPS/TLS

**Demo Scope**: Local development uses HTTP.

**Production Requirements**:
- TLS 1.2+ for all traffic
- HSTS headers to enforce HTTPS
- Certificate from Let's Encrypt or CA

### Input Sanitization

**Implementation**: Escape user input before rendering.

**Approach**:
- React auto-escapes JSX by default (XSS protection)
- Use parameterized queries in MikroORM (SQL injection protection)
- Validate/sanitize notes field (max length, allowed characters)

### CORS

**Demo Scope**: Backend and frontend served on different ports (e.g., 3000 and 5173).

**Implementation**:
```typescript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

**Production**: Whitelist specific frontend domain, enable credentials.

## Performance Optimization Strategies

### Database Query Optimization

**Strategy**: Minimize N+1 queries, use joins where appropriate.

**Implementation**:
- Transaction list with categories: Single query with JOIN
- Dashboard: Single aggregate query (SUM GROUP BY type) not per-transaction loop
- Use MikroORM `populate` for eager loading relationships

### Frontend Rendering

**Strategy**: Memoize expensive calculations, lazy load components.

**Implementation**:
- React.memo for TransactionRow components (prevents re-render of unchanged rows)
- useMemo for dashboard calculations if done client-side (prefer server-side)
- Virtualized list for 1000+ transactions (react-window library if needed)

### Caching

**Demo Scope**: No caching layer.

**Future Enhancement**:
- Redis cache for dashboard results (invalidate on transaction write)
- ETag headers for API responses
- Browser cache for categories (static data)

## Development Workflow

### Branch Strategy

**Pattern**: Feature branch workflow.

**Implementation**:
- Branch: `001-simple-finance-demo` (already created)
- Commits: Conventional commits (feat:, fix:, test:, docs:)
- PR review: Required for main branch merge

### Database Migrations

**Workflow**: Auto-generate from entity changes, manual review before applying.

**Commands**:
```bash
npm run migration:create  # Generate migration from entity changes
npm run migration:up      # Apply pending migrations
npm run migration:down    # Rollback last migration
```

**Rationale**: Migrations are code (version controlled), enabling reproducible database schema.

### Environment Variables

**Pattern**: Use `.env` for local development, environment-specific overrides.

**Example**:
```
DATABASE_URL=postgresql://localhost/money_track
PORT=3000
NODE_ENV=development
```

**Rationale**: Secrets not committed to git. Easy configuration switching (dev/test/prod).

## Open Questions and Decisions Log

### Q1: Should transactions support tagging (multiple categories)?

**Decision**: No, not for demo scope. Single category per transaction keeps data model simple.

**Rationale**: Spec defines category as foreign key (singular). Multi-tag would require many-to-many relationship, adding complexity.

### Q2: Should we add transaction editing (PUT endpoint)?

**Decision**: Deferred to post-MVP. Spec doesn't explicitly require editing.

**Rationale**: Focus on P1-P3 user stories first. Editing adds complexity (audit trail, validation). Can add in iteration 2.

### Q3: Client-side or server-side filtering?

**Decision**: Server-side filtering for better performance and scalability.

**Rationale**: 10k transactions would overload client-side filter. Server-side allows database indexes. Client only renders filtered results.

### Q4: Pagination for transaction list?

**Decision**: Implement basic limit/offset pagination even for demo.

**Rationale**: Handles 10k transaction edge case (SC-003). Simple to add with MikroORM. Default limit: 100 transactions per page.

---

**Research Phase Complete** — All technical decisions documented with rationale. Ready for Phase 1: Design artifacts.