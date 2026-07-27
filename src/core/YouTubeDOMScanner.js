/**
 * YouTubeDOMScanner.js
 * Quét và định vị các element thật trên trang YouTube.
 * Không hardcode giá trị – luôn scan runtime.
 * Kiến trúc: Service Layer (Core)
 */
export class YouTubeDOMScanner {
  constructor() {
    // Selectors theo thứ tự ưu tiên (stable IDs trước, fallback attribute sau)
    this.SELECTORS = {
      // Ô nhập bình luận mới
      placeholder: [
        'ytd-comment-simplebox-renderer #simplebox-placeholder',
        'ytd-comment-simplebox-renderer .yt-simple-endpoint'
      ],
      newCommentBox: [
        'ytd-comment-simplebox-renderer ytd-commentbox',
        '#comment-simplebox-placeholder ~ ytd-commentbox'
      ],
      commentInput: [
        'ytd-commentbox #contenteditable-root',
        'ytd-commentbox div[contenteditable="true"]',
        '#contenteditable-root[contenteditable="true"]'
      ],
      submitBtn: [
        'ytd-commentbox #submit-button',
        'ytd-commentbox ytd-button-renderer#submit-button',
        'ytd-commentbox button[aria-label]'
      ],
      cancelBtn: [
        'ytd-commentbox #cancel-button',
        'ytd-commentbox ytd-button-renderer#cancel-button'
      ],
      // Comment items
      commentThreads: [
        'ytd-comment-thread-renderer',
        'ytd-comments ytd-item-section-renderer ytd-comment-thread-renderer'
      ],
      commentRenderer: [
        'ytd-comment-renderer',
        'ytd-comment-view-model'
      ],
      commentAuthor: [
        '#author-text yt-formatted-string',
        '#author-text span',
        '#header-author #author-text'
      ],
      commentText: [
        '#content-text yt-formatted-string',
        '#content-text',
        '#body #comment #content #content-text'
      ],
      replyBtn: [
        '#reply-button-end',
        'ytd-comment-action-buttons-renderer #reply-button-end',
        'ytd-comment-action-buttons-renderer button[aria-label*="ả hồi"]',
        'ytd-comment-action-buttons-renderer button[aria-label*="eply"]'
      ],
      replyContainer: [
        'ytd-comment-replies-renderer',
        '#replies ytd-comment-replies-renderer'
      ],
      replyInputBox: [
        'ytd-comment-replies-renderer ytd-commentbox #contenteditable-root',
        'ytd-comment-replies-renderer div[contenteditable="true"]'
      ],
      replySubmitBtn: [
        'ytd-comment-replies-renderer ytd-commentbox #submit-button',
        'ytd-comment-replies-renderer #submit-button'
      ],
      // Container chính
      commentsSection: [
        'ytd-comments',
        'ytd-item-section-renderer ytd-comments-header-renderer'
      ]
    };
  }

  /**
   * Tìm element đầu tiên match với danh sách selectors (fallback chain)
   * @param {string[]} selectors
   * @param {Element} root - document hoặc element cụ thể
   * @returns {Element|null}
   */
  findElement(selectors, root = document) {
    for (const sel of selectors) {
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
        // selector không hợp lệ, bỏ qua
      }
    }
    return null;
  }

  /**
   * Tìm tất cả elements match với danh sách selectors
   * @param {string[]} selectors
   * @param {Element} root
   * @returns {Element[]}
   */
  findAllElements(selectors, root = document) {
    for (const sel of selectors) {
      try {
        const els = root.querySelectorAll(sel);
        if (els.length > 0) return Array.from(els);
      } catch (e) {
        // bỏ qua
      }
    }
    return [];
  }

  /**
   * Tìm placeholder của ô nhập bình luận mới (cần click trước)
   * @returns {Element|null}
   */
  findCommentPlaceholder() {
    return this.findElement(this.SELECTORS.placeholder);
  }

  /**
   * Tìm ô input bình luận mới (sau khi đã click placeholder)
   * @returns {Element|null}
   */
  findNewCommentInput() {
    return this.findElement(this.SELECTORS.commentInput);
  }

  /**
   * Tìm nút gửi bình luận mới
   * @returns {Element|null}
   */
  findNewCommentSubmit() {
    return this.findElement(this.SELECTORS.submitBtn);
  }

  /**
   * Quét tất cả comment threads trên trang
   * @returns {CommentData[]} - Mảng các object comment đã parse
   */
  scanAllComments() {
    const threads = this.findAllElements(this.SELECTORS.commentThreads);
    const results = [];

    threads.forEach((thread, index) => {
      const renderer = this.findElement(this.SELECTORS.commentRenderer, thread);
      if (!renderer) return;

      const authorEl = this.findElement(this.SELECTORS.commentAuthor, renderer);
      const textEl = this.findElement(this.SELECTORS.commentText, renderer);
      const replyBtn = this.findElement(this.SELECTORS.replyBtn, renderer);

      results.push({
        index,
        author: authorEl ? (authorEl.textContent || '').trim() : `Comment #${index + 1}`,
        text: textEl ? (textEl.textContent || '').trim() : '',
        snippet: textEl ? (textEl.textContent || '').trim().substring(0, 60) : '',
        threadElement: thread,
        rendererElement: renderer,
        replyButton: replyBtn,
        hasReplyBtn: !!replyBtn
      });
    });

    return results;
  }

  /**
   * Tìm ô nhập reply TRONG một comment thread cụ thể
   * @param {Element} threadElement - ytd-comment-thread-renderer
   * @returns {Element|null}
   */
  findReplyInputInThread(threadElement) {
    if (!threadElement) return null;
    return this.findElement(this.SELECTORS.replyInputBox, threadElement) ||
           this.findElement(this.SELECTORS.commentInput, threadElement);
  }

  /**
   * Tìm nút submit reply trong một thread
   * @param {Element} threadElement
   * @returns {Element|null}
   */
  findReplySubmitInThread(threadElement) {
    if (!threadElement) return null;
    return this.findElement(this.SELECTORS.replySubmitBtn, threadElement) ||
           this.findElement(this.SELECTORS.submitBtn, threadElement);
  }

  /**
   * Kiểm tra xem trang hiện tại có phải trang xem video YouTube không
   * @returns {boolean}
   */
  isYouTubeWatchPage() {
    if (typeof window === 'undefined') return false;
    return window.location.hostname.includes('youtube.com') &&
           window.location.pathname === '/watch';
  }

  /**
   * Kiểm tra phần comments có visible không (YouTube lazy-load)
   * @returns {boolean}
   */
  isCommentSectionVisible() {
    const section = this.findElement(this.SELECTORS.commentsSection);
    return !!section;
  }

  /**
   * Debug: In ra tất cả element tìm thấy (dùng khi development)
   * @returns {object}
   */
  debugScan() {
    return {
      isWatchPage: this.isYouTubeWatchPage(),
      isCommentVisible: this.isCommentSectionVisible(),
      placeholder: !!this.findCommentPlaceholder(),
      commentInput: !!this.findNewCommentInput(),
      submitBtn: !!this.findNewCommentSubmit(),
      commentsFound: this.scanAllComments().length,
      timestamp: new Date().toISOString()
    };
  }
}
