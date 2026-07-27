import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { YouTubeDOMScanner } from '../../src/core/YouTubeDOMScanner.js';

/**
 * Tạo mock YouTube DOM giống thật để test scanner
 */
function createMockYouTubeDOM() {
  document.body.innerHTML = `
    <ytd-watch-flexy>
      <ytd-comments>
        <ytd-item-section-renderer>
          <!-- Comment simplebox (ô nhập mới) -->
          <ytd-comment-simplebox-renderer>
            <div id="simplebox-placeholder">Thêm bình luận...</div>
            <ytd-commentbox>
              <div id="contenteditable-root" contenteditable="true"></div>
              <div id="submit-button">
                <button>Đăng</button>
              </div>
            </ytd-commentbox>
          </ytd-comment-simplebox-renderer>

          <!-- Comment thread 1 -->
          <ytd-comment-thread-renderer id="thread-0">
            <ytd-comment-renderer>
              <div id="header-author">
                <a id="author-text"><yt-formatted-string>@GNH-r3u</yt-formatted-string></a>
              </div>
              <div id="content">
                <span id="content-text"><yt-formatted-string>❤️❤️❤️ Video hay quá!</yt-formatted-string></span>
              </div>
              <ytd-comment-action-buttons-renderer>
                <button id="reply-button-end">Phản hồi</button>
              </ytd-comment-action-buttons-renderer>
            </ytd-comment-renderer>
            <ytd-comment-replies-renderer></ytd-comment-replies-renderer>
          </ytd-comment-thread-renderer>

          <!-- Comment thread 2 -->
          <ytd-comment-thread-renderer id="thread-1">
            <ytd-comment-renderer>
              <div id="header-author">
                <a id="author-text"><yt-formatted-string>@史大行三八</yt-formatted-string></a>
              </div>
              <div id="content">
                <span id="content-text"><yt-formatted-string>Omagah mạnh thị</yt-formatted-string></span>
              </div>
              <ytd-comment-action-buttons-renderer>
                <button id="reply-button-end">Phản hồi</button>
              </ytd-comment-action-buttons-renderer>
            </ytd-comment-renderer>
            <ytd-comment-replies-renderer></ytd-comment-replies-renderer>
          </ytd-comment-thread-renderer>

        </ytd-item-section-renderer>
      </ytd-comments>
    </ytd-watch-flexy>
  `;
}

describe('YouTubeDOMScanner', () => {
  let scanner;

  beforeEach(() => {
    createMockYouTubeDOM();
    scanner = new YouTubeDOMScanner();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  // ─── findElement / findAllElements ───────────────────────

  it('should find first matching element from selector list', () => {
    const el = scanner.findElement([
      '#non-existent-id',
      'ytd-comment-simplebox-renderer'
    ]);
    expect(el).not.toBeNull();
    expect(el.tagName.toLowerCase()).toBe('ytd-comment-simplebox-renderer');
  });

  it('should return null if no selectors match', () => {
    const el = scanner.findElement(['#totally-does-not-exist', '.also-not-here']);
    expect(el).toBeNull();
  });

  it('should find all elements matching selector list', () => {
    const els = scanner.findAllElements(['ytd-comment-thread-renderer']);
    expect(els).toHaveLength(2);
  });

  // ─── findCommentPlaceholder ──────────────────────────────

  it('should find the comment placeholder element', () => {
    const placeholder = scanner.findCommentPlaceholder();
    expect(placeholder).not.toBeNull();
    expect(placeholder.id).toBe('simplebox-placeholder');
  });

  // ─── findNewCommentInput ─────────────────────────────────

  it('should find the contenteditable comment input', () => {
    const input = scanner.findNewCommentInput();
    expect(input).not.toBeNull();
    expect(input.getAttribute('contenteditable')).toBe('true');
  });

  // ─── findNewCommentSubmit ────────────────────────────────

  it('should find the submit button', () => {
    const submit = scanner.findNewCommentSubmit();
    expect(submit).not.toBeNull();
    expect(submit.id).toBe('submit-button');
  });

  // ─── scanAllComments ─────────────────────────────────────

  it('should scan all comment threads and return correct count', () => {
    const comments = scanner.scanAllComments();
    expect(comments).toHaveLength(2);
  });

  it('should extract correct author name from comment', () => {
    const comments = scanner.scanAllComments();
    expect(comments[0].author).toBe('@GNH-r3u');
    expect(comments[1].author).toBe('@史大行三八');
  });

  it('should extract correct text from comment', () => {
    const comments = scanner.scanAllComments();
    expect(comments[0].text).toContain('Video hay quá');
    expect(comments[1].text).toBe('Omagah mạnh thị');
  });

  it('should include replyButton reference in each comment', () => {
    const comments = scanner.scanAllComments();
    expect(comments[0].replyButton).not.toBeNull();
    expect(comments[0].hasReplyBtn).toBe(true);
  });

  it('should include threadElement reference in each comment', () => {
    const comments = scanner.scanAllComments();
    expect(comments[0].threadElement).not.toBeNull();
    expect(comments[0].threadElement.id).toBe('thread-0');
  });

  it('should return index for each comment', () => {
    const comments = scanner.scanAllComments();
    expect(comments[0].index).toBe(0);
    expect(comments[1].index).toBe(1);
  });

  // ─── findReplyInputInThread ──────────────────────────────

  it('should find reply input after it is injected into thread', () => {
    // Simulate YouTube injecting reply box into first thread
    const thread0 = document.getElementById('thread-0');
    const replyContainer = thread0.querySelector('ytd-comment-replies-renderer');
    replyContainer.innerHTML = `
      <ytd-commentbox>
        <div id="contenteditable-root" contenteditable="true" class="reply-input"></div>
        <div id="submit-button"><button>Trả lời</button></div>
      </ytd-commentbox>
    `;

    const replyInput = scanner.findReplyInputInThread(thread0);
    expect(replyInput).not.toBeNull();
    expect(replyInput.getAttribute('contenteditable')).toBe('true');
  });

  it('should return null if no reply input in thread', () => {
    const thread1 = document.getElementById('thread-1');
    const replyInput = scanner.findReplyInputInThread(thread1);
    // ytd-comment-replies-renderer is empty
    expect(replyInput).toBeNull();
  });

  // ─── isCommentSectionVisible ─────────────────────────────

  it('should detect YouTube comment section is visible', () => {
    expect(scanner.isCommentSectionVisible()).toBe(true);
  });

  it('should return false if comment section not present', () => {
    document.body.innerHTML = '<div>no comments</div>';
    expect(scanner.isCommentSectionVisible()).toBe(false);
  });

  // ─── debugScan ───────────────────────────────────────────

  it('should return debug info object', () => {
    const debug = scanner.debugScan();
    expect(debug).toMatchObject({
      isCommentVisible: true,
      placeholder: true,
      commentInput: true,
      submitBtn: true,
      commentsFound: 2
    });
  });
});
