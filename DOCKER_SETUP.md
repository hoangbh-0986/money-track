# Docker Setup Guide - Money Track

## Yêu cầu (Prerequisites)

- Docker Desktop hoặc Docker Engine
- Docker Compose

## Cách chạy nhanh (Quick Start)

### 1. Clone và khởi động toàn bộ ứng dụng

```bash
# Clone repository
git clone <repository-url>
cd money-track

# Khởi động tất cả services (database + backend + frontend)
docker-compose up -d

# Xem logs
docker-compose logs -f
```

### 2. Chạy database migrations

```bash
# Chạy migrations trong backend container
docker-compose exec backend npm run migration:up
```

### 3. Truy cập ứng dụng

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **PostgreSQL**: localhost:5432

✅ **Xong!** Không cần cài đặt PostgreSQL, Node.js hay bất cứ thứ gì khác.

## Các lệnh hữu ích (Useful Commands)

### Quản lý containers

```bash
# Khởi động tất cả services
docker-compose up -d

# Dừng tất cả services
docker-compose down

# Dừng và xóa volumes (xóa database)
docker-compose down -v

# Xem logs
docker-compose logs -f

# Xem logs của service cụ thể
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db

# Restart service cụ thể
docker-compose restart backend
docker-compose restart frontend
```

### Truy cập vào containers

```bash
# Vào backend container
docker-compose exec backend sh

# Vào frontend container
docker-compose exec frontend sh

# Vào database container
docker-compose exec db psql -U money_track_user -d money_track
```

### Database operations

```bash
# Chạy migrations
docker-compose exec backend npm run migration:up

# Rollback migration
docker-compose exec backend npm run migration:down

# Tạo migration mới
docker-compose exec backend npm run migration:create

# Kết nối trực tiếp vào PostgreSQL
docker-compose exec db psql -U money_track_user -d money_track
```

### Backend operations

```bash
# Chạy tests
docker-compose exec backend npm test

# Chạy linter
docker-compose exec backend npm run lint

# Rebuild backend (sau khi thay đổi dependencies)
docker-compose up -d --build backend
```

### Frontend operations

```bash
# Chạy tests
docker-compose exec frontend npm test

# Chạy linter
docker-compose exec frontend npm run lint

# Rebuild frontend
docker-compose up -d --build frontend
```

## Cấu trúc Docker

```
money-track/
├── docker-compose.yml          # Định nghĩa tất cả services
├── .dockerignore               # Files cần ignore cho Docker
├── backend/
│   ├── Dockerfile             # Image cho backend
│   └── .dockerignore
└── frontend/
    ├── Dockerfile             # Image cho frontend
    └── .dockerignore
```

## Services

### 1. Database (PostgreSQL 16)
- **Container**: money-track-db
- **Port**: 5432
- **Database**: money_track
- **User**: money_track_user
- **Password**: money_track_password
- **Volume**: postgres_data (persistent storage)

### 2. Backend (Node.js + Express)
- **Container**: money-track-backend
- **Port**: 3000
- **Hot reload**: Có (code thay đổi tự động reload)
- **Dependencies**: Tự động cài đặt

### 3. Frontend (React + Vite)
- **Container**: money-track-frontend
- **Port**: 5173
- **Hot reload**: Có (code thay đổi tự động reload)
- **Dependencies**: Tự động cài đặt

## Troubleshooting

### Port đã được sử dụng

```bash
# Kiểm tra process đang dùng port
lsof -i :5432  # PostgreSQL
lsof -i :3000  # Backend
lsof -i :5173  # Frontend

# Hoặc thay đổi port trong docker-compose.yml
```

### Container không start

```bash
# Xem logs chi tiết
docker-compose logs backend
docker-compose logs frontend
docker-compose logs db

# Rebuild từ đầu
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Database connection failed

```bash
# Kiểm tra database đã ready chưa
docker-compose ps

# Restart database
docker-compose restart db

# Xem logs database
docker-compose logs db
```

### Xóa và reset toàn bộ

```bash
# Dừng và xóa tất cả (bao gồm volumes/database)
docker-compose down -v

# Xóa images
docker-compose down --rmi all -v

# Khởi động lại từ đầu
docker-compose up -d --build
docker-compose exec backend npm run migration:up
```

## So sánh: Docker vs Manual Setup

### Manual Setup (không dùng Docker)
❌ Phải cài PostgreSQL riêng  
❌ Phải cài Node.js đúng version  
❌ Phải config database manually  
❌ Phải chạy nhiều terminal  
❌ Khó đảm bảo môi trường giống nhau giữa các máy  

### Docker Setup
✅ Chỉ cần Docker  
✅ Tất cả dependencies tự động  
✅ Database tự động setup  
✅ 1 lệnh khởi động tất cả  
✅ Môi trường giống hệt nhau trên mọi máy  
✅ Dễ dàng reset/cleanup  

## Development Workflow với Docker

```bash
# 1. Khởi động lần đầu
docker-compose up -d
docker-compose exec backend npm run migration:up

# 2. Làm việc hàng ngày
# - Mở code editor
# - Sửa code trong backend/ hoặc frontend/
# - Changes tự động reload trong container

# 3. Xem logs khi cần debug
docker-compose logs -f

# 4. Kết thúc làm việc
docker-compose down  # hoặc để chạy
```

## Production Build (Bonus)

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Run production
docker-compose -f docker-compose.prod.yml up -d
```

---

**Lưu ý**: File này dành cho development. Để deploy production cần thêm configuration về security, SSL, environment variables, v.v.
