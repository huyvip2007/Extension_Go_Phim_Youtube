/**
 * YouTubeActivator.js (V2.1 - Fix Reply Box Detection)
 * Xử lý chuỗi activation phức tạp trước khi gõ được vào ô nhập YouTube.
 * YouTube là SPA + Polymer, cần click → chờ DOM thay đổi → focus mới gõ được.
 */
import { YouTubeDOMScanner } from './YouTubeDOMScanner.js';

export class YouTubeActivator {
  constructor() {
    this.scanner = new YouTubeDOMScanner();
    this.WAIT_TIMEOUT = 6000;
    this.POLL_INTERVAL = 150;
  }

  /**
   * Chờ một element xuất hiện trong DOM
   */
  waitForElement(finder, timeout = this.WAIT_TIMEOUT) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const check = () => {
        const el = finder();
        if (el) { resolve(el); return; }
        if (Date.now() - startTime > timeout) {
          reject(new Error(`Timeout ${timeout}ms`));
          return;
        }
        setTimeout(check, this.POLL_INTERVAL);
      };
      check();
    });
  }

  scrollIntoView(element) {
    if (!element) return;
    try {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (e) { /* ignore */ }
  }

  /**
   * Kích hoạt ô nhập BÌNH LUẬN MỚI
   */
  async activateNewCommentBox() {
    const placeholder = this.scanner.findCommentPlaceholder();
    if (!placeholder) {
      throw new Error('Không tìm thấy ô bình luận. Hãy scroll xuống để load comments.');
    }

    this.scrollIntoView(placeholder);
    await this._sleep(600);

    let input = this.scanner.findNewCommentInput();
    if (!input) {
      placeholder.click();
      await this._sleep(400);

      try {
        input = await this.waitForElement(() => this.scanner.findNewCommentInput());
      } catch (e) {
        throw new Error('Không mở được ô bình luận. Thử cuộn đến khu vực bình luận rồi thử lại.');
      }
    }

    this.scrollIntoView(input);
    await this._sleep(300);
    input.click();
    await this._sleep(100);
    input.focus();

    return input;
  }

  /**
   * Kích hoạt ô nhập PHẢN HỒI - với chiến lược tìm kiếm nhiều lớp
   * @param {object} commentData - từ scanner.scanAllComments()
   */
  async activateReplyBox(commentData) {
    if (!commentData || !commentData.replyButton) {
      throw new Error('Comment này không có nút Phản hồi.');
    }

    const { replyButton, threadElement } = commentData;

    // Bước 1: Snapshot tất cả contenteditable hiện có trên trang
    const existingInputs = new Set(
      Array.from(document.querySelectorAll('[contenteditable="true"]'))
    );

    // Bước 2: Scroll đến nút Phản hồi và click
    this.scrollIntoView(replyButton);
    await this._sleep(600);

    replyButton.click();
    await this._sleep(500);

    // Bước 3: Tìm reply input theo nhiều chiến lược (ưu tiên từ cao xuống thấp)
    let replyInput = null;

    try {
      replyInput = await this.waitForElement(
        () => this._findNewContentEditable(existingInputs, threadElement),
        this.WAIT_TIMEOUT
      );
    } catch (e) {
      throw new Error('Không tìm được ô phản hồi. YouTube có thể đã cập nhật giao diện. Thử cuộn đến comment và thử lại.');
    }

    // Bước 4: Scroll và focus
    this.scrollIntoView(replyInput);
    await this._sleep(400);

    // Cần click vào để YouTube nhận focus
    replyInput.click();
    await this._sleep(200);
    replyInput.focus();

    // Bước 5: Xác nhận có thể gõ (YouTube có thể cần thêm click)
    await this._sleep(300);
    if (!document.activeElement || document.activeElement !== replyInput) {
      replyInput.click();
      replyInput.focus();
      await this._sleep(200);
    }

    return replyInput;
  }

  /**
   * Chiến lược tìm reply input mới xuất hiện sau khi click reply
   * Ưu tiên: trong thread → gần comment → toàn trang (NEW input)
   */
  _findNewContentEditable(existingInputs, threadElement) {
    // Chiến lược 1: Tìm trong thread (ytd-comment-thread-renderer)
    if (threadElement) {
      const selectors = [
        'ytd-comment-replies-renderer ytd-commentbox #contenteditable-root',
        'ytd-comment-replies-renderer #contenteditable-root',
        'ytd-comment-replies-renderer [contenteditable="true"]',
        'ytd-commentbox #contenteditable-root',
        '#contenteditable-root[contenteditable="true"]'
      ];
      for (const sel of selectors) {
        try {
          const el = threadElement.querySelector(sel);
          if (el) return el;
        } catch (e) { /* ignore */ }
      }
    }

    // Chiến lược 2: Tìm contenteditable mới xuất hiện trên toàn trang
    // (so sánh với snapshot lúc trước khi click)
    const allInputs = document.querySelectorAll('[contenteditable="true"]');
    for (const input of allInputs) {
      if (!existingInputs.has(input)) {
        // Element mới - rất có thể là reply box
        return input;
      }
    }

    // Chiến lược 3: Tìm ytd-commentbox đang visible gần nhất (bất kỳ)
    const allCommentBoxes = document.querySelectorAll('ytd-commentbox');
    for (const box of allCommentBoxes) {
      const rect = box.getBoundingClientRect();
      if (rect.height > 0 && rect.width > 0) {
        const input = box.querySelector('#contenteditable-root') ||
                      box.querySelector('[contenteditable="true"]');
        if (input) return input;
      }
    }

    return null;
  }

  /**
   * Xóa nội dung trong contenteditable
   */
  clearContentEditable(inputEl) {
    if (!inputEl) return;
    inputEl.focus();
    document.execCommand('selectAll', false, null);
    document.execCommand('delete', false, null);
  }

  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
