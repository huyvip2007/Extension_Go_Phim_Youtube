/**
 * i18n.js – Quản lý đa ngôn ngữ vi/en
 * KHÔNG import JSON file – inline messages để tương thích Chrome Extension (no bundler mode)
 * Khi dùng esbuild, các messages sẽ được bundle cùng.
 */

// ─── Messages VI ─────────────────────────────────────────────────────────────
const VI = {
  popup_title: 'YouTube Human Typer',
  ext_name: 'YouTube Human Typer',
  ext_description: 'Gõ bình luận YouTube tự nhiên như người thật. Hỗ trợ phản hồi bình luận, đa ngôn ngữ.',
  tab_new: 'Bình luận mới',
  tab_reply: 'Phản hồi',
  speed_label: 'Tốc độ gõ:',
  speed_fast: '⚡ Nhanh (100 WPM)',
  speed_normal: '🎯 Tự nhiên (60 WPM)',
  speed_slow: '🐢 Chậm (30 WPM)',
  speed_fast_short: '⚡ Nhanh',
  speed_normal_short: '🎯 Tự nhiên',
  speed_slow_short: '🐢 Chậm',
  typos_label: 'Giả lập gõ nhầm & sửa lỗi:',
  typos_label_short: 'Gõ nhầm',
  typos_enable: '✅ Bật – Gõ sai 2% rồi tự sửa',
  typos_disable: '❌ Tắt – Không gõ sai',
  btn_scan: '🔍 Quét bình luận',
  btn_type_new: '▶ Gõ bình luận mới',
  btn_type_reply: '▶ Gõ phản hồi',
  btn_stop: '⏹ Dừng',
  btn_test_type: '▶ Thử gõ',
  btn_stop_type: '⏹ Dừng',
  new_placeholder: 'Nhập nội dung bình luận vào đây...',
  reply_placeholder: 'Nhập nội dung phản hồi...',
  test_placeholder: 'Nhập văn bản để thử gõ...',
  list_empty: 'Nhấn "Quét bình luận" để tải danh sách',
  queue_label: 'Hàng đợi mẫu bình luận',
  queue_add_btn: '+ Thêm mẫu',
  queue_empty: 'Chưa có mẫu bình luận nào',
  status_ready: 'Sẵn sàng',
  status_scanning: 'Đang quét bình luận...',
  status_scan_done: 'Đã quét được $count$ bình luận',
  status_scan_empty: 'Không tìm thấy bình luận. Hãy scroll xuống để load.',
  status_activating: 'Đang kích hoạt ô nhập...',
  status_typing: 'Đang gõ...',
  status_done_comment: '✅ Đã gõ xong! Nhấn "Đăng" để đăng bình luận.',
  status_done_reply: '✅ Đã gõ xong! Nhấn "Trả lời" để đăng phản hồi.',
  status_stopped: '⏹ Đã dừng',
  status_error: '⚠️ Có lỗi xảy ra',
  error_empty_text: 'Vui lòng nhập nội dung trước khi gõ!',
  error_no_comment_selected: 'Chưa chọn bình luận nào để phản hồi!',
  error_not_youtube: 'Không phải trang video YouTube!',
  error_generic: 'Có lỗi xảy ra, thử lại.',
  content_bar_title: 'YouTube Human Typer',
  content_btn_type: 'Gõ ngay',
  content_btn_paste_type: 'Dán & Gõ',
  content_btn_stop: 'Dừng',
  content_select_preset: 'Chọn mẫu nhanh',
};

// ─── Messages EN ─────────────────────────────────────────────────────────────
const EN = {
  popup_title: 'YouTube Human Typer',
  ext_name: 'YouTube Human Typer',
  ext_description: 'Type YouTube comments naturally like a real human. Supports replies and multilanguage.',
  tab_new: 'New Comment',
  tab_reply: 'Reply',
  speed_label: 'Typing Speed:',
  speed_fast: '⚡ Fast (100 WPM)',
  speed_normal: '🎯 Natural (60 WPM)',
  speed_slow: '🐢 Slow (30 WPM)',
  speed_fast_short: '⚡ Fast',
  speed_normal_short: '🎯 Natural',
  speed_slow_short: '🐢 Slow',
  typos_label: 'Simulate Typos & Auto-correct:',
  typos_label_short: 'Typos',
  typos_enable: '✅ On – 2% chance of typo & fix',
  typos_disable: '❌ Off – No typos',
  btn_scan: '🔍 Scan Comments',
  btn_type_new: '▶ Type New Comment',
  btn_type_reply: '▶ Type Reply',
  btn_stop: '⏹ Stop',
  btn_test_type: '▶ Try Typing',
  btn_stop_type: '⏹ Stop',
  new_placeholder: 'Enter your comment here...',
  reply_placeholder: 'Enter your reply here...',
  test_placeholder: 'Enter text to try typing...',
  list_empty: 'Click "Scan Comments" to load the list',
  queue_label: 'Comment Template Queue',
  queue_add_btn: '+ Add Template',
  queue_empty: 'No comment templates yet',
  status_ready: 'Ready',
  status_scanning: 'Scanning comments...',
  status_scan_done: 'Found $count$ comments',
  status_scan_empty: 'No comments found. Try scrolling down to load them.',
  status_activating: 'Activating input box...',
  status_typing: 'Typing...',
  status_done_comment: '✅ Done typing! Click "Post" to submit your comment.',
  status_done_reply: '✅ Done typing! Click "Reply" to submit your response.',
  status_stopped: '⏹ Stopped',
  status_error: '⚠️ An error occurred',
  error_empty_text: 'Please enter content before typing!',
  error_no_comment_selected: 'No comment selected to reply to!',
  error_not_youtube: 'This is not a YouTube video page!',
  error_generic: 'An error occurred, please try again.',
  content_bar_title: 'YouTube Human Typer',
  content_btn_type: 'Type Now',
  content_btn_paste_type: 'Paste & Type',
  content_btn_stop: 'Stop',
  content_select_preset: 'Select quick template',
};

// ─── I18nManager ─────────────────────────────────────────────────────────────
const DICTS = { vi: VI, en: EN };

export class I18nManager {
  constructor(defaultLang = 'vi') {
    this.currentLang = defaultLang;
    this.listeners = [];
  }

  setLanguage(lang) {
    if (DICTS[lang]) {
      this.currentLang = lang;
      this._notify();
      return true;
    }
    return false;
  }

  getLanguage() {
    return this.currentLang;
  }

  /**
   * Dịch key, hỗ trợ $placeholder$ substitution
   * @param {string} key
   * @param {object|null} params - e.g. { count: 5 }
   * @returns {string}
   */
  t(key, params = null) {
    const dict = DICTS[this.currentLang] || VI;
    let message = dict[key] || VI[key] || key;

    if (params && typeof params === 'object') {
      Object.entries(params).forEach(([k, v]) => {
        message = message.replace(new RegExp(`\\$${k}\\$`, 'g'), String(v));
      });
    }

    return message;
  }

  subscribe(listener) {
    if (typeof listener === 'function') this.listeners.push(listener);
  }

  unsubscribe(listener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }

  _notify() {
    this.listeners.forEach(fn => {
      try { fn(this.currentLang); } catch (e) { /* ignore */ }
    });
  }
}

// Singleton
export const i18n = new I18nManager('vi');
