export class CommentModel {
  constructor() {
    this.storageKey = 'youtube_human_typer_comments';
    this.defaultTemplates = [
      { id: '1', title: 'Khen ngợi video', content: 'Video rất hay và ý nghĩa, cảm ơn admin đã chia sẻ nhé! 👍' },
      { id: '2', title: 'Hỏi thêm thông tin', content: 'Cho mình hỏi thêm về phần hướng dẫn ở giữa video được không bạn?' },
      { id: '3', title: 'Ủng hộ kênh', content: 'Đã like và subscribe ủng hộ kênh. Chúc kênh ngày càng phát triển mạnh mẽ!' },
      { id: '4', title: 'English Praise', content: 'Awesome video! Really appreciate the detailed explanation and effort you put into this!' }
    ];
    this.templates = [...this.defaultTemplates];
    this.queue = [];
  }

  async loadTemplates() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.get([this.storageKey], (result) => {
          this.templates = result[this.storageKey] || this.defaultTemplates;
          resolve(this.templates);
        });
      });
    }
    return Promise.resolve(this.templates);
  }

  async saveTemplates(newTemplates) {
    this.templates = newTemplates;
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [this.storageKey]: this.templates }, () => {
          resolve(this.templates);
        });
      });
    }
    return Promise.resolve(this.templates);
  }

  addTemplate(title, content) {
    const newTemplate = {
      id: Date.now().toString(),
      title: title || 'Mẫu bình luận',
      content
    };
    this.templates.push(newTemplate);
    return this.saveTemplates(this.templates);
  }

  deleteTemplate(id) {
    this.templates = this.templates.filter(t => t.id !== id);
    return this.saveTemplates(this.templates);
  }

  getTemplateById(id) {
    return this.templates.find(t => t.id === id) || null;
  }

  addToQueue(content) {
    if (content && typeof content === 'string') {
      this.queue.push({ id: Date.now().toString(), content });
    }
  }

  getNextInQueue() {
    return this.queue.shift() || null;
  }

  clearQueue() {
    this.queue = [];
  }
}
