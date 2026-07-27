import { i18n } from '../../utils/i18n.js';

export class PopupView {
  constructor() {
    this.elements = {
      titleText: document.getElementById('title-text'),
      btnLangVi: document.getElementById('btn-lang-vi'),
      btnLangEn: document.getElementById('btn-lang-en'),
      labelSpeed: document.getElementById('label-speed'),
      speedBtns: document.querySelectorAll('.speed-btn'),
      btnSpeedFast: document.getElementById('btn-speed-fast'),
      btnSpeedNormal: document.getElementById('btn-speed-normal'),
      btnSpeedSlow: document.getElementById('btn-speed-slow'),
      labelTypos: document.getElementById('label-typos'),
      checkTypos: document.getElementById('check-typos'),
      typosStatusText: document.getElementById('typos-status-text'),
      labelTestArea: document.getElementById('label-test-area'),
      testTextarea: document.getElementById('test-textarea'),
      btnTestType: document.getElementById('btn-test-type'),
      btnTestText: document.getElementById('btn-test-text'),
      btnStopType: document.getElementById('btn-stop-type'),
      btnStopText: document.getElementById('btn-stop-text'),
      statusBar: document.getElementById('status-bar'),
      statusIndicator: document.querySelector('.status-indicator'),
      statusText: document.getElementById('status-text'),
      labelQueue: document.getElementById('label-queue'),
      btnAddTemplate: document.getElementById('btn-add-template'),
      templateList: document.getElementById('template-list'),
      emptyQueueText: document.getElementById('empty-queue-text')
    };

    this.onSpeedChange = null;
    this.onTyposChange = null;
    this.onLangChange = null;
    this.onTestType = null;
    this.onStopType = null;
    this.onAddTemplate = null;
    this.onDeleteTemplate = null;
    this.onUseTemplate = null;

    this.initListeners();
    i18n.subscribe(() => this.updateTexts());
  }

