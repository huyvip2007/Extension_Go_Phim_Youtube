/**
 * TemplateModel.js
 * Quản lý danh sách mẫu bình luận nhanh (CRUD + lưu trữ).
 * Kiến trúc: Model Layer
 */
import { storageService } from '../services/StorageService.js';

const STORAGE_KEY = 'yt_typer_templates_v2';

const DEFAULT_TEMPLATES = [
  { id: '1', title: 'Khen ngợi 1', content: 'Video rất hay và ý nghĩa, cảm ơn bạn đã chia sẻ!' },
  { id: '2', title: 'Khen ngợi 2', content: 'Nội dung cực kỳ chất lượng, mong kênh ra thêm nhiều video tương tự.' },
  { id: '3', title: 'Hỏi đáp', content: 'Bạn có thể làm thêm video hướng dẫn chi tiết về phần này được không?' },
  { id: '4', title: 'Ủng hộ', content: 'Đã like và subscribe! Chúc kênh ngày càng phát triển mạnh mẽ hơn.' }
];

export class TemplateModel {
  constructor() {
    this._templates = [];
  }

  async load() {
    const stored = await storageService.get(STORAGE_KEY, null);
    if (stored && Array.isArray(stored) && stored.length > 0) {
      this._templates = stored;
    } else {
      this._templates = [...DEFAULT_TEMPLATES];
    }
    return this;
  }

  getAll() {
    return this._templates;
  }

  async add({ title, content }) {
    const newTpl = {
      id: Date.now().toString(),
      title,
      content
    };
    this._templates.push(newTpl);
    await storageService.set(STORAGE_KEY, this._templates);
    return newTpl;
  }

  async delete(id) {
    this._templates = this._templates.filter(t => t.id !== id);
    await storageService.set(STORAGE_KEY, this._templates);
  }
}
