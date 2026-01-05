# Money Track - Personal Finance Tracker

A simple, single-user web application for tracking personal income and expenses.

## Features

- ✅ **Transaction Management**: Record income and expense transactions with categories
- ✅ **Category System**: Pre-defined categories for organizing transactions
- ✅ **Transaction History**: View all transactions in a clean, organized list
- 📊 **Dashboard** (Coming Soon): View monthly financial summaries
- 🔍 **Filtering** (Coming Soon): Filter and search transactions
- 📥 **Export** (Coming Soon): Export transactions to CSV

## Technology Stack

### Backend
- **Node.js 20** - Runtime environment
- **Express 4** - Web framework
- **PostgreSQL 16** - Database
- **MikroORM 6** - Type-safe ORM
- **TypeScript 5.3+** - Type safety
- **Vitest** - Testing framework

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **TypeScript 5.3+** - Type safety
- **React Testing Library** - Component testing

## Prerequisites

### Option 1: Docker (Recommended - Easiest)
- Docker Desktop or Docker Engine
- Docker Compose

### Option 2: Manual Setup
- Node.js 20 LTS or later
- PostgreSQL 16 or later
- npm 10 or later

## Quick Start

### 🐳 Option 1: Docker Setup (Recommended)

**Cách dễ nhất - chỉ cần 3 lệnh!**

```bash
# 1. Khởi động tất cả (database + backend + frontend)
docker-compose up -d

# 2. Chạy database migrations
docker-compose exec backend npm run migration:up

# 3. Mở trình duyệt
# Frontend: http://localhost:5173
# Backend API: http://localhost:3000
```

✅ **Xong!** Không cần cài PostgreSQL hay Node.js.

📖 Xem chi tiết: [DOCKER_SETUP.md](DOCKER_SETUP.md)

---

### 💻 Option 2: Manual Setup

### 1. Clone and Install

```bash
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

Create `backend/.env` file:

```env
DATABASE_URL=postgresql://money_track_user:your_password@localhost:5432/money_track
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

Create `frontend/.env` file:

```env
VITE_API_URL=http://localhost:3000
```

### 4. Run Database Migrations

```bash
cd backend
npm run migration:up
```

This will:
- Create database schema (categories, transactions tables)
- Seed default categories (Salary, Freelance, Food, Housing, etc.)
- Set up indexes and triggers

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Server runs at: http://localhost:3000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs at: http://localhost:5173

## Development

### Docker Commands (if using Docker)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Run migrations
docker-compose exec backend npm run migration:up

# Run tests
docker-compose exec backend npm test
docker-compose exec frontend npm test

# Access containers
docker-compose exec backend sh
docker-compose exec frontend sh
```

### Backend Commands

```bash
npm run dev              # Start dev server with hot reload
npm run build            # Compile TypeScript
npm start                # Run compiled code
npm test                 # Run tests
npm run lint             # Run ESLint
npm run format           # Format with Prettier
npm run migration:create # Create new migration
npm run migration:up     # Run migrations
npm run migration:down   # Rollback migration
```

### Frontend Commands

```bash
npm run dev              # Start Vite dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm test                 # Run tests
npm run lint             # Run ESLint
npm run format           # Format with Prettier
```

## API Endpoints

### Transactions
- `POST /api/transactions` - Create a new transaction
- `GET /api/transactions` - List transactions (with filters)

### Categories
- `GET /api/categories` - List all categories

### Health Check
- `GET /api/health` - Server health status

## Project Structure

```
money-track/
├── backend/               # Node.js + Express API
│   ├── src/
│   │   ├── entities/     # MikroORM entities
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   ├── middleware/   # Express middleware
│   │   └── index.ts      # Server entry point
│   ├── migrations/       # Database migrations
│   └── tests/           # Backend tests
├── frontend/             # React application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API client
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Utility functions
│   └── tests/           # Frontend tests
├── database/            # Database seeds
└── specs/              # Feature specifications
```

## Constitution Compliance

This project follows strict principles:

1. **Financial Data Accuracy**: Uses DECIMAL types (never FLOAT) for all monetary values
2. **Test-First Development**: Tests written before implementation for financial logic
3. **User Privacy**: No sensitive data in logs, explicit user consent for exports
4. **Simple UX**: Sensible defaults, clear feedback, minimal clicks
5. **Data Integrity**: ACID transactions, audit timestamps, soft deletes

## Current Status

✅ **Phase 1 Complete**: Project setup and configuration  
✅ **Phase 2 Complete**: Database schema and backend foundation  
✅ **Phase 3 Complete**: User Story 1 - Create and view transactions  
🚧 **Phase 4 In Progress**: User Story 2 - Dashboard (coming soon)

## Contributing

This is a demo project following the specification in `specs/001-simple-finance-demo/`.

## License

MIT
