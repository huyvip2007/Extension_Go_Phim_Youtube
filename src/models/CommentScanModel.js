/**
 * CommentScanModel.js
 * Lưu trữ kết quả scan comments từ YouTubeDOMScanner.
 * Kiến trúc: Model Layer
 */
export class CommentScanModel {
  constructor() {
    /** @type {CommentData[]} */
    this.comments = [];
    this.lastScanTime = null;
    this.selectedCommentIndex = null;
  }

  /**
   * Cập nhật danh sách comments từ scan
   * @param {CommentData[]} comments
   */
  update(comments) {
    this.comments = comments || [];
    this.lastScanTime = new Date();
    // Reset selection nếu index out of bounds
    if (this.selectedCommentIndex !== null && this.selectedCommentIndex >= this.comments.length) {
      this.selectedCommentIndex = null;
    }
  }

  /**
   * Chọn một comment để reply
   * @param {number} index
   */
  select(index) {
    if (index >= 0 && index < this.comments.length) {
      this.selectedCommentIndex = index;
    }
  }

  /**
   * Lấy comment đang được chọn
   * @returns {CommentData|null}
   */
  getSelected() {
    if (this.selectedCommentIndex === null) return null;
    return this.comments[this.selectedCommentIndex] || null;
  }

  /**
   * Lấy tất cả comments
   * @returns {CommentData[]}
   */
  getAll() {
    return this.comments;
  }

  /**
   * Xóa toàn bộ kết quả scan
   */
  clear() {
    this.comments = [];
    this.lastScanTime = null;
    this.selectedCommentIndex = null;
  }

  /**
   * Số comment đã scan được
   * @returns {number}
   */
  get count() {
    return this.comments.length;
  }

  /**
   * Đã có comment được chọn chưa
   * @returns {boolean}
   */
  get hasSelection() {
    return this.selectedCommentIndex !== null;
  }
}
