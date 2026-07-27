// Background Service Worker for YouTube Human Typer Extension (MV3)
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('YouTube Human Typer Extension installed successfully.');
    // Set default settings on install
    chrome.storage.local.set({
      yt_typer_settings: {
        language: 'vi',
        wpm: 60,
        enableTypos: true,
        typoProbability: 0.02
      },
      yt_typer_templates: [
        { id: '1', title: 'Khen ngợi 1', content: 'Video rất hay và ý nghĩa, cảm ơn bạn đã chia sẻ!' },
        { id: '2', title: 'Khen ngợi 2', content: 'Nội dung cực kỳ chất lượng, mong kênh ra thêm nhiều video tương tự.' },
        { id: '3', title: 'Hỏi đáp 1', content: 'Bạn có thể làm thêm video hướng dẫn chi tiết về phần này được không?' },
        { id: '4', title: 'Ủng hộ 1', content: 'Đã like và subscribe! Chúc kênh ngày càng phát triển mạnh mẽ hơn.' }
      ]
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Handle background tasks if needed
  sendResponse({ status: 'received' });
  return true;
});
