# Screen List – Personal Finance Tracker

## 1. Dashboard Screen
**Purpose**
- Cung cấp cái nhìn tổng quan về thu/chi

**Components**
- Time range selector: Ngày / Tuần / Tháng
- Summary cards:
  - Tổng Thu
  - Tổng Chi
  - Số dư
- Chart:
  - Chi tiêu theo Category (pie hoặc bar)
- Quick link:
  - Thêm giao dịch mới

---

## 2. Transactions List Screen
**Purpose**
- Quản lý và xem chi tiết các giao dịch

**Components**
- Filter section:
  - Date range
  - Type (Thu / Chi)
  - Category
  - Search by note
- Transactions table:
  - Date
  - Type
  - Category
  - Amount
  - Note
- Actions:
  - Thêm giao dịch
  - Export CSV

---

## 3. Transaction Form (Modal / Inline)
**Purpose**
- Tạo giao dịch thu/chi

**Components**
- Type selector (Thu / Chi)
- Amount input
- Date picker
- Category selector (filter theo Type)
- Note textarea
- Actions:
  - Save
  - Cancel

---

## 4. Category (Seeded – No UI Management)
**Purpose**
- Dùng cho phân loại, không cần màn hình quản lý

**Notes**
- Category được seed sẵn trong database
- Không cần CRUD UI cho Category

