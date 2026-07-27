# YouTube Human-like Commenter Extension (MV3)

Chrome Extension (Manifest V3) giúp giả lập hành vi gõ bình luận và phản hồi bình luận trên YouTube như người thật với thuật toán tính WPM, tạo trễ ngẫu nhiên và giả lập gõ nhầm / sửa lỗi tự động.

## 🌟 Tính Năng Cốt Lõi

- **Giả lập Gõ Phím Người Thật (Human-like Typing)**:
  - Điều chỉnh tốc độ WPM (Nhanh: 100 WPM, Tự nhiên: 60 WPM, Chậm: 30 WPM).
  - Tự động tạo trễ ngẫu nhiên giữa các ký tự ($\pm 40\%$).
  - Giả lập gõ sai phím lân cận (2% xác suất) và tự động dùng Backspace để sửa lỗi.
  - Sử dụng `document.execCommand('insertText')` + `InputEvent.beforeinput` tương thích hoàn toàn với Polymer / LitElement của YouTube.
- **Hỗ Trợ 2 Chế Độ Bình Luận**:
  - **Bình luận mới**: Tự động nhận diện `ytd-comment-simplebox-renderer`, kích hoạt ô nhập và gõ.
  - **Phản hồi (Reply)**: Quét danh sách comment trên trang, cho phép chọn comment và tự động kích hoạt ô nhập phản hồi tương ứng.
- **Hệ Thống Đa Ngôn Ngữ (i18n)**:
  - Hỗ trợ Tiếng Việt (`vi`) và Tiếng Anh (`en`) chuyển đổi tức thì.
- **Kiến Trúc MVC Rõ Ràng**:
  - `Models`: SettingsModel, TemplateModel, CommentScanModel
  - `Views`: PopupView, CommentBoxView (Floating Panel)
  - `Controllers`: PopupController, ContentController
  - `Core`: YouTubeDOMScanner, YouTubeActivator

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dự Án

### 1. Cài đặt Dependencies & Build
Mở PowerShell tại thư mục dự án:

```powershell
cd D:\code\youtube-human-commenter-ext
npm install
npm run build
```

### 2. Tải Extension vào Trình Duyệt (Chrome / Edge / Cốc Cốc)
1. Truy cập `chrome://extensions/`
2. Bật **Chế độ dành cho nhà phát triển (Developer mode)**.
3. Nhấp vào **Tải tiện ích đã giải nén (Load unpacked)**.
4. Trỏ tới thư mục `D:\code\youtube-human-commenter-ext`.

### 3. Kiểm Thử Tự Động (Vitest)
```powershell
npm test
```

## 📜 Giấy Phép

MIT License
