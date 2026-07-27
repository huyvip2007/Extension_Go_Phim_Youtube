/**
 * ContentController.js (V2 - Hoàn toàn viết lại)
 * Điều phối toàn bộ luồng: Scan → Activate → Type trên trang YouTube.
 * Kiến trúc: Controller Layer
 */
import { SettingsModel } from '../models/SettingsModel.js';
import { CommentScanModel } from '../models/CommentScanModel.js';
import { CommentBoxView } from '../views/content/CommentBoxView.js';
import { HumanTyperService } from '../services/HumanTyperService.js';
import { YouTubeDOMScanner } from '../core/YouTubeDOMScanner.js';
import { YouTubeActivator } from '../core/YouTubeActivator.js';
import { i18n } from '../utils/i18n.js';

export class ContentController {
  constructor() {
    this.settingsModel = new SettingsModel();
    this.scanModel = new CommentScanModel();
    this.scanner = new YouTubeDOMScanner();
    this.activator = new YouTubeActivator();
    this.typerService = new HumanTyperService();
    this.view = new CommentBoxView();

    // Trạng thái hiện tại
    this.currentMode = 'new'; // 'new' | 'reply'
    this.isRunning = false;

    this._init();
  }

  async _init() {
    await this.settingsModel.load();
    i18n.setLanguage(this.settingsModel.language);

    // Render floating bar
    this.view.render();
    this._bindViewEvents();
    this._listenChromeMessages();
    this._watchNavigation();
  }

  // ─── View Event Bindings ─────────────────────────────────────────────────

  _bindViewEvents() {
    // Chuyển tab: Bình luận mới / Phản hồi
    this.view.onModeChange = (mode) => {
      this.currentMode = mode;
    };

    // Quét trang
    this.view.onScan = () => {
      this._handleScan();
    };

    // Chọn comment để reply
    this.view.onSelectComment = (index) => {
      this.scanModel.select(index);
      this.view.setSelectedComment(this.scanModel.getSelected());
    };

    // Bắt đầu gõ bình luận mới
    this.view.onTypeNewComment = async (text) => {
      if (!text || !text.trim()) {
        this.view.showError(i18n.t('error_empty_text'));
        return;
      }
      await this._handleTypeNewComment(text.trim());
    };

    // Bắt đầu gõ phản hồi
    this.view.onTypeReply = async (text) => {
      if (!text || !text.trim()) {
        this.view.showError(i18n.t('error_empty_text'));
        return;
      }
      const selected = this.scanModel.getSelected();
      if (!selected) {
        this.view.showError(i18n.t('error_no_comment_selected'));
        return;
      }
      await this._handleTypeReply(selected, text.trim());
    };

    // Dừng gõ
    this.view.onStop = () => {
      this.typerService.stop();
      this.isRunning = false;
      this.view.setTypingState(false);
      this.view.setStatus('ready', i18n.t('status_ready'));
    };

    // Thay đổi cài đặt
    this.view.onSpeedChange = async (wpm) => {
      await this.settingsModel.update({ wpm });
    };

    this.view.onTyposChange = async (enabled) => {
      await this.settingsModel.update({ enableTypos: enabled });
    };

    this.view.onLangToggle = async () => {
      const next = this.settingsModel.language === 'vi' ? 'en' : 'vi';
      await this.settingsModel.update({ language: next });
      i18n.setLanguage(next);
      this.view.updateTexts();
    };
  }

  // ─── Core Handlers ───────────────────────────────────────────────────────

  /**
   * Quét tất cả bình luận trên trang
   */
  _handleScan() {
    if (!this.scanner.isYouTubeWatchPage()) {
      this.view.showError(i18n.t('error_not_youtube'));
      return;
    }

    this.view.setStatus('scanning', i18n.t('status_scanning'));

    const comments = this.scanner.scanAllComments();
    this.scanModel.update(comments);

    if (comments.length === 0) {
      this.view.setStatus('ready', i18n.t('status_scan_empty'));
      this.view.renderCommentList([]);
    } else {
      this.view.setStatus('ready', i18n.t('status_scan_done', { count: comments.length }));
      this.view.renderCommentList(comments);
    }
  }

