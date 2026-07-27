/**
 * SettingsModel.js
 * Quản lý cấu hình người dùng: WPM, Typos, Language, AutoScroll.
 * Lưu vào chrome.storage.local (fallback: localStorage khi test).
 * Kiến trúc: Model Layer
 */
import { storageService } from '../services/StorageService.js';

const STORAGE_KEY = 'yt_typer_settings_v2';

const DEFAULT_SETTINGS = {
  language: 'vi',        // vi | en
  wpm: 60,              // 30 | 60 | 100
  enableTypos: true,    // true = giả lập gõ sai
  typoProbability: 0.02 // 2% xác suất gõ nhầm
};

export class SettingsModel {
  constructor() {
    this.language = DEFAULT_SETTINGS.language;
    this.wpm = DEFAULT_SETTINGS.wpm;
    this.enableTypos = DEFAULT_SETTINGS.enableTypos;
    this.typoProbability = DEFAULT_SETTINGS.typoProbability;
  }

  /**
   * Tải cài đặt từ storage
   */
  async load() {
    const stored = await storageService.get(STORAGE_KEY, null);
    if (stored && typeof stored === 'object') {
      this.language = stored.language || DEFAULT_SETTINGS.language;
      this.wpm = stored.wpm || DEFAULT_SETTINGS.wpm;
      this.enableTypos = stored.enableTypos !== undefined
        ? stored.enableTypos
        : DEFAULT_SETTINGS.enableTypos;
      this.typoProbability = stored.typoProbability || DEFAULT_SETTINGS.typoProbability;
    }
    return this;
  }

  /**
   * Cập nhật và lưu cài đặt
   * @param {Partial<typeof DEFAULT_SETTINGS>} changes
   */
  async update(changes) {
    if (changes.language !== undefined) this.language = changes.language;
    if (changes.wpm !== undefined) this.wpm = changes.wpm;
    if (changes.enableTypos !== undefined) this.enableTypos = changes.enableTypos;
    if (changes.typoProbability !== undefined) this.typoProbability = changes.typoProbability;

    await storageService.set(STORAGE_KEY, this.get());
  }

  /**
   * Lấy toàn bộ settings dạng plain object
   * @returns {object}
   */
  get() {
    return {
      language: this.language,
      wpm: this.wpm,
      enableTypos: this.enableTypos,
      typoProbability: this.typoProbability
    };
  }
}
