(function () {
  'use strict';

  const UPLOAD_CONFIG = {
    CLOUD_NAME: 'ebahvlc8',
    UPLOAD_PRESET: 'farahat911992',
    MAX_IMAGE_MB: 10,
    MAX_VIDEO_MB: 50,
    ALLOWED_TYPES: ['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm']
  };

  /* TEMP-UPLOAD: all texts for the temporary upload feature live here (not in bot-i18n.js). */
  const TEXT = {
    ar: {
      menu: '🎥 تقييم التمرين',
      trialNotice: 'تجربة مؤقتة: الملفات دي للاختبار فقط.',
      limits: 'الحد الأقصى: الصور {image} ميجابايت، والفيديو {video} ميجابايت.',
      choose: '📎 اختار صورة أو فيديو',
      upload: '⬆️ ارفع الملف',
      cancel: 'إلغاء',
      retry: '🔄 حاول تاني',
      uploading: 'جاري الرفع...',
      cancelled: 'تم إلغاء الرفع.',
      success: 'يتم تحليل الملف ✅ الخاصية لسه تحت التجربة، وهنفعّل التحليل الذكي قريبًا.',
      disabled: 'الرفع متوقف حاليًا.',
      previewAlt: 'معاينة الملف المختار',
      progressLabel: 'تقدم رفع الملف',
      errType: 'نوع الملف غير مدعوم. اختار صورة JPG أو PNG أو WEBP، أو فيديو MP4 أو MOV أو WEBM.',
      errEmpty: 'الملف فاضي. اختار ملف تاني.',
      errImageSize: 'حجم الصورة أكبر من الحد الأقصى ({max} ميجابايت).',
      errVideoSize: 'حجم الفيديو أكبر من الحد الأقصى ({max} ميجابايت).',
      errHttp: 'تعذر رفع الملف (خطأ {status}). جرب تاني.',
      errNetwork: 'تعذر الاتصال بسيرفر الرفع. جرب تاني.',
      errTimeout: 'الرفع خد وقت أطول من المتوقع. جرب تاني.'
    },
    en: {
      menu: '🎥 Workout Evaluation',
      trialNotice: 'Temporary trial: these files are for testing only.',
      limits: 'Max size: images {image} MB, videos {video} MB.',
      choose: '📎 Choose image or video',
      upload: '⬆️ Upload file',
      cancel: 'Cancel',
      retry: '🔄 Try again',
      uploading: 'Uploading...',
      cancelled: 'Upload cancelled.',
      success: 'File received ✅ This feature is still in trial. Smart analysis will be enabled soon.',
      disabled: 'Upload is currently disabled.',
      previewAlt: 'Selected file preview',
      progressLabel: 'File upload progress',
      errType: 'Unsupported file type. Choose an image (JPG, PNG, WEBP) or a video (MP4, MOV, WEBM).',
      errEmpty: 'The file is empty. Choose another file.',
      errImageSize: 'Image is larger than the {max} MB limit.',
      errVideoSize: 'Video is larger than the {max} MB limit.',
      errHttp: 'Upload failed (error {status}). Please try again.',
      errNetwork: 'Could not reach the upload server. Please try again.',
      errTimeout: 'The upload took too long. Please try again.'
    }
  };

  const STYLE_ID = 'ss-upload-temp-style';
  const UPLOAD_STYLE = `/* TEMP-UPLOAD: styles injected by upload.js only */
.ss-upload { display: grid; gap: 9px; min-width: 0; max-width: 100%; margin-top: 2px; text-align: start; }
.ss-upload [hidden] { display: none !important; }
.ss-upload-notice { padding: 7px 9px; border-radius: 10px; border: 1px solid rgba(255, 209, 102, .28); background: rgba(255, 209, 102, .08); color: var(--warn, #ffd166); font-size: .72rem; line-height: 1.6; overflow-wrap: anywhere; }
.ss-upload-hint { margin-top: -4px; color: var(--muted, #93a3bd); font-size: .68rem; line-height: 1.5; overflow-wrap: anywhere; }
.ss-upload-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 36px; max-width: 100%; padding: 8px 12px; border-radius: 11px; border: 1px solid var(--line-strong, rgba(255,255,255,.18)); background: var(--field-bg, rgba(255,255,255,.04)); color: var(--text, #eaf1ff); font: inherit; font-size: .78rem; font-weight: 700; line-height: 1.45; text-align: center; cursor: pointer; transition: transform .15s ease, border-color .2s, background .2s, color .2s; }
.ss-upload-btn:hover:not(:disabled) { border-color: var(--accent, #c6ff3d); color: var(--accent, #c6ff3d); }
.ss-upload-btn:active:not(:disabled) { transform: scale(.98); }
.ss-upload-btn:disabled { opacity: .5; cursor: not-allowed; }
.ss-upload-btn-primary { border-color: transparent; background: var(--grad, linear-gradient(120deg, #c6ff3d 0%, #7dff9b 45%, #2ee6c5 100%)); color: #06110a; font-weight: 800; }
.ss-upload-btn-primary:hover:not(:disabled) { color: #06110a; filter: brightness(1.05); }
.ss-upload-btn:focus-visible { outline: 2px solid var(--accent-2, #2ee6c5); outline-offset: 2px; }
.ss-upload-input { display: none !important; }
.ss-upload-preview { border: 1px solid var(--line, rgba(255,255,255,.09)); border-radius: 12px; overflow: hidden; background: var(--surface-2, #111c31); }
.ss-upload-media { display: block; width: 100%; max-width: 100%; max-height: 190px; object-fit: contain; background: #000; }
.ss-upload-meta { padding: 6px 9px; color: var(--muted, #93a3bd); font-size: .68rem; line-height: 1.5; overflow-wrap: anywhere; word-break: break-word; }
.ss-upload-status { font-size: .76rem; line-height: 1.65; overflow-wrap: anywhere; word-break: break-word; }
.ss-upload-status.is-error { color: var(--danger, #ff7a7a); }
.ss-upload-status.is-success { color: var(--good, #58e08b); font-weight: 700; }
.ss-upload-status.is-muted { color: var(--muted, #93a3bd); }
.ss-upload-progress { display: grid; gap: 5px; }
.ss-upload-bar { height: 8px; border-radius: 99px; border: 1px solid var(--line, rgba(255,255,255,.09)); background: var(--field-bg, rgba(255,255,255,.04)); overflow: hidden; }
.ss-upload-bar-fill { display: block; width: 0%; height: 100%; border-radius: 99px; background: var(--grad, linear-gradient(120deg, #c6ff3d 0%, #7dff9b 45%, #2ee6c5 100%)); transition: width .15s linear; }
.ss-upload-progress-text { color: var(--muted, #93a3bd); font-size: .68rem; line-height: 1.4; }
.ss-upload-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }`;

  function currentLang() {
    try {
      if (window.SSI18N && typeof window.SSI18N.isEn === 'boolean') return window.SSI18N.isEn ? 'en' : 'ar';
    } catch (e) {}
    return (document.documentElement && document.documentElement.lang === 'en') ? 'en' : 'ar';
  }

  function tr(key, vars) {
    const lng = currentLang() === 'en' ? 'en' : 'ar';
    let value = (TEXT[lng] && TEXT[lng][key]);
    if (value === undefined) value = TEXT.ar[key];
    if (value === undefined) value = key;
    if (vars && typeof vars === 'object') {
      value = String(value).replace(/\{(\w+)\}/g, function (match, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function isConfigured() {
    return Boolean(
      String(UPLOAD_CONFIG.CLOUD_NAME || '').trim() &&
      String(UPLOAD_CONFIG.UPLOAD_PRESET || '').trim()
    );
  }

  function isAllowedType(type) {
    return UPLOAD_CONFIG.ALLOWED_TYPES.indexOf(String(type || '')) > -1;
  }

  function validateFile(file) {
    if (!file || !isAllowedType(file.type)) return { key: 'errType' };
    const isImage = file.type.indexOf('image/') === 0;
    const maxMb = isImage ? UPLOAD_CONFIG.MAX_IMAGE_MB : UPLOAD_CONFIG.MAX_VIDEO_MB;
    const maxBytes = Number(maxMb) * 1024 * 1024;
    if (!isFinite(maxBytes) || file.size > maxBytes) {
      return { key: isImage ? 'errImageSize' : 'errVideoSize', vars: { max: maxMb } };
    }
    if (file.size <= 0) return { key: 'errEmpty' };
    return null;
  }

  function formatBytes(bytes) {
    const n = Number(bytes);
    if (!isFinite(n) || n < 0) return '';
    if (n >= 1024 * 1024) {
      const mb = n / (1024 * 1024);
      return (mb >= 10 ? mb.toFixed(0) : mb.toFixed(1)) + ' MB';
    }
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return Math.round(n) + ' B';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function injectStyle() {
    try {
      if (document.getElementById(STYLE_ID)) return;
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = UPLOAD_STYLE;
      (document.head || document.documentElement).appendChild(style);
    } catch (e) {}
  }

  function registerMenuText() {
    try {
      const dict = window.SSBOT_I18N;
      if (!dict) return;
      ['ar', 'en'].forEach(function (lng) {
        if (dict[lng]) dict[lng]['upload.menu'] = TEXT[lng].menu;
      });
    } catch (e) {}
  }

  function refreshBotMenu() {
    try {
      if (!document.querySelector('.chat-panel.open')) return;
      if (window.SSChatbot && typeof window.SSChatbot.open === 'function') {
        window.SSChatbot.open();
      }
    } catch (e) {}
  }

  function initPendingMounts() {
    try {
      const nodes = document.querySelectorAll('.chat-upload-mount');
      Array.prototype.forEach.call(nodes, function (node) {
        if (node.getAttribute('data-ss-upload-mounted') !== '1') render(node);
      });
    } catch (e) {}
  }

  function render(container) {
    if (!container || typeof document === 'undefined' || typeof container.getAttribute !== 'function') return;
    if (container.getAttribute('data-ss-upload-mounted') === '1') return;
    container.setAttribute('data-ss-upload-mounted', '1');

    try {
      injectStyle();
      while (container.firstChild) container.removeChild(container.firstChild);

      const root = el('div', 'ss-upload');

      if (!isConfigured()) {
        const disabledMsg = el('p', 'ss-upload-status is-error', tr('disabled'));
        disabledMsg.setAttribute('role', 'alert');
        root.appendChild(disabledMsg);
        container.appendChild(root);
        return;
      }

      let selectedFile = null;
      let previewUrl = '';
      let uploading = false;
      let currentReq = null;

      const notice = el('p', 'ss-upload-notice', tr('trialNotice'));
      const limits = el('p', 'ss-upload-hint', tr('limits', {
        image: UPLOAD_CONFIG.MAX_IMAGE_MB,
        video: UPLOAD_CONFIG.MAX_VIDEO_MB
      }));

      const chooseBtn = el('button', 'ss-upload-btn ss-upload-btn-primary', tr('choose'));
      chooseBtn.type = 'button';

      const fileInput = el('input', 'ss-upload-input');
      fileInput.type = 'file';
      fileInput.accept = UPLOAD_CONFIG.ALLOWED_TYPES.join(',');
      fileInput.hidden = true;
      fileInput.tabIndex = -1;

      const previewBox = el('div', 'ss-upload-preview');
      previewBox.hidden = true;

      const statusEl = el('p', 'ss-upload-status', '');
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.hidden = true;

      const progressBox = el('div', 'ss-upload-progress');
      progressBox.setAttribute('role', 'progressbar');
      progressBox.setAttribute('aria-valuemin', '0');
      progressBox.setAttribute('aria-valuemax', '100');
      progressBox.setAttribute('aria-valuenow', '0');
      progressBox.setAttribute('aria-label', tr('progressLabel'));
      const bar = el('div', 'ss-upload-bar');
      const barFill = el('span', 'ss-upload-bar-fill');
      bar.appendChild(barFill);
      const progressText = el('span', 'ss-upload-progress-text', '0%');
      progressBox.appendChild(bar);
      progressBox.appendChild(progressText);
      progressBox.hidden = true;

      const actions = el('div', 'ss-upload-actions');
      const uploadBtn = el('button', 'ss-upload-btn ss-upload-btn-primary', tr('upload'));
      uploadBtn.type = 'button';
      uploadBtn.hidden = true;
      const retryBtn = el('button', 'ss-upload-btn ss-upload-btn-primary', tr('retry'));
      retryBtn.type = 'button';
      retryBtn.hidden = true;
      const cancelBtn = el('button', 'ss-upload-btn', tr('cancel'));
      cancelBtn.type = 'button';
      cancelBtn.hidden = true;
      actions.appendChild(uploadBtn);
      actions.appendChild(retryBtn);
      actions.appendChild(cancelBtn);

      root.appendChild(notice);
      root.appendChild(limits);
      root.appendChild(chooseBtn);
      root.appendChild(fileInput);
      root.appendChild(previewBox);
      root.appendChild(statusEl);
      root.appendChild(progressBox);
      root.appendChild(actions);
      container.appendChild(root);

      function setStatus(text, kind) {
        statusEl.textContent = text || '';
        statusEl.className = 'ss-upload-status' + (kind ? ' ' + kind : '');
        statusEl.hidden = !text;
      }

      function setProgress(pct) {
        const value = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        barFill.style.width = value + '%';
        progressBox.setAttribute('aria-valuenow', String(value));
        progressText.textContent = value + '%';
      }

      function clearPreview() {
        if (previewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try { URL.revokeObjectURL(previewUrl); } catch (e) {}
        }
        previewUrl = '';
        while (previewBox.firstChild) previewBox.removeChild(previewBox.firstChild);
        previewBox.hidden = true;
      }

      function showPreview(file) {
        clearPreview();
        const isImage = file.type.indexOf('image/') === 0;
        try {
          if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            previewUrl = URL.createObjectURL(file);
            let media;
            if (isImage) {
              media = el('img', 'ss-upload-media');
              media.alt = tr('previewAlt');
              media.src = previewUrl;
            } else {
              media = el('video', 'ss-upload-media');
              media.controls = true;
              media.muted = true;
              media.playsInline = true;
              media.setAttribute('playsinline', '');
              media.preload = 'metadata';
              media.src = previewUrl;
            }
            previewBox.appendChild(media);
          }
        } catch (e) {
          previewUrl = '';
        }
        const meta = el('div', 'ss-upload-meta');
        const sizeText = formatBytes(file.size);
        meta.textContent = String(file.name || '') + (sizeText ? ' • ' + sizeText : '');
        previewBox.appendChild(meta);
        previewBox.hidden = false;
      }

      function showInvalid(err) {
        selectedFile = null;
        uploading = false;
        currentReq = null;
        chooseBtn.disabled = false;
        uploadBtn.hidden = true;
        uploadBtn.disabled = false;
        retryBtn.hidden = true;
        retryBtn.disabled = false;
        cancelBtn.hidden = true;
        cancelBtn.disabled = false;
        progressBox.hidden = true;
        setProgress(0);
        clearPreview();
        setStatus(tr(err.key, err.vars), 'is-error');
      }

      function handleSelected(file) {
        const problem = validateFile(file);
        if (problem) {
          showInvalid(problem);
          return;
        }
        selectedFile = file;
        uploading = false;
        currentReq = null;
        chooseBtn.disabled = false;
        uploadBtn.hidden = false;
        uploadBtn.disabled = false;
        retryBtn.hidden = true;
        retryBtn.disabled = false;
        cancelBtn.hidden = true;
        cancelBtn.disabled = false;
        progressBox.hidden = true;
        setProgress(0);
        setStatus('', '');
        showPreview(file);
      }

      function finishUploadSuccess(req) {
        if (currentReq !== req) return;
        currentReq = null;
        uploading = false;
        setProgress(100);
        clearPreview();
        selectedFile = null;
        notice.hidden = true;
        limits.hidden = true;
        chooseBtn.hidden = true;
        chooseBtn.disabled = true;
        fileInput.hidden = true;
        previewBox.hidden = true;
        progressBox.hidden = true;
        actions.hidden = true;
        uploadBtn.hidden = true;
        retryBtn.hidden = true;
        cancelBtn.hidden = true;
        statusEl.className = 'ss-upload-status is-success';
        statusEl.textContent = tr('success');
        statusEl.hidden = false;
      }

      function finishUploadFailure(req, message) {
        if (currentReq !== req) return;
        currentReq = null;
        uploading = false;
        chooseBtn.disabled = false;
        uploadBtn.hidden = true;
        uploadBtn.disabled = false;
        retryBtn.hidden = false;
        retryBtn.disabled = false;
        cancelBtn.hidden = true;
        cancelBtn.disabled = false;
        progressBox.hidden = true;
        setStatus(message, 'is-error');
      }

      function finishUploadAbort(req) {
        if (currentReq !== req) return;
        currentReq = null;
        uploading = false;
        chooseBtn.disabled = false;
        uploadBtn.hidden = false;
        uploadBtn.disabled = false;
        retryBtn.hidden = true;
        retryBtn.disabled = false;
        cancelBtn.hidden = true;
        cancelBtn.disabled = false;
        progressBox.hidden = true;
        setStatus(tr('cancelled'), 'is-muted');
      }

      function cancelUpload() {
        const req = currentReq;
        if (!uploading || !req) return;
        cancelBtn.disabled = true;
        try { req.abort(); } catch (e) {}
        finishUploadAbort(req);
      }

      function beginUpload() {
        if (uploading || !selectedFile) return;
        if (!isConfigured()) {
          showInvalid({ key: 'disabled' });
          return;
        }
        const problem = validateFile(selectedFile);
        if (problem) {
          showInvalid(problem);
          return;
        }

        const file = selectedFile;
        const endpoint = 'https://api.cloudinary.com/v1_1/' + UPLOAD_CONFIG.CLOUD_NAME + '/auto/upload';
        let req;
        try {
          req = new XMLHttpRequest();
        } catch (e) {
          finishUploadFailure(null, tr('errNetwork'));
          return;
        }

        uploading = true;
        currentReq = req;
        chooseBtn.disabled = true;
        uploadBtn.disabled = true;
        uploadBtn.hidden = false;
        retryBtn.hidden = true;
        retryBtn.disabled = true;
        cancelBtn.hidden = false;
        cancelBtn.disabled = false;
        progressBox.hidden = false;
        setProgress(0);
        progressText.textContent = tr('uploading') + ' 0%';
        setStatus('', '');

        try {
          req.open('POST', endpoint, true);
        } catch (e) {
          finishUploadFailure(req, tr('errNetwork'));
          return;
        }
        req.timeout = 120000;

        if (req.upload) {
          req.upload.onprogress = function (ev) {
            if (currentReq !== req) return;
            if (!ev || !ev.lengthComputable || !ev.total) return;
            const pct = Math.round((ev.loaded / ev.total) * 100);
            setProgress(pct);
            progressText.textContent = tr('uploading') + ' ' + Math.max(0, Math.min(100, pct)) + '%';
          };
        }

        req.onload = function () {
          if (currentReq !== req) return;
          if (req.status >= 200 && req.status < 300) {
            finishUploadSuccess(req);
          } else {
            finishUploadFailure(req, tr('errHttp', { status: req.status }));
          }
        };

        req.onerror = function () {
          finishUploadFailure(req, tr('errNetwork'));
        };

        req.ontimeout = function () {
          finishUploadFailure(req, tr('errTimeout'));
        };

        req.onabort = function () {
          finishUploadAbort(req);
        };

        try {
          const form = new FormData();
          form.append('file', file);
          form.append('upload_preset', UPLOAD_CONFIG.UPLOAD_PRESET);
          req.send(form);
        } catch (e) {
          finishUploadFailure(req, tr('errNetwork'));
        }
      }

      chooseBtn.addEventListener('click', function () {
        if (uploading) return;
        try { fileInput.click(); } catch (e) {}
      });

      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        fileInput.value = '';
        if (!file) return;
        handleSelected(file);
      });

      uploadBtn.addEventListener('click', beginUpload);
      retryBtn.addEventListener('click', beginUpload);
      cancelBtn.addEventListener('click', cancelUpload);
    } catch (e) {
      container.textContent = tr('disabled');
    }
  }

  window.SS_UPLOAD = { render: render };
  registerMenuText();
  injectStyle();
  initPendingMounts();
  refreshBotMenu();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      registerMenuText();
      initPendingMounts();
      refreshBotMenu();
    });
  }
})();
