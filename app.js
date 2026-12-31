'use strict';

(() => {
  const el = id => document.getElementById(id);
  const CANONICAL_URL = 'https://peterkuo.github.io/finger-roulette/';
  const LANG_KEY = 'finger-roulette.language';
  const PREFS_KEY = 'finger-roulette.prefs';
  const PREFS_SCHEMA_VERSION = 1;
  const MAX_FINGERS = 5;
  const PACE_ORDER = ['fast', 'normal', 'slow'];
  const PACE_MS = { fast: 2000, normal: 3000, slow: 4500 };
  const TOPIC_IDS = ['bill', 'drink', 'tod', 'pickup'];
  const VALID_MODES = ['one', 'two', 'teams'];

  // Self-contained escape hatch strings (safe even if locales.js fails to load).
  const ERROR_LABELS = {
    en: { msg: 'Something went wrong. Reset settings or reload to recover.', reset: 'Reset settings', reload: 'Reload', done: 'Settings reset.' },
    'zh-TW': { msg: '發生未預期的錯誤。可重設設定或重新載入畫面。', reset: '重設設定', reload: '重新載入', done: '已重設設定。' },
    'zh-CN': { msg: '发生未预期的错误。可重置设置或重新加载页面。', reset: '重置设置', reload: '重新加载', done: '已重置设置。' },
    ja: { msg: '予期しないエラーが発生しました。設定をリセットするか再読み込みしてください。', reset: '設定をリセット', reload: '再読み込み', done: '設定をリセットしました。' },
    ko: { msg: '예기치 않은 오류가 발생했습니다. 설정을 초기화하거나 새로고침하세요.', reset: '설정 초기화', reload: '새로고침', done: '설정이 초기화되었습니다.' },
    es: { msg: 'Algo salió mal. Restablece los ajustes o recarga la página.', reset: 'Restablecer', reload: 'Recargar', done: 'Ajustes restablecidos.' },
    pt: { msg: 'Algo deu errado. Redefina as configurações ou recarregue.', reset: 'Redefinir', reload: 'Recarregar', done: 'Configurações redefinidas.' },
    fr: { msg: 'Une erreur est survenue. Réinitialisez ou rechargez la page.', reset: 'Réinitialiser', reload: 'Recharger', done: 'Réglages réinitialisés.' },
    de: { msg: 'Etwas ist schiefgelaufen. Einstellungen zurücksetzen oder neu laden.', reset: 'Zurücksetzen', reload: 'Neu laden', done: 'Zurückgesetzt.' },
    it: { msg: 'Qualcosa è andato storto. Ripristina le impostazioni o ricarica.', reset: 'Ripristina', reload: 'Ricarica', done: 'Impostazioni ripristinate.' },
    ru: { msg: 'Произошла ошибка. Сбросьте настройки или перезагрузите страницу.', reset: 'Сбросить', reload: 'Перезагрузить', done: 'Настройки сброшены.' },
    tr: { msg: 'Bir hata oluştu. Ayarları sıfırlayın veya sayfayı yenileyin.', reset: 'Sıfırla', reload: 'Yenile', done: 'Ayarlar sıfırlandı.' },
    ar: { msg: 'حدث خطأ غير متوقع. أعد ضبط الإعدادات أو أعد تحميل الصفحة.', reset: 'إعادة ضبط', reload: 'إعادة تحميل', done: 'تمت إعادة الضبط.' },
    hi: { msg: 'कुछ गलत हो गया। सेटिंग्स रीसेट करें या पुनः लोड करें।', reset: 'रीसेट करें', reload: 'पुनः लोड', done: 'सेटिंग्स रीसेट हुईं।' },
    bn: { msg: 'কিছু ভুল হয়েছে। সেটিংস রিসেট করুন বা পুনরায় লোড করুন।', reset: 'রিসেট করুন', reload: 'রিলোড', done: 'সেটিংস রিসেট হয়েছে।' },
    id: { msg: 'Terjadi kesalahan. Atur ulang pengaturan atau muat ulang.', reset: 'Atur ulang', reload: 'Muat ulang', done: 'Pengaturan diatur ulang.' },
    vi: { msg: 'Đã xảy ra lỗi. Hãy đặt lại cài đặt hoặc tải lại trang.', reset: 'Đặt lại', reload: 'Tải lại', done: 'Đã đặt lại cài đặt.' },
    th: { msg: 'เกิดข้อผิดพลาด กรุณารีเซ็ตการตั้งค่าหรือโหลดใหม่', reset: 'รีเซ็ต', reload: 'โหลดใหม่', done: 'รีเซ็ตการตั้งค่าแล้ว' }
  };

  function errorCopy() {
    const raw = (document.documentElement.lang || navigator.language || 'en');
    if (ERROR_LABELS[raw]) return ERROR_LABELS[raw];
    if (/^zh-(?:hant|tw|hk|mo)/i.test(raw)) return ERROR_LABELS['zh-TW'];
    if (/^zh/i.test(raw)) return ERROR_LABELS['zh-CN'];
    const base = raw.split('-')[0].toLowerCase();
    return ERROR_LABELS[base] || ERROR_LABELS.en;
  }

  let escapeBound = false;
  function showErrorBanner() {
    const banner = el('errorBanner');
    if (!banner) return;
    const copy = errorCopy();
    const textNode = el('errorText');
    const resetBtn = el('errorResetBtn');
    const reloadBtn = el('errorReloadBtn');
    if (textNode) textNode.textContent = copy.msg;
    if (resetBtn) resetBtn.textContent = copy.reset;
    if (reloadBtn) {
      reloadBtn.textContent = copy.reload;
      reloadBtn.hidden = typeof window.__frReloadPage !== 'function';
    }
    banner.hidden = false;
    if (escapeBound) return;
    escapeBound = true;
    resetBtn?.addEventListener('click', () => {
      try { localStorage.removeItem(PREFS_KEY); } catch {}
      try { localStorage.removeItem(LANG_KEY); } catch {}
      if (typeof window.__frReloadPage === 'function') {
        window.__frReloadPage();
        return;
      }
      banner.hidden = true;
      if (typeof recoverSoftReset === 'function') recoverSoftReset();
    });
    reloadBtn?.addEventListener('click', () => {
      if (typeof window.__frReloadPage === 'function') window.__frReloadPage();
    });
  }

  window.addEventListener('error', (event) => {
    const msg = event && typeof event.message === 'string' ? event.message : '';
    if (msg === 'ResizeObserver loop limit exceeded' || msg === 'ResizeObserver loop completed with undelivered notifications.') return;
    if (msg === 'Script error.' && !event.filename) return;
    showErrorBanner();
  });

  window.addEventListener('unhandledrejection', () => {
    showErrorBanner();
  });

  const NEON_PALETTE = [
    { hex: '#FF2A85', rgb: '255, 42, 133', colorKey: 'colorPink' },
    { hex: '#00F0FF', rgb: '0, 240, 255', colorKey: 'colorCyan' },
    { hex: '#FFE600', rgb: '255, 230, 0', colorKey: 'colorYellow' },
    { hex: '#B537F2', rgb: '181, 55, 242', colorKey: 'colorPurple' },
    { hex: '#FF6B00', rgb: '255, 107, 0', colorKey: 'colorOrange' }
  ];
  const TEAM_COLORS = {
    A: { hex: '#00F0FF', rgb: '0, 240, 255' },
    B: { hex: '#FF2A85', rgb: '255, 42, 133' }
  };

  const SOUND_ON_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const SOUND_OFF_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const TOPIC_META = {
    bill: { chip: 'topicBillChip', head: 'topicBillHead', tag: 'tagBill', one: 'resultBillOne', two: 'resultBillTwo' },
    drink: { chip: 'topicDrinkChip', head: 'topicDrinkHead', tag: 'tagDrink', one: 'resultDrinkOne', two: 'resultDrinkTwo' },
    tod: { chip: 'topicTodChip', head: 'topicTodHead', tag: 'tagTod', one: 'resultTodOne', two: 'resultTodTwo' },
    pickup: { chip: 'topicPickupChip', head: 'topicPickupHead', tag: 'tagPickup', one: 'resultPickupOne', two: 'resultPickupTwo' }
  };

  const reducedMotion = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cryptographically strong random integer in [0, max)
  function randomInt(max) {
    if (max <= 1) return 0;
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const limit = Math.floor(0x100000000 / max) * max;
      const buf = new Uint32Array(1);
      let val;
      do {
        crypto.getRandomValues(buf);
        val = buf[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Math.random() * max);
  }

  function sanitizePrefs(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    if (parsed.schemaVersion !== undefined &&
        (typeof parsed.schemaVersion !== 'number' || parsed.schemaVersion > PREFS_SCHEMA_VERSION)) {
      return {};
    }
    const clean = {};
    if (TOPIC_IDS.includes(parsed.topicId)) clean.topicId = parsed.topicId;
    if (VALID_MODES.includes(parsed.mode)) clean.mode = parsed.mode;
    if (typeof parsed.soundEnabled === 'boolean') clean.soundEnabled = parsed.soundEnabled;
    if (PACE_ORDER.includes(parsed.pace)) clean.pace = parsed.pace;
    if (typeof parsed.excludePrev === 'boolean') clean.excludePrev = parsed.excludePrev;
    return clean;
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return sanitizePrefs(parsed);
    } catch {
      return {};
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        schemaVersion: PREFS_SCHEMA_VERSION,
        topicId: state.topicId,
        mode: state.mode,
        soundEnabled: sound.enabled,
        pace: state.pace,
        excludePrev: state.excludePrev
      }));
    } catch {}
  }

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  // Safely render simple **bold** segments without innerHTML.
  function renderRichText(node, text) {
    node.textContent = '';
    const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        node.appendChild(strong);
      } else if (part) {
        node.appendChild(document.createTextNode(part));
      }
    }
  }

  // WebAudio synthesized sound effects (zero external assets, no silent keepalive).
  class SoundEngine {
    constructor(initialEnabled) {
      this.ctx = null;
      this.enabled = initialEnabled;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
    playFingerJoin(index) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const freqs = [523.25, 587.33, 659.25, 783.99, 880.0];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = freqs[index % freqs.length];
      osc.frequency.setValueAtTime(base * 0.85, now);
      osc.frequency.exponentialRampToValueAtTime(base, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    }
    playHeartbeat(intensity = 0.5) {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135 + intensity * 45, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.13);
      const peak = 0.24 + intensity * 0.16;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      const tickOsc = this.ctx.createOscillator();
      const tickGain = this.ctx.createGain();
      tickOsc.type = 'triangle';
      tickOsc.frequency.setValueAtTime(900 + intensity * 700, now);
      tickGain.gain.setValueAtTime(0.05 + intensity * 0.035, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      tickOsc.connect(tickGain);
      tickGain.connect(this.ctx.destination);
      tickOsc.start(now);
      tickOsc.stop(now + 0.04);
    }
    playExplosion() {
      if (!this.enabled) return;
      this.unlock();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const boom = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(190, now);
      boom.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      boomGain.gain.setValueAtTime(0.42, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      boom.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boom.start(now);
      boom.stop(now + 0.52);

      const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.value = 0.8;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.2, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);

      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.03);
        g.gain.setValueAtTime(0.001, now + i * 0.03);
        g.gain.linearRampToValueAtTime(0.085, now + i * 0.03 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.03);
        osc.stop(now + 0.68);
      });
    }
  }

  const savedPrefs = loadPrefs();
  const sound = new SoundEngine(savedPrefs.soundEnabled !== false);

  const canvas = el('arena');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (!ctx) {
    showErrorBanner();
    return;
  }
  const dialog = document.querySelector('dialog');
  const languageSelect = el('language');

  const ui = {
    uiLayer: el('uiLayer'),
    appTitle: el('appTitle'),
    version: el('version'),
    soundBtn: el('soundBtn'),
    shareBtn: el('shareBtn'),
    helpBtn: el('help'),
    closeBtn: el('close'),
    moreApps: el('moreApps'),
    topicChips: el('topicChips'),
    resultBanner: el('resultBanner'),
    centerStage: document.querySelector('.center-stage'),
    idleCard: el('idleCard'),
    countdownHud: el('countdownHud'),
    countdownNum: el('countdownNum'),
    modeSegment: el('modeSegment'),
    modeBtns: Array.from(document.querySelectorAll('.mode-btn')),
    dockDemoBtn: el('dockDemoBtn'),
    replayBtn: el('replayBtn'),
    clearBtn: el('clearBtn'),
    dockOptions: el('dockOptions'),
    paceBtn: el('paceBtn'),
    paceBtnLabel: el('paceBtnLabel'),
    excludeBtn: el('excludeBtn'),
    excludeBtnLabel: el('excludeBtnLabel'),
    statusHint: el('statusHint'),
    shareToast: el('shareToast')
  };

  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  const state = {
    lang: 'en',
    topicId: TOPIC_IDS.includes(savedPrefs.topicId) ? savedPrefs.topicId : 'bill',
    mode: VALID_MODES.includes(savedPrefs.mode) ? savedPrefs.mode : 'one',
    pace: PACE_ORDER.includes(savedPrefs.pace) ? savedPrefs.pace : 'normal',
    excludePrev: savedPrefs.excludePrev === true,
    lastWinnerIds: new Set(),
    lastWinnerLabels: new Set(),
    excludedIds: new Set(),
    phase: 'IDLE', // 'IDLE' | 'WAITING' | 'COUNTDOWN' | 'LOCKED'
    fingers: new Map(),
    ghosts: [],
    simCounter: 0,
    countdownStart: 0,
    nextBeatTime: 0,
    pulseEnergy: 0,
    flashAlpha: 0,
    scanAngle: 0,
    lastResult: null, // { type: 'one'|'two'|'teams', colorIdxs?: number[], countA?: number, countB?: number }
    particles: [],
    shockwaves: [],
    stars: [],
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    draggingSimId: null,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0
  };

  // Used by site.js so manual installed updates never reload mid-countdown.
  window.isIdleForUpdate = () => state.phase === 'IDLE' || state.phase === 'LOCKED';

  ui.version.textContent = RELEASE;
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }

  function currentDict() {
    return messages[state.lang] || messages.en;
  }

  function minRequiredFingers() {
    return state.mode === 'two' ? 3 : 2;
  }

  function countdownDuration() {
    return PACE_MS[state.pace] || 3000;
  }

  function recomputeExcludedIds() {
    state.excludedIds = new Set();
    if (!state.excludePrev || state.mode === 'teams') return;
    if (!state.lastWinnerIds.size && !state.lastWinnerLabels.size) return;
    const list = Array.from(state.fingers.values());
    if (list.length < 2) return;
    const idMatches = list.filter(f => state.lastWinnerIds.has(f.id));
    const matched = idMatches.length > 0
      ? idMatches
      : list.filter(f => state.lastWinnerLabels.has(f.label));
    if (matched.length >= list.length) return;
    for (const f of matched) state.excludedIds.add(f.id);
  }

  function colorNameFor(colorIdx, t) {
    const entry = NEON_PALETTE[colorIdx % NEON_PALETTE.length];
    return (entry && t[entry.colorKey]) || `P${colorIdx + 1}`;
  }

  function formatResultText(res, t) {
    if (!res) return '';
    const meta = TOPIC_META[state.topicId] || TOPIC_META.bill;
    if (res.type === 'one') {
      const tpl = t[meta.one] || t.resultOne;
      const label = colorNameFor(res.colorIdxs[0], t);
      return tpl.replace('{label}', label);
    }
    if (res.type === 'two') {
      const tpl = t[meta.two] || t.resultTwo;
      const pair = res.colorIdxs.map(idx => colorNameFor(idx, t)).join(' & ');
      return tpl.replace('{pair}', pair);
    }
    return t.resultTeams.replace('{a}', String(res.countA)).replace('{b}', String(res.countB));
  }

  function renderTopics() {
    const t = currentDict();
    ui.topicChips.replaceChildren();
    for (const id of TOPIC_IDS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-chip' + (id === state.topicId ? ' active' : '');
      btn.setAttribute('aria-pressed', String(id === state.topicId));
      btn.dataset.topic = id;
      btn.textContent = t[TOPIC_META[id].chip];
      btn.addEventListener('click', () => {
        if (state.phase === 'COUNTDOWN') return;
        state.topicId = id;
        savePrefs();
        renderTopics();
        if (state.phase === 'LOCKED') updateUI();
      });
      ui.topicChips.appendChild(btn);
    }
  }

  function syncModeButtons() {
    for (const btn of ui.modeBtns) {
      const active = btn.dataset.mode === state.mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function syncSoundButton() {
    const t = currentDict();
    ui.soundBtn.innerHTML = sound.enabled ? SOUND_ON_SVG : SOUND_OFF_SVG;
    ui.soundBtn.setAttribute('aria-pressed', String(sound.enabled));
    ui.soundBtn.setAttribute('aria-label', sound.enabled ? t.soundOn : t.soundOff);
    ui.soundBtn.title = sound.enabled ? t.soundOn : t.soundOff;
  }

  function syncOptionButtons() {
    const t = currentDict();
    const paceText = state.pace === 'fast'
      ? t.paceFast
      : state.pace === 'slow'
        ? t.paceSlow
        : t.paceNormal;
    ui.paceBtnLabel.textContent = paceText;
    ui.paceBtn.setAttribute('aria-label', `${t.paceLabel}: ${paceText}`);
    ui.paceBtn.title = t.paceLabel;

    const inTeams = state.mode === 'teams';
    ui.excludeBtnLabel.textContent = t.excludePrev;
    ui.excludeBtn.setAttribute('aria-pressed', String(state.excludePrev));
    ui.excludeBtn.disabled = inTeams;
    const exLabel = inTeams ? t.excludePrevDisabled : t.excludePrevAria;
    ui.excludeBtn.setAttribute('aria-label', exLabel);
    ui.excludeBtn.title = exLabel;
  }

  function updateUI() {
    const t = currentDict();
    syncModeButtons();
    syncSoundButton();
    syncOptionButtons();

    ui.uiLayer.classList.toggle('is-countdown', state.phase === 'COUNTDOWN');

    const hasAny = state.fingers.size > 0 || state.ghosts.length > 0;
    const canReplay = state.phase === 'LOCKED' && state.fingers.size >= minRequiredFingers();
    ui.dockDemoBtn.hidden = state.phase === 'COUNTDOWN' || canReplay;
    ui.replayBtn.hidden = !canReplay;
    ui.clearBtn.hidden = !hasAny;

    if (state.phase === 'IDLE') {
      ui.idleCard.classList.remove('hidden');
      ui.countdownHud.classList.remove('visible');
      ui.resultBanner.classList.remove('show');
      ui.resultBanner.textContent = '';
      ui.statusHint.textContent = t.hintIdle;
    } else if (state.phase === 'WAITING') {
      ui.idleCard.classList.add('hidden');
      ui.countdownHud.classList.remove('visible');
      ui.resultBanner.classList.remove('show');
      ui.resultBanner.textContent = '';
      ui.statusHint.textContent = t.hintNeedMore.replace('{n}', String(minRequiredFingers()));
    } else if (state.phase === 'COUNTDOWN') {
      ui.idleCard.classList.add('hidden');
      ui.countdownHud.classList.add('visible');
      ui.resultBanner.classList.remove('show');
      ui.resultBanner.textContent = '';
      ui.statusHint.textContent = t.hintCounting;
    } else if (state.phase === 'LOCKED') {
      ui.idleCard.classList.add('hidden');
      ui.countdownHud.classList.remove('visible');
      ui.resultBanner.textContent = formatResultText(state.lastResult, t);
      ui.resultBanner.classList.add('show');
      ui.statusHint.textContent = t.hintLocked;
    }
  }

  function translate() {
    const code = langChoice || detectLanguage(navigator.languages, navigator.language);
    state.lang = code;
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    document.title = t.appName;
    languageSelect.options[0].textContent = t.auto;
    languageSelect.value = langChoice || 'auto';

    for (const id of ['language', 'help', 'close']) {
      el(id).setAttribute('aria-label', t[id]);
    }
    ui.shareBtn.setAttribute('aria-label', t.share);
    ui.shareBtn.title = t.share;
    ui.modeSegment.setAttribute('aria-label', t.modeGroupLabel);
    ui.dockOptions.setAttribute('aria-label', t.optionsGroupLabel);
    ui.topicChips.setAttribute('aria-label', t.topicsGroupLabel);
    ui.moreApps.setAttribute('aria-label', t.moreAppsAria);

    for (const node of document.querySelectorAll('[data-text]')) {
      node.textContent = t[node.dataset.text];
    }
    for (const node of document.querySelectorAll('[data-rich]')) {
      renderRichText(node, t[node.dataset.rich]);
    }
    renderTopics();
    updateUI();
  }

  languageSelect.addEventListener('change', () => {
    langChoice = matchLanguage(languageSelect.value);
    try {
      if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  });

  window.addEventListener('languagechange', () => {
    if (!langChoice) translate();
  });

  ui.helpBtn.addEventListener('click', () => {
    if (!dialog.open) dialog.showModal();
  });

  ui.closeBtn.addEventListener('click', () => {
    dialog.close();
  });

  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inside) dialog.close();
  });

  // Share button (R053: social/party interactive app -> top HUD).
  let toastFadeTimer = null;
  let toastHideTimer = null;
  let shareFlashTimer = null;
  const originalShareIcon = ui.shareBtn.innerHTML;

  function showToast(msg) {
    ui.shareToast.textContent = msg;
    ui.shareToast.hidden = false;
    clearTimeout(toastFadeTimer);
    clearTimeout(toastHideTimer);
    if (reducedMotion) {
      ui.shareToast.classList.add('show');
      toastHideTimer = setTimeout(() => {
        ui.shareToast.classList.remove('show');
        ui.shareToast.hidden = true;
      }, 1800);
      return;
    }
    void ui.shareToast.offsetWidth;
    ui.shareToast.classList.add('show');
    toastFadeTimer = setTimeout(() => {
      ui.shareToast.classList.remove('show');
    }, 1560);
    toastHideTimer = setTimeout(() => {
      ui.shareToast.hidden = true;
    }, 1800);
  }

  function flashShareSuccess() {
    ui.shareBtn.classList.add('copied');
    ui.shareBtn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
    clearTimeout(shareFlashTimer);
    shareFlashTimer = setTimeout(() => {
      ui.shareBtn.classList.remove('copied');
      ui.shareBtn.innerHTML = originalShareIcon;
    }, 1800);
  }

  async function shareApp() {
    const t = currentDict();
    const shareUrl = location.protocol === 'file:' ? CANONICAL_URL : CANONICAL_URL + (state.lang !== 'en' ? '?lang=' + encodeURIComponent(state.lang) : '');
    const text = state.phase === 'LOCKED' && state.lastResult
      ? t.shareResultText
          .replace('{topic}', t[TOPIC_META[state.topicId].head])
          .replace('{result}', formatResultText(state.lastResult, t))
      : t.shareText;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t.shareTitle, text, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    const payload = `${text}\n${shareUrl}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(payload);
        flashShareSuccess();
        showToast(t.shareCopied);
        return;
      }
    } catch {}

    try {
      const area = document.createElement('textarea');
      area.value = payload;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (ok) flashShareSuccess();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  }

  ui.shareBtn.addEventListener('click', shareApp);

  // Canvas Setup & Ambient Stars
  function resizeCanvas() {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = state.width + 'px';
    canvas.style.height = state.height + 'px';
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    initStars();
  }

  function initStars() {
    const count = Math.min(60, Math.floor((state.width * state.height) / 18000));
    state.stars = [];
    for (let i = 0; i < count; i++) {
      state.stars.push({
        x: Math.random() * state.width,
        y: Math.random() * state.height,
        r: Math.random() * 1.4 + 0.4,
        a: Math.random() * 0.45 + 0.12,
        speed: Math.random() * 0.24 + 0.08
      });
    }
  }

  // Finger Lifecycle
  function nextAvailableColorIndex() {
    const used = new Set();
    for (const f of state.fingers.values()) used.add(f.colorIdx);
    for (let i = 0; i < NEON_PALETTE.length; i++) {
      if (!used.has(i)) return i;
    }
    return state.fingers.size % NEON_PALETTE.length;
  }

  function nextPlayerNumber() {
    const used = new Set();
    for (const f of state.fingers.values()) used.add(f.num);
    for (let i = 1; i <= MAX_FINGERS; i++) {
      if (!used.has(i)) return i;
    }
    return state.fingers.size + 1;
  }

  let tempHintTimer = null;
  function showTempHint(msg) {
    ui.statusHint.textContent = msg;
    ui.statusHint.style.color = '#FFE600';
    clearTimeout(tempHintTimer);
    tempHintTimer = setTimeout(() => {
      ui.statusHint.style.color = '';
      updateUI();
    }, 1800);
  }

  function addFinger(id, x, y, isSimulated) {
    if (state.fingers.size >= MAX_FINGERS) {
      showTempHint(currentDict().maxFive);
      return false;
    }
    const colorIdx = nextAvailableColorIndex();
    const num = nextPlayerNumber();
    state.fingers.set(id, {
      id,
      x,
      y,
      isSimulated,
      colorIdx,
      color: NEON_PALETTE[colorIdx],
      num,
      label: `P${num}`,
      rot: Math.random() * Math.PI * 2,
      scale: 0.2,
      alpha: 1,
      status: 'active',
      team: null
    });
    sound.playFingerJoin(colorIdx);
    spawnMiniRipple(x, y, NEON_PALETTE[colorIdx].rgb);
    recalculatePhase(true);
    return true;
  }

  function removeFinger(id) {
    const f = state.fingers.get(id);
    if (!f) return;
    if (state.phase === 'LOCKED' && (f.status === 'winner' || f.status === 'teamA' || f.status === 'teamB')) {
      state.ghosts.push({
        x: f.x,
        y: f.y,
        color: f.color,
        colorIdx: f.colorIdx,
        status: f.status,
        team: f.team,
        label: f.label,
        rot: f.rot,
        scale: 1,
        alpha: 0.82,
        isGhost: true
      });
    }
    state.fingers.delete(id);
    if (state.phase === 'LOCKED') {
      if (state.fingers.size === 0 && state.ghosts.length === 0) resetArena();
      else updateUI();
      return;
    }
    recalculatePhase(true);
  }

  function clearSimulatedFingers() {
    for (const [id, f] of state.fingers.entries()) {
      if (f.isSimulated) state.fingers.delete(id);
    }
  }

  function resetArena() {
    state.fingers.clear();
    state.ghosts = [];
    state.phase = 'IDLE';
    state.countdownStart = 0;
    state.pulseEnergy = 0;
    state.lastResult = null;
    updateUI();
  }

  function recoverSoftReset() {
    state.topicId = 'bill';
    state.mode = 'one';
    state.pace = 'normal';
    state.excludePrev = false;
    state.lastWinnerIds.clear();
    state.lastWinnerLabels.clear();
    state.excludedIds.clear();
    sound.enabled = true;
    langChoice = null;
    translate();
    resetArena();
    showToast(errorCopy().done);
  }

  function recalculatePhase(resetTimer) {
    state.ghosts = [];
    const count = state.fingers.size;
    const need = minRequiredFingers();

    if (count === 0) {
      state.phase = 'IDLE';
      state.lastResult = null;
    } else if (count < need) {
      state.phase = 'WAITING';
      state.lastResult = null;
      for (const f of state.fingers.values()) {
        f.status = 'active';
        f.team = null;
        f.color = NEON_PALETTE[f.colorIdx];
      }
    } else {
      for (const f of state.fingers.values()) {
        f.status = 'active';
        f.team = null;
        f.color = NEON_PALETTE[f.colorIdx];
      }
      state.lastResult = null;
      state.phase = 'COUNTDOWN';
      if (resetTimer) {
        const now = performance.now();
        state.countdownStart = now;
        state.nextBeatTime = now;
        ui.countdownNum.textContent = (countdownDuration() / 1000).toFixed(1);
      }
    }
    recomputeExcludedIds();
    updateUI();
  }

  function lockDestiny() {
    const list = Array.from(state.fingers.values());
    if (list.length < minRequiredFingers()) {
      recalculatePhase(false);
      return;
    }

    recomputeExcludedIds();
    const eligible = [];
    const excluded = [];
    for (const f of list) {
      if (state.excludedIds.has(f.id)) excluded.push(f);
      else eligible.push(f);
    }
    shuffleInPlace(eligible);
    shuffleInPlace(excluded);
    const shuffled = eligible.concat(excluded);

    state.phase = 'LOCKED';
    state.ghosts = [];
    state.flashAlpha = reducedMotion ? 0 : 0.68;
    state.pulseEnergy = 1.0;
    sound.playExplosion();
    if (typeof navigator.vibrate === 'function') {
      try { navigator.vibrate([60, 40, 140]); } catch (_) {}
    }

    if (state.mode === 'one') {
      const winner = shuffled[0];
      shuffled.forEach((f, idx) => {
        f.status = idx === 0 ? 'winner' : 'loser';
      });
      spawnExplosion(winner.x, winner.y, winner.color.rgb, 84);
      spawnShockwave(winner.x, winner.y, winner.color.rgb, 240);
      state.lastWinnerIds = new Set([winner.id]);
      state.lastWinnerLabels = new Set([winner.label]);
      state.lastResult = { type: 'one', colorIdxs: [winner.colorIdx] };
    } else if (state.mode === 'two') {
      const w1 = shuffled[0];
      const w2 = shuffled[1];
      shuffled.forEach((f, idx) => {
        f.status = idx < 2 ? 'winner' : 'loser';
      });
      spawnExplosion(w1.x, w1.y, w1.color.rgb, 64);
      spawnShockwave(w1.x, w1.y, w1.color.rgb, 210);
      spawnExplosion(w2.x, w2.y, w2.color.rgb, 64);
      spawnShockwave(w2.x, w2.y, w2.color.rgb, 210);
      state.lastWinnerIds = new Set([w1.id, w2.id]);
      state.lastWinnerLabels = new Set([w1.label, w2.label]);
      state.lastResult = { type: 'two', colorIdxs: [w1.colorIdx, w2.colorIdx] };
    } else {
      const half = Math.ceil(shuffled.length / 2);
      let countA = 0;
      let countB = 0;
      shuffled.forEach((f, idx) => {
        if (idx < half) {
          f.status = 'teamA';
          f.team = 'A';
          f.color = TEAM_COLORS.A;
          countA++;
          spawnExplosion(f.x, f.y, TEAM_COLORS.A.rgb, 34);
          spawnShockwave(f.x, f.y, TEAM_COLORS.A.rgb, 145);
        } else {
          f.status = 'teamB';
          f.team = 'B';
          f.color = TEAM_COLORS.B;
          countB++;
          spawnExplosion(f.x, f.y, TEAM_COLORS.B.rgb, 34);
          spawnShockwave(f.x, f.y, TEAM_COLORS.B.rgb, 145);
        }
      });
      state.lastResult = { type: 'teams', countA, countB };
    }

    updateUI();
  }

  // Place 4 simulated rings cleanly inside the visible center arena.
  function runFourPlayerDemo() {
    sound.unlock();
    state.fingers.clear();
    state.ghosts = [];
    state.lastResult = null;

    const rect = ui.centerStage.getBoundingClientRect();
    const safeTop = rect.height > 120 ? rect.top + 68 : state.height * 0.34;
    const safeBottom = rect.height > 120 ? rect.bottom - 52 : state.height * 0.72;
    const cx = state.width / 2;
    const cy = (safeTop + safeBottom) / 2;
    const halfW = Math.max(70, state.width * 0.34);
    const halfH = Math.max(54, (safeBottom - safeTop) * 0.42);
    const rx = Math.min(halfW, 185);
    const ry = Math.min(halfH, 128);

    const baseAngle = Math.PI * 0.25 + (Math.random() - 0.5) * 0.3;
    for (let i = 0; i < 4; i++) {
      const angle = baseAngle + (i * Math.PI) / 2 + (Math.random() - 0.5) * 0.16;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      addFinger('sim_' + (++state.simCounter), px, py, true);
    }
  }

  // Particles & Shockwaves
  function spawnMiniRipple(x, y, rgb) {
    state.shockwaves.push({ x, y, rgb, r: 20, maxR: 92, alpha: 0.75, lineWidth: 2.5 });
  }

  function spawnShockwave(x, y, rgb, maxR) {
    state.shockwaves.push({ x, y, rgb, r: 28, maxR, alpha: 0.92, lineWidth: 4 });
  }

  function spawnExplosion(x, y, rgb, count) {
    const actualCount = reducedMotion ? Math.min(18, count) : count;
    for (let i = 0; i < actualCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 2.2;
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 3.2 + 1.4,
        rgb,
        alpha: 1,
        decay: Math.random() * 0.018 + 0.012
      });
    }
  }

  // Multi-Touch Handlers
  canvas.addEventListener('touchstart', (e) => {
    if (dialog.open) return;
    e.preventDefault();
    sound.unlock();

    let hadSim = false;
    for (const f of state.fingers.values()) {
      if (f.isSimulated) hadSim = true;
    }
    if (hadSim) {
      clearSimulatedFingers();
      state.phase = 'IDLE';
      state.lastResult = null;
    }

    if (state.phase === 'LOCKED') {
      state.ghosts = [];
      state.lastResult = null;
      if (state.fingers.size > 0) {
        // Keep fingers still resting on screen and reset them for the new round.
        for (const f of state.fingers.values()) {
          f.status = 'active';
          f.team = null;
          f.color = NEON_PALETTE[f.colorIdx];
        }
        state.phase = 'WAITING';
      } else {
        state.phase = 'IDLE';
      }
    }

    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      addFinger('t_' + touch.identifier, touch.clientX, touch.clientY, false);
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if (dialog.open) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const f = state.fingers.get('t_' + touch.identifier);
      if (f) {
        f.x = touch.clientX;
        f.y = touch.clientY;
      }
    }
  }, { passive: false });

  function handleTouchEnd(e) {
    if (dialog.open) return;
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      removeFinger('t_' + touch.identifier);
    }
  }
  canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
  canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });

  // Desktop Mouse Simulation
  function findSimFingerAt(x, y) {
    for (const f of state.fingers.values()) {
      if (!f.isSimulated) continue;
      if (Math.hypot(f.x - x, f.y - y) <= 50) return f;
    }
    return null;
  }

  canvas.addEventListener('mousedown', (e) => {
    if (dialog.open || e.button !== 0) return;
    sound.unlock();

    if (state.phase === 'LOCKED') {
      resetArena();
      addFinger('sim_' + (++state.simCounter), e.clientX, e.clientY, true);
      return;
    }

    const hit = findSimFingerAt(e.clientX, e.clientY);
    if (hit) {
      state.draggingSimId = hit.id;
      state.dragMoved = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
    } else {
      addFinger('sim_' + (++state.simCounter), e.clientX, e.clientY, true);
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!state.draggingSimId) return;
    const f = state.fingers.get(state.draggingSimId);
    if (f) {
      if (Math.hypot(e.clientX - state.dragStartX, e.clientY - state.dragStartY) > 5) {
        state.dragMoved = true;
      }
      f.x = e.clientX;
      f.y = e.clientY;
    }
  });

  window.addEventListener('mouseup', () => {
    if (state.draggingSimId) {
      if (!state.dragMoved) removeFinger(state.draggingSimId);
      state.draggingSimId = null;
      state.dragMoved = false;
    }
  });

  // Buttons & Keyboard Shortcuts
  ui.soundBtn.addEventListener('click', () => {
    sound.enabled = !sound.enabled;
    savePrefs();
    syncSoundButton();
    if (sound.enabled) sound.playFingerJoin(1);
  });

  for (const btn of ui.modeBtns) {
    btn.addEventListener('click', () => {
      if (state.phase === 'COUNTDOWN') return;
      state.mode = btn.dataset.mode;
      savePrefs();
      if (state.fingers.size > 0) recalculatePhase(true);
      else updateUI();
    });
  }

  ui.dockDemoBtn.addEventListener('click', () => {
    if (state.phase === 'COUNTDOWN') return;
    runFourPlayerDemo();
  });
  ui.replayBtn.addEventListener('click', () => {
    if (state.phase === 'LOCKED' && state.fingers.size >= minRequiredFingers()) {
      recalculatePhase(true);
    }
  });
  ui.clearBtn.addEventListener('click', resetArena);

  ui.paceBtn.addEventListener('click', () => {
    const idx = PACE_ORDER.indexOf(state.pace);
    state.pace = PACE_ORDER[(idx + 1) % PACE_ORDER.length];
    savePrefs();
    if (state.phase === 'COUNTDOWN') {
      const now = performance.now();
      state.countdownStart = now;
      state.nextBeatTime = now;
      ui.countdownNum.textContent = (countdownDuration() / 1000).toFixed(1);
    }
    updateUI();
  });

  ui.excludeBtn.addEventListener('click', () => {
    if (state.mode === 'teams') return;
    state.excludePrev = !state.excludePrev;
    if (!state.excludePrev) {
      state.lastWinnerIds.clear();
      state.lastWinnerLabels.clear();
    }
    savePrefs();
    recomputeExcludedIds();
    updateUI();
  });

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') {
      if (dialog.open) {
        e.preventDefault();
        dialog.close();
      } else {
        resetArena();
      }
      return;
    }
    if (dialog.open) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === '?') {
      e.preventDefault();
      dialog.showModal();
    } else if (e.code === 'Space' && tag !== 'BUTTON') {
      e.preventDefault();
      if (state.phase === 'LOCKED' && state.fingers.size >= minRequiredFingers()) {
        recalculatePhase(true);
      } else {
        runFourPlayerDemo();
      }
    } else if (e.key === 'm' || e.key === 'M') {
      sound.enabled = !sound.enabled;
      savePrefs();
      syncSoundButton();
    } else if (e.key === '1' || e.key === '2' || e.key === '3') {
      state.mode = VALID_MODES[Number(e.key) - 1];
      savePrefs();
      if (state.fingers.size > 0) recalculatePhase(true);
      else updateUI();
    }
  });

  // 60fps Canvas Render Loop
  function drawBackground() {
    ctx.fillStyle = '#05050A';
    ctx.fillRect(0, 0, state.width, state.height);

    const cx = state.width / 2;
    const cy = state.height / 2;
    const baseR = Math.max(state.width, state.height) * 0.55;
    const pulseBoost = state.pulseEnergy * 0.14;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseR);
    grad.addColorStop(0, `rgba(181, 55, 242, ${0.11 + pulseBoost})`);
    grad.addColorStop(0.45, `rgba(0, 240, 255, ${0.04 + pulseBoost * 0.4})`);
    grad.addColorStop(1, 'rgba(5, 5, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    for (const s of state.stars) {
      if (!reducedMotion) {
        s.y -= s.speed;
        if (s.y < -4) {
          s.y = state.height + 4;
          s.x = Math.random() * state.width;
        }
      }
      ctx.fillStyle = `rgba(210, 235, 255, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.phase === 'COUNTDOWN' && !reducedMotion) {
      state.scanAngle += 0.045 + state.pulseEnergy * 0.05;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.scanAngle);
      const sweepGrad = ctx.createLinearGradient(0, 0, baseR * 0.7, 0);
      sweepGrad.addColorStop(0, 'rgba(0, 240, 255, 0.16)');
      sweepGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.strokeStyle = sweepGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(baseR * 0.7, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawConnections() {
    const list = Array.from(state.fingers.values());

    if (state.phase === 'COUNTDOWN') {
      if (list.length < 2) return;
      ctx.save();
      ctx.lineWidth = 1.2 + state.pulseEnergy * 1.4;
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
          grad.addColorStop(0, `rgba(${a.color.rgb}, ${0.22 + state.pulseEnergy * 0.35})`);
          grad.addColorStop(1, `rgba(${b.color.rgb}, ${0.22 + state.pulseEnergy * 0.35})`);
          ctx.strokeStyle = grad;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    } else if (state.phase === 'LOCKED' && state.mode === 'teams') {
      const combined = list.concat(state.ghosts);
      if (combined.length < 2) return;
      ['A', 'B'].forEach((team) => {
        const members = combined.filter((f) => f.team === team);
        if (members.length < 2) return;
        const rgb = TEAM_COLORS[team].rgb;
        ctx.save();
        ctx.strokeStyle = `rgba(${rgb}, 0.58)`;
        ctx.shadowColor = `rgba(${rgb}, 0.85)`;
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            ctx.beginPath();
            ctx.moveTo(members[i].x, members[i].y);
            ctx.lineTo(members[j].x, members[j].y);
            ctx.stroke();
          }
        }
        ctx.restore();
      });
    }
  }

  function drawRoundedPill(x, y, w, h, radius) {
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      return;
    }
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawFingerRing(f, now, progress) {
    const isGhost = f.isGhost === true;
    const isExcluded = !isGhost && (state.phase === 'WAITING' || state.phase === 'COUNTDOWN') && state.excludedIds.has(f.id);
    f.scale += (1 - f.scale) * 0.22;
    const targetAlpha = isGhost ? 0.72 : (f.status === 'loser' ? 0.16 : isExcluded ? 0.52 : 1);
    f.alpha += (targetAlpha - f.alpha) * 0.14;

    if (!reducedMotion) {
      const spinSpeed = state.phase === 'COUNTDOWN' ? (0.045 + progress * 0.14) : (f.status === 'winner' ? (isGhost ? 0.035 : 0.08) : 0.025);
      f.rot += spinSpeed;
    }

    const isWinner = f.status === 'winner';
    const isTeam = f.status === 'teamA' || f.status === 'teamB';
    const baseRadius = isWinner ? 60 : 46;
    const pulseRadius = state.phase === 'COUNTDOWN'
      ? state.pulseEnergy * 8.5
      : (isWinner && !reducedMotion ? Math.sin(now * 0.01) * (isGhost ? 2.5 : 4.5) : 0);
    const r = (baseRadius + pulseRadius) * f.scale;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.globalAlpha = f.alpha;

    const bloom = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.6);
    bloom.addColorStop(0, `rgba(${f.color.rgb}, ${isWinner ? 0.42 : 0.26})`);
    bloom.addColorStop(0.6, `rgba(${f.color.rgb}, 0.08)`);
    bloom.addColorStop(1, `rgba(${f.color.rgb}, 0)`);
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.rotate(f.rot);
    ctx.strokeStyle = f.color.hex;
    ctx.shadowColor = f.color.hex;
    ctx.shadowBlur = isWinner ? 26 : 15;
    ctx.lineWidth = isWinner ? 4.5 : 3.2;
    if (isGhost || isExcluded) ctx.setLineDash([8, 6]);
    for (let i = 0; i < 3; i++) {
      const start = i * ((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + Math.PI * 0.46);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.rotate(-f.rot * 1.4);
    ctx.strokeStyle = `rgba(${f.color.rgb}, 0.78)`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = `rgba(${f.color.rgb}, ${isGhost ? 0.14 : 0.24})`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, isWinner ? 7 : 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (isWinner) {
      ctx.strokeStyle = '#FFE600';
      ctx.shadowColor = '#FFE600';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.4;
      const lockR = r + 13;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (lockR - 8), Math.sin(a) * (lockR - 8));
        ctx.lineTo(Math.cos(a) * (lockR + 8), Math.sin(a) * (lockR + 8));
        ctx.stroke();
      }
    }

    // Only draw result pills when locked (winner / team) so P1-P5 never clutter or get blocked by wrists.
    if (isWinner || isTeam) {
      ctx.shadowBlur = 0;
      ctx.font = '800 13px -apple-system, BlinkMacSystemFont, "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const t = currentDict();
      const meta = TOPIC_META[state.topicId] || TOPIC_META.bill;
      const tagText = isWinner
        ? (t[meta.tag] || t.winnerTag)
        : (f.team === 'A' ? t.teamA : t.teamB);
      const pillW = ctx.measureText(tagText).width + 20;
      const pillH = 24;
      const offset = r + 24;
      // Draw on both top and bottom for winners (when space permits) so a palm never hides the callout.
      const positions = isWinner ? [-offset, offset] : [f.y > state.height * 0.5 ? -offset : offset];
      for (const tagY of positions) {
        if (f.y + tagY < 48 || f.y + tagY > state.height - 48) continue;
        ctx.fillStyle = isWinner ? 'rgba(255, 230, 0, 0.94)' : 'rgba(10, 10, 20, 0.88)';
        ctx.strokeStyle = isWinner ? '#FFFFFF' : f.color.hex;
        ctx.lineWidth = 1.4;
        drawRoundedPill(-pillW / 2, tagY - pillH / 2, pillW, pillH, 999);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isWinner ? '#05050A' : '#FFFFFF';
        ctx.fillText(tagText, 0, tagY + 0.5);
      }
    }

    ctx.restore();
  }

  function updateAndDrawFX() {
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const sw = state.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.12 + 2.2;
      sw.alpha *= 0.91;
      if (sw.alpha < 0.02 || sw.r >= sw.maxR) {
        state.shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(${sw.rgb}, ${sw.alpha})`;
      ctx.lineWidth = sw.lineWidth;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha})`;
      ctx.shadowColor = `rgba(${p.rgb}, ${p.alpha})`;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (state.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${state.flashAlpha})`;
      ctx.fillRect(0, 0, state.width, state.height);
      state.flashAlpha *= 0.85;
    }
  }

  function loop(now) {
    let progress = 0;

    if (state.phase === 'COUNTDOWN') {
      const duration = countdownDuration();
      const elapsed = now - state.countdownStart;
      const remaining = Math.max(0, duration - elapsed);
      progress = Math.min(1, elapsed / duration);

      ui.countdownNum.textContent = (remaining / 1000).toFixed(1);

      if (now >= state.nextBeatTime) {
        sound.playHeartbeat(progress);
        state.pulseEnergy = 1.0;
        if (typeof navigator.vibrate === 'function') {
          try { navigator.vibrate(16); } catch (_) {}
        }
        const rawInterval = (430 - progress * 315) * (duration / 3000);
        state.nextBeatTime = now + Math.min(520, Math.max(105, rawInterval));
      }

      if (remaining <= 0) {
        lockDestiny();
      }
    }

    state.pulseEnergy *= 0.88;

    drawBackground();
    drawConnections();

    for (const g of state.ghosts) {
      drawFingerRing(g, now, progress);
    }

    for (const f of state.fingers.values()) {
      drawFingerRing(f, now, progress);
    }

    updateAndDrawFX();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  translate();
  requestAnimationFrame(loop);
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
