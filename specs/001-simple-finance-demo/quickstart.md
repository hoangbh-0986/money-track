# Money Track - Quick Start Guide

## Prerequisites

- **Node.js**: 20 LTS or later
- **PostgreSQL**: 16 or later
- **npm**: 10 or later (comes with Node.js 20)
- **Git**: For version control

## Initial Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd money-track

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

```bash
# Create PostgreSQL database
psql -U postgres
CREATE DATABASE money_track;
CREATE USER money_track_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE money_track TO money_track_user;
\q
```

### 3. Environment Configuration

Create `.env` file in `backend/` directory:

```env
# Database
DATABASE_URL=postgresql://money_track_user:your_password@localhost:5432/money_track

# Server
NODE_ENV=development
PORT=3000

# CORS
CORS_ORIGIN=http://localhost:5173
```

Create `.env` file in `frontend/` directory:

```env
VITE_API_URL=http://localhost:3000
```

### 4. Run Database Migrations

```bash
cd backend
npm run migration:up
```

This will create the initial schema with:
- `categories` table (seeded with default categories)
- `transactions` table
- Indexes for performance
- Soft delete triggers

### 5. Seed Default Categories (Optional)

The migration automatically seeds these categories:
- **Income**: Salary, Freelance, Investment, Gift, Other Income
- **Expense**: Food, Transportation, Utilities, Entertainment, Healthcare, Shopping, Other Expense

## Development Workflow

### Start Backend Server

```bash
cd backend
npm run dev
```

Server runs at: `http://localhost:3000`

API endpoints:
- `POST /api/transactions` - Create transaction
- `GET /api/transactions` - List transactions (with filters)
- `GET /api/categories` - List categories
- `GET /api/dashboard/summary?month=YYYY-MM` - Monthly summary
- `GET /api/export/csv` - Export to CSV

### Start Frontend Dev Server

```bash
cd frontend
npm run dev
```

Frontend runs at: `http://localhost:5173`

### Run Tests

```bash
# Backend tests
cd backend
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage report

# Frontend tests
cd frontend
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage report
```

## Development Commands

### Backend

```bash
npm run dev              # Start dev server with hot reload
npm run build            # Compile TypeScript to JavaScript
npm start                # Run compiled JavaScript (production)
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run typecheck        # TypeScript type checking
npm run migration:create # Create new migration
npm run migration:up     # Run pending migrations
npm run migration:down   # Rollback last migration
```

### Frontend

```bash
npm run dev              # Start Vite dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint
npm run format           # Format code with Prettier
npm run typecheck        # TypeScript type checking
```

## Project Structure

```
money-track/
├── backend/
│   ├── src/
│   │   ├── entities/         # MikroORM entities
│   │   ├── routes/           # Express routes
│   │   ├── services/         # Business logic
│   │   ├── middleware/       # Express middleware
│   │   ├── validators/       # Input validation
│   │   └── index.ts          # Entry point
│   ├── migrations/           # Database migrations
│   ├── tests/                # Unit and integration tests
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # API client
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript types
│   │   └── main.tsx          # Entry point
│   ├── tests/                # Component tests
│   └── package.json
└── specs/                    # Feature specifications
```

## API Testing

### Using cURL

```bash
# Create a transaction
curl -X POST http://localhost:3000/api/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "type": "expense",
    "amount": "45.50",
    "transactionDate": "2026-01-15",
    "categoryId": 5,
    "notes": "Grocery shopping"
  }'

# List transactions
curl http://localhost:3000/api/transactions

# Get dashboard summary for January 2026
curl http://localhost:3000/api/dashboard/summary?month=2026-01

# Export to CSV
curl http://localhost:3000/api/export/csv > transactions.csv
```

### Using Postman/Insomnia

Import OpenAPI specs from `specs/001-simple-finance-demo/contracts/` directory:
- `transactions.yaml`
- `categories.yaml`
- `dashboard.yaml`
- `export.yaml`

## Common Issues

### Port Already in Use

If port 3000 or 5173 is already in use:
```bash
# Find process using port
lsof -i :3000
# Kill process
kill -9 <PID>
```

Or change ports in `.env` files.

### Database Connection Errors

1. Verify PostgreSQL is running: `sudo systemctl status postgresql`
2. Check credentials in `backend/.env`
3. Ensure database exists: `psql -U postgres -c "\l"`

### Migration Errors

Reset database and re-run migrations:
```bash
cd backend
npm run migration:down
npm run migration:up
```

## Next Steps

1. **Implement Backend**: Follow [plan.md](./plan.md) Phase 3 - Implementation
2. **Run Tests**: Ensure all tests pass before committing
3. **Review Constitution**: Check [constitution.md](../../.specify/memory/constitution.md) for compliance
4. **Create Tasks**: Run `/speckit.tasks` to break down implementation into actionable tasks

## Resources

- [Feature Specification](./spec.md)
- [Implementation Plan](./plan.md)
- [Data Model](./data-model.md)
- [API Contracts](./contracts/)
- [Constitution](../../.specify/memory/constitution.md)

## Support

For issues or questions:
1. Check existing documentation in `specs/` directory
2. Review constitution principles
3. Consult technology decision rationale in [research.md](./research.md)