  initListeners() {
    if (this.elements.btnLangVi) {
      this.elements.btnLangVi.addEventListener('click', () => {
        if (this.onLangChange) this.onLangChange('vi');
      });
    }
    if (this.elements.btnLangEn) {
      this.elements.btnLangEn.addEventListener('click', () => {
        if (this.onLangChange) this.onLangChange('en');
      });
    }
    this.elements.speedBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const wpm = parseInt(btn.getAttribute('data-wpm'), 10);
        this.elements.speedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (this.onSpeedChange) this.onSpeedChange(wpm);
      });
    });
    if (this.elements.checkTypos) {
      this.elements.checkTypos.addEventListener('change', (e) => {
        const enabled = e.target.checked;
        this.updateTyposText(enabled);
        if (this.onTyposChange) this.onTyposChange(enabled);
      });
    }
    if (this.elements.btnTestType) {
      this.elements.btnTestType.addEventListener('click', () => {
        const text = this.elements.testTextarea.value || this.elements.testTextarea.placeholder;
        if (this.onTestType) this.onTestType(text);
      });
    }
    if (this.elements.btnStopType) {
      this.elements.btnStopType.addEventListener('click', () => {
        if (this.onStopType) this.onStopType();
      });
    }
    if (this.elements.btnAddTemplate) {
      this.elements.btnAddTemplate.addEventListener('click', () => {
        const title = prompt(i18n.t('queue_label'), 'Mẫu mới');
        const content = prompt(i18n.t('test_placeholder'), 'Nội dung bình luận mẫu...');
        if (title && content && this.onAddTemplate) {
          this.onAddTemplate(title, content);
        }
      });
    }
  }

  setLanguageUI(lang) {
    i18n.setLanguage(lang);
    if (this.elements.btnLangVi) this.elements.btnLangVi.classList.toggle('active', lang === 'vi');
    if (this.elements.btnLangEn) this.elements.btnLangEn.classList.toggle('active', lang === 'en');
  }

  updateTexts() {
    if (this.elements.titleText) this.elements.titleText.textContent = i18n.t('popup_title');
    if (this.elements.labelSpeed) this.elements.labelSpeed.textContent = i18n.t('speed_label');
    if (this.elements.btnSpeedFast) this.elements.btnSpeedFast.textContent = i18n.t('speed_fast');
    if (this.elements.btnSpeedNormal) this.elements.btnSpeedNormal.textContent = i18n.t('speed_normal');
    if (this.elements.btnSpeedSlow) this.elements.btnSpeedSlow.textContent = i18n.t('speed_slow');
    if (this.elements.labelTypos) this.elements.labelTypos.textContent = i18n.t('typos_label');
    this.updateTyposText(this.elements.checkTypos ? this.elements.checkTypos.checked : true);
    if (this.elements.labelTestArea) this.elements.labelTestArea.textContent = i18n.t('test_area_label');
    if (this.elements.testTextarea) this.elements.testTextarea.placeholder = i18n.t('test_placeholder');
    if (this.elements.btnTestText) this.elements.btnTestText.textContent = i18n.t('btn_test_type');
    if (this.elements.btnStopText) this.elements.btnStopText.textContent = i18n.t('btn_stop_type');
    if (this.elements.labelQueue) this.elements.labelQueue.textContent = i18n.t('queue_label');
    if (this.elements.btnAddTemplate) this.elements.btnAddTemplate.textContent = i18n.t('queue_add_btn');
    if (this.elements.emptyQueueText) this.elements.emptyQueueText.textContent = i18n.t('queue_empty');
  }

  updateTyposText(enabled) {
    if (this.elements.typosStatusText) {
      this.elements.typosStatusText.textContent = enabled ? i18n.t('typos_enable') : i18n.t('typos_disable');
    }
  }

  setSpeedUI(wpm) {
    this.elements.speedBtns.forEach(btn => {
      const btnWpm = parseInt(btn.getAttribute('data-wpm'), 10);
      btn.classList.toggle('active', btnWpm === wpm);
    });
  }

  setTyposUI(enabled) {
    if (this.elements.checkTypos) {
      this.elements.checkTypos.checked = enabled;
      this.updateTyposText(enabled);
    }
  }

  setStatus(type, textKey) {
    if (this.elements.statusIndicator) {
      this.elements.statusIndicator.className = `status-indicator ${type}`;
    }
    if (this.elements.statusText) {
      this.elements.statusText.textContent = i18n.t(textKey) || textKey;
    }
    if (type === 'typing') {
      if (this.elements.btnTestType) this.elements.btnTestType.classList.add('hidden');
      if (this.elements.btnStopType) this.elements.btnStopType.classList.remove('hidden');
    } else {
      if (this.elements.btnTestType) this.elements.btnTestType.classList.remove('hidden');
      if (this.elements.btnStopType) this.elements.btnStopType.classList.add('hidden');
    }
  }

  renderTemplates(templates) {
    if (!this.elements.templateList) return;
    this.elements.templateList.innerHTML = '';
    if (!templates || templates.length === 0) {
      const p = document.createElement('p');
      p.className = 'empty-text';
      p.textContent = i18n.t('queue_empty');
      this.elements.templateList.appendChild(p);
      return;
    }

    templates.forEach(t => {
      const item = document.createElement('div');
      item.className = 'template-item';
      
      const title = document.createElement('span');
      title.className = 'template-title';
      title.textContent = `${t.title}: "${t.content}"`;
      title.title = t.content;

      const actions = document.createElement('div');
      actions.className = 'template-actions';

      const useBtn = document.createElement('button');
      useBtn.className = 'icon-btn';
      useBtn.textContent = '✍️';
      useBtn.title = 'Sử dụng mẫu này';
      useBtn.onclick = () => {
        if (this.elements.testTextarea) this.elements.testTextarea.value = t.content;
        if (this.onUseTemplate) this.onUseTemplate(t);
      };

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn';
      delBtn.textContent = '🗑️';
      delBtn.title = 'Xóa mẫu';
      delBtn.onclick = () => {
        if (this.onDeleteTemplate) this.onDeleteTemplate(t.id);
      };

      actions.appendChild(useBtn);
      actions.appendChild(delBtn);
      item.appendChild(title);
      item.appendChild(actions);
      this.elements.templateList.appendChild(item);
    });
  }
}
