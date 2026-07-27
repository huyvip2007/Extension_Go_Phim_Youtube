# Quy Trình Phát Triển Tiện Ích (Dev Workflow)

Quy trình này hướng dẫn các Agent và nhà phát triển làm việc trên dự án **YouTube Human-like Commenter Extension**.

## 1. Yêu cầu Kiến trúc (Mắt xích quan trọng - Tuân thủ RULE[user_global])
Mọi tính năng mới đều phải chia thành 3 lớp MVC:
- **Model**: Tạo hoặc cập nhật class trong `src/models/`. Quản lý state và `chrome.storage`.
- **View**: Cập nhật DOM, CSS hoặc HTML trong `src/views/`.
- **Controller**: Tạo hoặc cập nhật controller trong `src/controllers/`. Kết nối View với Model và xử lý nghiệp vụ (như giả lập gõ phím, gửi bình luận).

## 2. Cách tải Extension vào Trình duyệt (Chrome / Edge / Brave / Cốc Cốc)
1. Mở trang quản lý tiện ích: `chrome://extensions/` (hoặc `edge://extensions/`).
2. Bật chế độ **Developer mode** (Góc trên bên phải hoặc thanh bên).
3. Nhấn **Load unpacked** (Tải tiện ích đã giải nén).
4. Chọn thư mục gốc của dự án: `D:\code\youtube-human-commenter-ext`.
5. Sau mỗi lần sửa code ở `service-worker.js` hay `manifest.json`, nhấn nút **Reload** (icon mũi tên xoay tròn) trên thẻ của extension trong `chrome://extensions/`.

## 3. Cách kiểm thử trên YouTube
1. Mở một video YouTube bất kỳ.
2. Cuộn xuống khu vực bình luận.
3. Xác nhận thanh công cụ nổi (Floating Bar) xuất hiện dưới ô bình luận.
4. Kiểm tra tính năng gõ tự động như người và nút gửi bình luận.
