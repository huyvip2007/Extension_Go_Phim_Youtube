# Quy Trình Kiểm Thử Tự Động & CI/CD (Test & CI Workflow)

> [!IMPORTANT]
> **RULE[user_global] Enforcement**: Mọi code mới viết ra, dù là cập nhật nhỏ hay tính năng lớn, ĐỀU PHẢI có Unit Test hoặc Integration Test tương ứng. Không được để CI/CD bị lỗi dưới bất kỳ hình thức nào.

## 1. Chạy Kiểm Thử Tự Động
Trong terminal tại thư mục gốc dự án (`D:\code\youtube-human-commenter-ext`), chạy lệnh:
```bash
npm test
```
Để chạy kèm báo cáo độ phủ code (Coverage Report):
```bash
npm run test:coverage
```

## 2. Tiêu chuẩn viết Test Case
- **Models**: Kiểm tra hàm tải/lưu dữ liệu, giá trị mặc định, xử lý lỗi storage.
- **i18n Manager**: Kiểm tra khả năng lấy câu thông báo bằng key, chuyển đổi ngôn ngữ giữa `vi` và `en`, và fallback khi không tìm thấy key.
- **Controllers**: Kiểm tra tính toán độ trễ gõ phím (delay variance), xác suất tạo lỗi gõ nhầm (typos) và phím Backspace sửa lỗi, giả lập DOM sự kiện `input`/`change` trên JSDOM.

## 3. Kiểm tra CI/CD trước khi Commit
Đảm bảo GitHub Actions workflow `.github/workflows/ci.yml` chạy hợp lệ bằng cách test toàn bộ suite tại local trước khi push.
