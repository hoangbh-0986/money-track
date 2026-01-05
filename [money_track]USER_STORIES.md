# User Stories – Personal Finance Tracker

## Actor
- Primary user: Cá nhân theo dõi thu/chi hằng ngày

---

## US-01: Tạo giao dịch thu/chi
**As a** user  
**I want** tạo một giao dịch thu hoặc chi  
**So that** tôi có thể ghi nhận dòng tiền của mình

### Acceptance Criteria
- Có thể chọn loại giao dịch: Thu / Chi
- Nhập số tiền (bắt buộc, > 0)
- Nhập ngày giao dịch (mặc định là hôm nay)
- Nhập ghi chú (tuỳ chọn)
- Chọn Category
- Lưu thành công và hiển thị trong danh sách

---

## US-02: Quản lý Category
**As a** user  
**I want** sử dụng các category để phân loại giao dịch  
**So that** tôi dễ tổng hợp chi tiêu

### Acceptance Criteria
- Có sẵn một số category mặc định (Ăn uống, Nhà ở, Đi lại, Lương, Khác…)
- Category có loại: Thu / Chi
- Giao dịch chỉ chọn được category cùng loại

---

## US-03: Xem danh sách giao dịch
**As a** user  
**I want** xem danh sách các giao dịch  
**So that** tôi kiểm soát được thu/chi

### Acceptance Criteria
- Hiển thị danh sách theo thứ tự ngày giảm dần
- Hiển thị: ngày, loại, category, số tiền, ghi chú
- Có phân biệt màu Thu / Chi

---

## US-04: Lọc và tìm kiếm giao dịch
**As a** user  
**I want** lọc và tìm kiếm giao dịch  
**So that** tôi nhanh chóng tìm thông tin cần thiết

### Acceptance Criteria
- Lọc theo:
  - Loại (Thu / Chi)
  - Category
  - Khoảng ngày
- Tìm kiếm theo ghi chú
- Các filter có thể kết hợp với nhau

---

## US-05: Xem dashboard tổng quan
**As a** user  
**I want** xem dashboard thu/chi  
**So that** tôi biết tình hình tài chính của mình

### Acceptance Criteria
- Xem tổng Thu, tổng Chi, số dư
- Xem theo thời gian:
  - Ngày
  - Tuần
  - Tháng (mặc định)
- Hiển thị breakdown Chi theo Category

---

## US-06: Export dữ liệu
**As a** user  
**I want** export dữ liệu giao dịch  
**So that** tôi có thể lưu trữ hoặc xử lý bên ngoài

### Acceptance Criteria
- Export danh sách giao dịch ra file CSV
- Áp dụng theo filter đang chọn
- File gồm: Date, Type, Category, Amount, Note

