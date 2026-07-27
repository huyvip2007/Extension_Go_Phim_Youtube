/**
 * CommentBoxView.js (V2 - Hoàn toàn viết lại)
 * Floating Panel với 2 tab: Bình luận mới / Phản hồi + danh sách comment scan.
 * Inject vào trang YouTube thông qua MutationObserver.
 * Kiến trúc: View Layer
 */
import { i18n } from '../../utils/i18n.js';

export class CommentBoxView {
  constructor() {
    this.panelEl = null;
    this.isMinimized = false;

    // Callbacks (set bởi Controller)
    this.onModeChange = null;
    this.onScan = null;
    this.onSelectComment = null;
    this.onTypeNewComment = null;
    this.onTypeReply = null;
    this.onStop = null;
    this.onSpeedChange = null;
    this.onTyposChange = null;
    this.onLangToggle = null;

    // Cached DOM refs
    this._refs = {};
  }

  /**
   * Render floating panel và inject vào trang YouTube
   */
  render() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('yt-human-typer-panel')) return;

    // Tạo panel element
    this.panelEl = document.createElement('div');
    this.panelEl.id = 'yt-human-typer-panel';
    this.panelEl.innerHTML = this._buildHTML();

    document.body.appendChild(this.panelEl);
    this._cacheRefs();
    this._bindEvents();
    this.updateTexts();
  }

  _buildHTML() {
    return `
<div class="yht-wrapper">
  <!-- Header -->
  <div class="yht-header" id="yht-header">
    <div class="yht-title">
      <span class="yht-logo">✨</span>
      <span id="yht-title-text">YouTube Human Typer</span>
    </div>
    <div class="yht-header-actions">
      <button id="yht-btn-lang" class="yht-lang-btn" title="Đổi ngôn ngữ">VI</button>
      <button id="yht-btn-minimize" class="yht-icon-btn" title="Thu nhỏ">─</button>
    </div>
  </div>

  <!-- Body (ẩn khi minimize) -->
  <div id="yht-body">
    <!-- Tab Bar -->
    <div class="yht-tabs">
      <button class="yht-tab active" id="yht-tab-new" data-mode="new">
        💬 <span id="yht-tab-new-text">Bình luận mới</span>
      </button>
      <button class="yht-tab" id="yht-tab-reply" data-mode="reply">
        ↩️ <span id="yht-tab-reply-text">Phản hồi</span>
      </button>
    </div>

    <!-- Settings Row -->
    <div class="yht-settings">
      <div class="yht-speed-btns" id="yht-speed-group">
        <button class="yht-speed-btn" data-wpm="100" id="yht-spd-fast">Nhanh</button>
        <button class="yht-speed-btn active" data-wpm="60" id="yht-spd-normal">Tự nhiên</button>
        <button class="yht-speed-btn" data-wpm="30" id="yht-spd-slow">Chậm</button>
      </div>
      <label class="yht-toggle-row">
        <span id="yht-typos-label">Typos</span>
        <input type="checkbox" id="yht-check-typos" checked>
      </label>
    </div>

    <!-- Panel: Bình luận mới -->
    <div id="yht-panel-new" class="yht-panel">
      <textarea id="yht-new-textarea" rows="4" 
        placeholder="Nhập nội dung bình luận vào đây..."></textarea>
      <div class="yht-action-row">
        <button id="yht-btn-type-new" class="yht-btn yht-btn-primary">
          ▶ <span id="yht-btn-new-text">Gõ bình luận mới</span>
        </button>
        <button id="yht-btn-stop-new" class="yht-btn yht-btn-stop yht-hidden">
          ⏹ <span>Dừng</span>
        </button>
      </div>
    </div>

    <!-- Panel: Phản hồi -->
    <div id="yht-panel-reply" class="yht-panel yht-hidden">
      <!-- Scan button -->
      <div class="yht-scan-row">
        <button id="yht-btn-scan" class="yht-btn yht-btn-scan">
          🔍 <span id="yht-btn-scan-text">Quét bình luận</span>
        </button>
        <span id="yht-scan-count" class="yht-scan-count"></span>
      </div>

      <!-- Comment List -->
      <div id="yht-comment-list" class="yht-comment-list">
        <p id="yht-list-empty" class="yht-list-empty">
          Nhấn "Quét bình luận" để tải danh sách
        </p>
      </div>

      <!-- Selected comment info -->
      <div id="yht-selected-info" class="yht-selected-info yht-hidden">
        <span class="yht-selected-label">↩️</span>
        <span id="yht-selected-author" class="yht-selected-author"></span>
        <span id="yht-selected-snippet" class="yht-selected-snippet"></span>
      </div>

      <!-- Reply textarea -->
      <textarea id="yht-reply-textarea" rows="3" 
        placeholder="Nhập nội dung phản hồi..."></textarea>
      <div class="yht-action-row">
        <button id="yht-btn-type-reply" class="yht-btn yht-btn-primary">
          ▶ <span id="yht-btn-reply-text">Gõ phản hồi</span>
        </button>
        <button id="yht-btn-stop-reply" class="yht-btn yht-btn-stop yht-hidden">
          ⏹ <span>Dừng</span>
        </button>
      </div>
    </div>

    <!-- Status Bar -->
    <div class="yht-status" id="yht-status-bar">
      <span class="yht-status-dot ready" id="yht-status-dot"></span>
      <span id="yht-status-text">Sẵn sàng</span>
    </div>
  </div>
</div>
    `;
  }

  _cacheRefs() {
    const $ = (id) => document.getElementById(id);
    this._refs = {
      body: $('yht-body'),
      btnMinimize: $('yht-btn-minimize'),
      btnLang: $('yht-btn-lang'),
      tabNew: $('yht-tab-new'),
      tabReply: $('yht-tab-reply'),
      panelNew: $('yht-panel-new'),
      panelReply: $('yht-panel-reply'),
      speedBtns: document.querySelectorAll('.yht-speed-btn'),
      checkTypos: $('yht-check-typos'),
      newTextarea: $('yht-new-textarea'),
      btnTypeNew: $('yht-btn-type-new'),
      btnStopNew: $('yht-btn-stop-new'),
      btnScan: $('yht-btn-scan'),
      scanCount: $('yht-scan-count'),
      commentList: $('yht-comment-list'),
      listEmpty: $('yht-list-empty'),
      selectedInfo: $('yht-selected-info'),
      selectedAuthor: $('yht-selected-author'),
      selectedSnippet: $('yht-selected-snippet'),
      replyTextarea: $('yht-reply-textarea'),
      btnTypeReply: $('yht-btn-type-reply'),
      btnStopReply: $('yht-btn-stop-reply'),
      statusDot: $('yht-status-dot'),
      statusText: $('yht-status-text'),
      // i18n text targets
      titleText: $('yht-title-text'),
      tabNewText: $('yht-tab-new-text'),
      tabReplyText: $('yht-tab-reply-text'),
      typosLabel: $('yht-typos-label'),
      btnScanText: $('yht-btn-scan-text'),
      btnNewText: $('yht-btn-new-text'),
      btnReplyText: $('yht-btn-reply-text'),
      spdFast: $('yht-spd-fast'),
      spdNormal: $('yht-spd-normal'),
      spdSlow: $('yht-spd-slow')
    };
  }

  _bindEvents() {
    const r = this._refs;

    // Minimize toggle
    if (r.btnMinimize) {
      r.btnMinimize.onclick = () => {
        this.isMinimized = !this.isMinimized;
        if (r.body) r.body.classList.toggle('yht-hidden', this.isMinimized);
        r.btnMinimize.textContent = this.isMinimized ? '+' : '─';
      };
    }

    // Language toggle
    if (r.btnLang) {
      r.btnLang.onclick = () => {
        if (this.onLangToggle) this.onLangToggle();
        const lang = i18n.getLanguage();
        r.btnLang.textContent = lang.toUpperCase();
      };
    }

    // Tab switching
    if (r.tabNew) {
      r.tabNew.onclick = () => {
        r.tabNew.classList.add('active');
        r.tabReply.classList.remove('active');
        r.panelNew.classList.remove('yht-hidden');
        r.panelReply.classList.add('yht-hidden');
        if (this.onModeChange) this.onModeChange('new');
      };
    }
    if (r.tabReply) {
      r.tabReply.onclick = () => {
        r.tabReply.classList.add('active');
        r.tabNew.classList.remove('active');
        r.panelReply.classList.remove('yht-hidden');
        r.panelNew.classList.add('yht-hidden');
        if (this.onModeChange) this.onModeChange('reply');
      };
    }

    // Speed buttons
    if (r.speedBtns) {
      r.speedBtns.forEach(btn => {
        btn.onclick = () => {
          r.speedBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          if (this.onSpeedChange) this.onSpeedChange(parseInt(btn.dataset.wpm, 10));
        };
      });
    }

    // Typos toggle
    if (r.checkTypos) {
      r.checkTypos.onchange = (e) => {
        if (this.onTyposChange) this.onTyposChange(e.target.checked);
      };
    }

    // Scan button
    if (r.btnScan) {
      r.btnScan.onclick = () => {
        if (this.onScan) this.onScan();
      };
    }

    // Type new comment
    if (r.btnTypeNew) {
      r.btnTypeNew.onclick = () => {
        const text = r.newTextarea ? r.newTextarea.value : '';
        if (this.onTypeNewComment) this.onTypeNewComment(text);
      };
    }
    if (r.btnStopNew) {
      r.btnStopNew.onclick = () => {
        if (this.onStop) this.onStop();
      };
    }

    // Type reply
    if (r.btnTypeReply) {
      r.btnTypeReply.onclick = () => {
        const text = r.replyTextarea ? r.replyTextarea.value : '';
        if (this.onTypeReply) this.onTypeReply(text);
      };
    }
    if (r.btnStopReply) {
      r.btnStopReply.onclick = () => {
        if (this.onStop) this.onStop();
      };
    }

    // Drag to move panel
    this._makeDraggable(document.querySelector('#yt-human-typer-panel .yht-header'));
  }

  /**
   * Cho phép kéo panel
   */
  _makeDraggable(handle) {
    if (!handle || !this.panelEl) return;
    let isDragging = false, startX, startY, initLeft, initTop;

    handle.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      const rect = this.panelEl.getBoundingClientRect();
      initLeft = rect.left;
      initTop = rect.top;
      e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      this.panelEl.style.left = `${initLeft + dx}px`;
      this.panelEl.style.top = `${initTop + dy}px`;
      this.panelEl.style.right = 'auto';
      this.panelEl.style.bottom = 'auto';
    });

    document.addEventListener('mouseup', () => { isDragging = false; });
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  updateTexts() {
    const r = this._refs;
    if (!r.titleText) return;

    const lang = i18n.getLanguage();
    if (r.btnLang) r.btnLang.textContent = lang.toUpperCase();
    if (r.titleText) r.titleText.textContent = i18n.t('popup_title');
    if (r.tabNewText) r.tabNewText.textContent = i18n.t('tab_new');
    if (r.tabReplyText) r.tabReplyText.textContent = i18n.t('tab_reply');
    if (r.typosLabel) r.typosLabel.textContent = i18n.t('typos_label_short');
    if (r.btnScanText) r.btnScanText.textContent = i18n.t('btn_scan');
    if (r.btnNewText) r.btnNewText.textContent = i18n.t('btn_type_new');
    if (r.btnReplyText) r.btnReplyText.textContent = i18n.t('btn_type_reply');
    if (r.spdFast) r.spdFast.textContent = i18n.t('speed_fast_short');
    if (r.spdNormal) r.spdNormal.textContent = i18n.t('speed_normal_short');
    if (r.spdSlow) r.spdSlow.textContent = i18n.t('speed_slow_short');
    if (r.newTextarea) r.newTextarea.placeholder = i18n.t('new_placeholder');
    if (r.replyTextarea) r.replyTextarea.placeholder = i18n.t('reply_placeholder');
  }

  /**
   * Render danh sách comment trong reply panel
   * @param {CommentData[]} comments
   */
  renderCommentList(comments) {
    const r = this._refs;
    if (!r.commentList) return;

    r.commentList.innerHTML = '';

    if (!comments || comments.length === 0) {
      const p = document.createElement('p');
      p.className = 'yht-list-empty';
      p.textContent = i18n.t('list_empty');
      r.commentList.appendChild(p);
      if (r.scanCount) r.scanCount.textContent = '';
      return;
    }

    if (r.scanCount) {
      r.scanCount.textContent = `${comments.length} BL`;
    }

    comments.forEach((c, idx) => {
      const item = document.createElement('div');
      item.className = 'yht-comment-item';
      item.innerHTML = `
        <div class="yht-comment-author">${this._escapeHtml(c.author)}</div>
        <div class="yht-comment-snippet">${this._escapeHtml(c.snippet || c.text.substring(0, 55))}${c.text.length > 55 ? '...' : ''}</div>
      `;

      const selectBtn = document.createElement('button');
      selectBtn.className = 'yht-select-btn';
      selectBtn.textContent = '↩️ Chọn';
      selectBtn.onclick = (e) => {
        e.stopPropagation();
        // Highlight
        document.querySelectorAll('.yht-comment-item').forEach(el => el.classList.remove('selected'));
        item.classList.add('selected');
        if (this.onSelectComment) this.onSelectComment(idx);
      };

      item.appendChild(selectBtn);
      r.commentList.appendChild(item);
    });
  }

  /**
   * Hiển thị comment đang được chọn để reply
   * @param {CommentData|null} comment
   */
  setSelectedComment(comment) {
    const r = this._refs;
    if (!r.selectedInfo) return;

    if (!comment) {
      r.selectedInfo.classList.add('yht-hidden');
      return;
    }

    r.selectedInfo.classList.remove('yht-hidden');
    if (r.selectedAuthor) r.selectedAuthor.textContent = comment.author;
    if (r.selectedSnippet) r.selectedSnippet.textContent =
      comment.snippet ? `"${comment.snippet.substring(0, 40)}..."` : '';
  }

  /**
   * Cập nhật trạng thái typing (hiển thị nút Stop, ẩn nút Type)
   * @param {boolean} isTyping
   */
  setTypingState(isTyping) {
    const r = this._refs;
    if (!r.btnTypeNew) return;

    r.btnTypeNew.classList.toggle('yht-hidden', isTyping);
    r.btnStopNew.classList.toggle('yht-hidden', !isTyping);
    r.btnTypeReply.classList.toggle('yht-hidden', isTyping);
    r.btnStopReply.classList.toggle('yht-hidden', !isTyping);
  }

  /**
   * Cập nhật thanh status
   * @param {'ready'|'typing'|'scanning'|'activating'|'done'|'error'} type
   * @param {string} text
   */
  setStatus(type, text) {
    const r = this._refs;
    if (!r.statusDot || !r.statusText) return;

    r.statusDot.className = `yht-status-dot ${type}`;
    r.statusText.textContent = text;
  }

  /**
   * Hiển thị lỗi tạm thời
   * @param {string} message
   */
  showError(message) {
    this.setStatus('error', `⚠️ ${message}`);
    setTimeout(() => {
      this.setStatus('ready', i18n.t('status_ready'));
    }, 4000);
  }

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text || ''));
    return div.innerHTML;
  }
}