  /**
   * Gõ bình luận mới
   * @param {string} text
   */
  async _handleTypeNewComment(text) {
    if (this.isRunning) return;
    this.isRunning = true;

    this.view.setTypingState(true);
    this.view.setStatus('activating', i18n.t('status_activating'));

    try {
      // Kích hoạt ô nhập
      const inputEl = await this.activator.activateNewCommentBox();

      // Xóa nội dung cũ nếu có
      this.activator.clearContentEditable(inputEl);
      await this._sleep(200);

      // Bắt đầu gõ
      this.view.setStatus('typing', i18n.t('status_typing'));

      this.typerService.setConfig({
        wpm: this.settingsModel.wpm,
        enableTypos: this.settingsModel.enableTypos,
        typoProbability: this.settingsModel.typoProbability
      });

      this.typerService.onProgress = (current, total) => {
        const pct = Math.round((current / total) * 100);
        this.view.setStatus('typing', `${i18n.t('status_typing')} ${pct}%`);
      };

      const finished = await this.typerService.typeIntoElement(inputEl, text);

      if (finished) {
        this.view.setStatus('done', i18n.t('status_done_comment'));
      } else {
        this.view.setStatus('ready', i18n.t('status_stopped'));
      }

    } catch (err) {
      this.view.showError(err.message || i18n.t('error_generic'));
      this.view.setStatus('error', i18n.t('status_error'));
    } finally {
      this.isRunning = false;
      this.view.setTypingState(false);
    }
  }

  /**
   * Gõ phản hồi cho một comment
   * @param {CommentData} commentData
   * @param {string} text
   */
  async _handleTypeReply(commentData, text) {
    if (this.isRunning) return;
    this.isRunning = true;

    this.view.setTypingState(true);
    this.view.setStatus('activating', i18n.t('status_activating'));

    try {
      // Kích hoạt ô nhập phản hồi
      const replyInput = await this.activator.activateReplyBox(commentData);

      await this._sleep(200);

      // Bắt đầu gõ
      this.view.setStatus('typing', i18n.t('status_typing'));

      this.typerService.setConfig({
        wpm: this.settingsModel.wpm,
        enableTypos: this.settingsModel.enableTypos,
        typoProbability: this.settingsModel.typoProbability
      });

      this.typerService.onProgress = (current, total) => {
        const pct = Math.round((current / total) * 100);
        this.view.setStatus('typing', `${i18n.t('status_typing')} ${pct}%`);
      };

      const finished = await this.typerService.typeIntoElement(replyInput, text);

      if (finished) {
        this.view.setStatus('done', i18n.t('status_done_reply'));
      } else {
        this.view.setStatus('ready', i18n.t('status_stopped'));
      }

    } catch (err) {
      this.view.showError(err.message || i18n.t('error_generic'));
      this.view.setStatus('error', i18n.t('status_error'));
    } finally {
      this.isRunning = false;
      this.view.setTypingState(false);
    }
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  /**
   * Theo dõi navigation (YouTube SPA thay đổi URL không reload trang)
   */
  _watchNavigation() {
    if (typeof window === 'undefined') return;

    let lastUrl = window.location.href;
    const observer = new MutationObserver(() => {
      if (window.location.href !== lastUrl) {
        lastUrl = window.location.href;
        // Reset khi chuyển video
        this.scanModel.clear();
        this.view.renderCommentList([]);
        this.view.setStatus('ready', i18n.t('status_ready'));
        this.view.setSelectedComment(null);
      }
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  /**
   * Lắng nghe messages từ Popup
   */
  _listenChromeMessages() {
    if (typeof chrome === 'undefined' || !chrome.runtime?.onMessage) return;

    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg.action === 'UPDATE_SETTINGS' && msg.settings) {
        const s = msg.settings;
        if (s.language) {
          this.settingsModel.language = s.language;
          i18n.setLanguage(s.language);
          this.view.updateTexts();
        }
        if (s.wpm) this.settingsModel.wpm = s.wpm;
        if (s.enableTypos !== undefined) this.settingsModel.enableTypos = s.enableTypos;
        sendResponse({ success: true });
      }
      return true;
    });
  }

  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

