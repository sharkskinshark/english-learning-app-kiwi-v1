// The learner's screens: 今天 (the daily round and extra practice), 筆記 (mistake
// notebook), 紀錄 (own progress) and 點數 (points and rewards). settings.js has 設定.
// They live in a shadow root, because styles.css forces its own look on every
// button and input of the page with !important rules.
(function () {
    'use strict';

    const WEEK_GOAL_DAYS = POINT_RULES.week.days;
    const RANKED_ROUNDS_SHOWN = 10;
    const WEEK_GOAL_KEY = 'englishAppWeekGoalCelebrated';
    const SLOW_SPEECH = 0.6;
    const KIND_LABELS = { mistake: '以前錯過的字', learned: '複習學過的 Flyers 字', warmup: 'Movers 保溫', new: 'Flyers 新字', topic: '這個主題的字' };
    const TABS = [['today', '今天'], ['notes', '筆記'], ['progress', '紀錄'], ['points', '點數'], ['settings', '設定']];
    // Pages that open from a tab, and the tab that stays marked.
    const SUB_PAGES = { weekly: 'progress', cards: 'notes', verbinfo: 'today', verbprogress: 'progress', topics: 'today', more: 'today', holiday: 'today', badges: 'today', analysis: 'settings', reports: 'settings', ranking: 'settings', routines: 'today' };
    const FILTERS = [['', '全部'], ['sound', '發音'], ['spelling', '拼法'], ['order', '順序'], ['meaning', '意思']];
    const MODES = [['spelling', '聽發音拼字'], ['meaning', '看字選意思']];

    const CSS = `
      :host { all: initial; display: block; }
      * { box-sizing: border-box; }
      .app { --ink: #1f2d12; --soft: #55644a; --green: #3f6b14; --line: #b9cf9c;
        min-height: 100vh; min-height: 100dvh; background: #e9f2dc; color: var(--ink);
        font: 400 16px/1.5 'Andika', 'Noto Sans TC', sans-serif; -webkit-text-size-adjust: 100%;
        padding: calc(20px + env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) calc(96px + env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
      .app.round, .app.buds, .app.verbs, .app.routine { padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
      main { max-width: 860px; margin: 0 auto; display: grid; gap: 14px; }
      h1, h2, p { margin: 0; }
      h1 { font-size: 24px; line-height: 1.35; }
      h2 { font-size: 17px; line-height: 1.4; }
      .card { background: #fff; border-radius: 20px; padding: 16px; display: grid; gap: 12px; align-content: start; min-width: 0; }
      .row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
      .row strong { white-space: nowrap; }
      p:empty { display: none; }
      /* Floats, so that a late message never moves a button away from the finger. */
      p[data-speech] { position: fixed; z-index: 10002; left: 50%; bottom: calc(84px + env(safe-area-inset-bottom)); transform: translateX(-50%);
        width: min(92vw, 440px); padding: 10px 14px; border-radius: 12px; background: #1f2d12; color: #fff; pointer-events: none; }
      .round p[data-speech] { bottom: calc(16px + env(safe-area-inset-bottom)); }
      .formal { font-size: 20px; font-weight: 700; }
      .story { font-size: 19px; line-height: 1.7; }
      .story span { cursor: pointer; border-radius: 6px; scroll-margin: 16px 0 110px; }
      .story span.now { background: #ffe9a8; }
      .story span:focus-visible { outline: 3px solid var(--green); outline-offset: 2px; }
      .more summary { min-height: 44px; display: flex; align-items: center; font-weight: 700; cursor: pointer; }
      .more summary::before { content: '＋'; margin-right: 6px; }
      .more[open] > summary::before { content: '－'; }
      .sources { margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8; overflow-wrap: anywhere; }
      .sources a { color: inherit; }
      .solemn .card { background: #f6f7f7; }
      .soft { font-size: 14px; color: var(--soft); }
      button { font: 600 16px/1.4 'Andika', 'Noto Sans TC', sans-serif; color: var(--ink); background: #fff; border: 2px solid var(--line);
        border-radius: 14px; min-height: 48px; padding: 8px 14px; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
      button:focus-visible, input:focus-visible, select:focus-visible, summary:focus-visible, a:focus-visible { outline: 3px solid #1f2d12; outline-offset: 2px; }
      button:active { background: #eef5e2; }
      button:disabled { opacity: .55; cursor: default; }
      .primary { background: var(--green); border-color: var(--green); color: #fff; font-size: 18px; font-weight: 700; min-height: 52px; border-radius: 16px; }
      .primary:active { background: #335710; }
      .left { text-align: left; }
      .menu { display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: left; }
      .menu span:last-child { font-weight: 400; font-size: 15px; color: var(--soft); white-space: nowrap; }
      .plain { border: 0; background: none; padding: 0 4px; min-height: 44px; }
      .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      input { width: 100%; height: 60px; border: 2px solid #6f9a35; border-radius: 14px; padding: 0 14px; color: var(--ink); background: #fbfdf6;
        font: 400 28px 'Andika', sans-serif; letter-spacing: 2px; -webkit-appearance: none; appearance: none; }
      label { font-weight: 700; }
      .emoji { font-size: 56px; line-height: 1.15; }
      img.emoji { display: block; flex: none; width: 1.2em; height: 1.2em; }
      .blanks { font-family: 'Andika', monospace; font-size: 26px; white-space: pre-wrap; overflow-wrap: anywhere; }
      .meaning { font-size: 22px; line-height: 1.4; font-weight: 700; overflow-wrap: anywhere; }
      .clue { display: grid; gap: 12px; }
      .answer { display: grid; gap: 12px; }
      .word { font-size: 32px; line-height: 1.3; font-weight: 700; letter-spacing: 1px; overflow-wrap: anywhere; }
      .typed { font-size: 26px; line-height: 1.3; letter-spacing: 2px; overflow-wrap: anywhere; }
      .kk { font-size: 21px; line-height: 1.4; }
      mark { background: #ffd84d; color: inherit; border-radius: 6px; padding: 0 2px; }
      .typed mark { background: #f6cfc0; }
      .chunks { display: flex; flex-wrap: wrap; gap: 6px; }
      .chunk { display: grid; justify-items: center; min-width: 38px; padding: 4px 8px; border-radius: 10px; background: #eef5e2; }
      .chunk b { font-size: 22px; line-height: 1.3; }
      .chunk span { font-size: 16px; line-height: 1.4; }
      .chunk .silent { font: 400 12px/1.9 'Noto Sans TC', sans-serif; color: var(--soft); }
      .chunk.missed { background: #ffe58a; }
      .gap { width: 10px; }
      .tip { background: #fff3bf; border-radius: 10px; padding: 8px 12px; font-size: 15px; }
      .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
      .day { display: grid; justify-items: center; gap: 4px; font-size: 14px; }
      .day i { width: 36px; height: 36px; border-radius: 50%; border: 2px solid #6f9a35; display: grid; place-items: center; font-style: normal; font-size: 14px; }
      .day.done i { background: var(--green); border-color: var(--green); color: #fff; }
      .day.now span { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
      .filters { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
      .filters button { min-height: 44px; padding: 0; font-size: 15px; }
      .filters [aria-pressed="true"] { background: var(--green); border-color: var(--green); color: #fff; }
      .filters.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .filters.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .filters.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .pill { background: #ffd84d; border: 0; border-radius: 999px; padding: 4px 16px; min-height: 44px; font-weight: 700; }
      .balance { background: #ffd84d; gap: 4px; }
      .balance strong { font-size: 48px; line-height: 1.1; }
      .field { width: 100%; height: 52px; border: 2px solid #6f9a35; border-radius: 14px; padding: 0 14px; color: var(--ink); background: #fbfdf6; font-size: 18px; letter-spacing: 0; font-family: 'Andika', 'Noto Sans TC', sans-serif; }
      .month { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; font-size: 13px; line-height: 1.3; }
      .date { display: grid; align-content: center; min-height: 44px; border-radius: 10px; background: #eef5e2; }
      .date strong { font-size: 15px; font-variant-numeric: tabular-nums; }
      .date.done { background: var(--green); color: #fff; }
      .date.now { box-shadow: 0 0 0 2px #1f2d12; }
      .check { display: flex; gap: 10px; align-items: flex-start; font-size: 15px; }
      .check input { appearance: auto; flex: none; width: 24px; height: 24px; min-height: 0; margin: 0; padding: 0; accent-color: #3f6d12; }
      .field.number { width: 120px; }
      .chart { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
      .week { display: grid; justify-items: center; text-align: center; font-size: 14px; line-height: 1.4; }
      .week strong { font-size: 18px; }
      .plot { width: 100%; max-width: 56px; height: 96px; display: flex; align-items: flex-end; border-bottom: 1px solid #55644a; margin-bottom: 4px; }
      .plot i { width: 100%; min-height: 2px; background: #6f9a35; border-radius: 4px 4px 0 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 6px 0; text-align: right; font-weight: 400; }
      th:first-child { text-align: left; }
      thead th { font-size: 14px; color: var(--soft); }
      td { font-weight: 700; font-variant-numeric: tabular-nums; }
      ol { list-style: none; margin: 0; padding: 0; }
      .round-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 8px; padding: 10px 0; border-top: 1px solid #dbe8c8; font-size: 15px; line-height: 1.45; }
      .round-row > :last-child { text-align: right; }
      .rank { font-size: 20px; font-weight: 700; }
      .reward { border-top: 1px solid #dbe8c8; padding-top: 10px; }
      .reward span { overflow-wrap: anywhere; min-width: 0; }
      .grid { display: grid; gap: 14px; }
      .topic-list { display: grid; gap: 8px; }
      a { color: var(--green); }
      .lane { height: 104px; }
      .account-line { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; align-items: center; font-size: 15px; line-height: 1.35; }
      .account-line[hidden] { display: none; }
      .account-line span { overflow-wrap: anywhere; }
      .account-line button { min-height: 44px; }
      .account-line .tip { grid-column: 1 / -1; margin: 0; }
      .account-line.out { background: #fff3bf; border-radius: 14px; padding: 8px 12px; }
      .account main { max-width: 480px; }
      .account h1 { text-align: center; }
      .google { min-height: 44px; display: grid; justify-items: center; }
      @media (max-height: 500px) { .lane { display: none; } }
      ${MARQUEE_CSS}
      ${BUDS_CSS}
      ${ROUTINE_CSS}
      ${VERBS_CSS}
      ${POINTS_CSS}
      ${DRAWER_CSS}
      .badge-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
      .badge { align-content: start; justify-items: center; text-align: center; gap: 4px; padding: 14px 10px; border: 2px solid transparent; }
      .badge.earned { background: #fff8d6; border-color: #e0b400; }
      .badge .figure { font-size: 40px; line-height: 1.25; }
      .badge:not(.earned) .figure { filter: grayscale(1); opacity: .45; }
      .meter { justify-self: stretch; height: 8px; border-radius: 4px; background: #dbe8c8; overflow: hidden; }
      .meter i { display: block; height: 100%; border-radius: 4px; background: var(--green); }
      .award { justify-self: stretch; text-align: left; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px 12px; align-items: center; }
      .award .figure { font-size: 40px; line-height: 1.25; }
      .award.fresh .figure { animation: award-pop .7s ease-out both; }
      @keyframes award-pop { 0% { transform: scale(.2) rotate(-25deg); opacity: 0; } 60% { transform: scale(1.3) rotate(8deg); opacity: 1; } 100% { transform: none; } }
      @media (prefers-reduced-motion: reduce) { .award.fresh .figure { animation: none; } }
      .bar { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; }
      .bar i { height: 8px; border-radius: 4px; background: #cfdfb8; }
      .bar i.good { background: var(--green); } .bar i.bad { background: #d9a400; } .bar i.now { background: #1f2d12; }
      nav { position: fixed; z-index: 10001; left: 0; right: 0; bottom: 0; background: #fff; border-top: 1px solid #dbe8c8;
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px;
        padding: 6px max(8px, calc(50vw - 300px)) calc(8px + env(safe-area-inset-bottom)); }
      nav button { padding: 0; border: 0; min-height: 52px; font-weight: 700; }
      nav [aria-current] { background: #d4e6b8; }
      /* The day's practice and the shortcuts on 今天: all of it fits on one iPhone screen. */
      .step { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: center; width: 100%; min-height: 44px; padding: 4px 0;
        text-align: left; border: 0; border-top: 1px solid #dbe8c8; border-radius: 0; }
      .step > i { width: 26px; height: 26px; border: 2px solid #6f9a35; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 14px; }
      .step.done > i { background: var(--green); border-color: var(--green); color: #fff; }
      .step:disabled { opacity: 1; }
      .shortcuts { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 7px; }
      .shortcuts > * { grid-column: span 3; }
      .shortcuts > .narrow { grid-column: span 2; }
      .shortcut { display: grid; align-content: center; min-height: 48px; padding: 2px 12px; text-align: left; line-height: 1.35; }
      .shortcut.fresh { background: #fff3bf; border-color: #e0b400; }
      .step .soft, .shortcut .soft { font-weight: 400; }
      .totals { display: grid; gap: 2px; padding-bottom: 12px; border-bottom: 1px solid #dbe8c8; }
      .figures { display: flex; flex-wrap: wrap; gap: 0 24px; font-size: 18px; }
      .figures b { font-size: 40px; line-height: 1.2; font-variant-numeric: tabular-nums; }
      /* On a phone the keyboard takes about half the screen: keep the question, the
         box and the main button together above it. */
      @media (max-width: 699px) {
        .app.typing { padding-top: calc(8px + env(safe-area-inset-top)); }
        .typing main, .typing .grid { gap: 6px; }
        .lane { height: 80px; }
        .typing .card > .soft { font-size: 13px; line-height: 1.3; }
        .typing .blanks { font-size: 22px; line-height: 1.3; }
        .typing .card > label { line-height: 1.3; }
        .typing .card { padding: 12px 14px; gap: 8px; }
        .typing .clue { grid-template-columns: auto minmax(0, 1fr); align-items: center; }
        .typing .clue > :only-child { grid-column: 1 / -1; }
        .typing .emoji { font-size: 40px; }
        .typing .meaning { font-size: 18px; line-height: 1.35; }
        .typing .answer { grid-template-columns: minmax(0, 1fr) auto; gap: 8px; }
        .typing .answer input { font-size: 24px; letter-spacing: 1px; height: 52px; padding: 0 10px; }
      }
      /* A phone, or an iPad on its side. Opened from the home screen, they keep space free above and below. */
      @media (max-width: 699px), (max-height: 850px) {
        .app.today { padding-top: calc(10px + env(safe-area-inset-top)); }
        .today main { gap: 9px; }
        .today .card { padding: 12px 16px 6px; gap: 9px; }
      }
      @media (min-width: 700px) {
        .cols { grid-template-columns: 1fr 1fr; align-items: start; }
        .shortcuts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
        .shortcuts.many { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        .shortcuts > *, .shortcuts > .narrow { grid-column: auto; }
        .shortcut { min-height: 58px; }
        .topic-list { grid-template-columns: 1fr 1fr; }
        .cols > .tall { grid-row: span 2; }
        .word { font-size: 38px; }
      }`;

    const root = document.getElementById('kiwiApp').attachShadow({ mode: 'open' });
    let tab = 'today';
    let topicLevel = NEW_WORD_LEVEL;
    let topicMode = 'spelling';
    let shownHoliday = '';
    let holidayFrom = 'today';
    let showMastered = false;
    let filter = '';
    let shownMonth = '';
    let notesKind = 'word';
    let order = 'recent';
    let parentFrom = 'points';
    const PARENT_AWAY_MS = 2 * 60 * 1000;
    let parentOpen = ''; // once the PIN was entered: which PIN that was
    let resetStep = ''; // where 忘記密碼 is: '' closed, 'email' or 'code', which asks for the code from the mail
    let pinNote = ''; // shown once in 家長設定, after a new PIN or email
    let prizesSaved = false; // says so once, after the page is drawn again
    let round = null;
    let speechNoteTimer = 0;
    let clearReading = () => {}; // takes the mark off the sentence that was read before

    /* ---------- Small helpers ---------- */

    // Text always goes in as text nodes: what the child typed is never parsed as HTML.
    function el(tag, props = {}, ...children) {
        const [name, ...classes] = tag.split('.');
        const node = document.createElement(name || 'div');
        if (classes.length) node.className = classes.join(' ');
        Object.entries(props).forEach(([key, value]) => {
            if (value === false || value === null || typeof value === 'undefined') return;
            if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
            else node.setAttribute(key, value === true ? '' : value);
        });
        node.append(...children.flat(Infinity).filter(child => child !== null && child !== false && typeof child !== 'undefined'));
        return node;
    }

    const button = (label, onclick, kind = '') => el(`button${kind ? '.' + kind : ''}`, { type: 'button', onclick }, label);
    const menuButton = (label, value, onclick) => el('button.menu', { type: 'button', onclick }, el('span', {}, label), el('span', {}, value));
    const choices = (kind, label, options, selected, choose) => el(`.filters${kind}`, { role: 'group', 'aria-label': label }, options.map(([key, text]) =>
        el('button', { type: 'button', 'aria-pressed': String(key === selected), onclick: () => { choose(key); render(); } }, text)));
    const kindLabel = item => (item.kind === 'new' && item.level === HOLIDAY_LEVEL ? '節日新字' : KIND_LABELS[item.kind]);
    // Words that no emoji fits have a drawing of their own, in pictures/.
    const wordPicture = ({ picture, emoji }) => (picture
        ? el('img.emoji', { src: `pictures/${picture}`, alt: '' })
        : emoji && el('span.emoji', { 'aria-hidden': 'true' }, emoji));
    const row = (label, value) => el('.row', {}, el('span', {}, label), el('strong', {}, value));

    // slow: true, or how fast (1 is the normal speed).
    function say(word, slow = false, onEnded) {
        clearReading();
        const note = root.querySelector('[data-speech]');
        if (note) note.textContent = '';
        speakWord(word, { rateScale: slow === true ? SLOW_SPEECH : slow || 1, onEnded });
    }

    window.addEventListener('speech:feedback', (event) => {
        const note = root.querySelector('[data-speech]');
        if (!note) return;
        const { isError, source } = event.detail;
        note.textContent = isError ? '聲音沒有播出來，請再按一次，或到「設定」換一個英文聲音。'
            : tab === 'settings' && source ? `剛才播放的是：${source}` : '';
        clearTimeout(speechNoteTimer);
        speechNoteTimer = setTimeout(() => { note.textContent = ''; }, tab === 'settings' ? 30000 : 5000);
    });

    const listenPair = word => el('.pair', {}, button('聽發音', () => say(word)), button('慢慢聽', () => say(word, true)));

    const listenButtons = word => [
        listenPair(word),
        el('p', { 'data-speech': true, role: 'status' })
    ];

    function chunkRow(word, missed = []) {
        const phonetics = getWordPhonetics(word);
        if (!phonetics) return null;
        const missedAt = new Set(missed.map(chunk => chunk.start));
        return el('.chunks', { role: 'group', 'aria-label': '字母和聲音的對應' }, phonetics.chunks.map(chunk => (chunk.space
            ? el('span.gap')
            : el(`.chunk${missedAt.has(chunk.start) ? '.missed' : ''}`, {}, el('b', { lang: 'en' }, chunk.letters),
                chunk.sound ? el('span', {}, chunk.sound) : el('span.silent', {}, '不發音')))));
    }

    function kkText(word) {
        const phonetics = getWordPhonetics(word);
        return phonetics ? el('span.kk', {}, `[${phonetics.kk}]`) : null;
    }

    const markedLetters = marks => marks.map(({ letter, differs }) => (differs ? el('mark', {}, letter) : letter));

    const wordInput = (id, onEnter) => el('input', {
        id, type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done',
        onkeydown: (event) => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); onEnter(); } }
    });

    const normalizeAnswer = text => text.trim().toLowerCase().replace(/[‘’`´]/g, "'").replace(/[‐-―]/g, '-').replace(/\s+/g, ' ');

    function describeDay(dateKey) {
        const today = getLocalDateKey();
        if (dateKey <= today) return '今天';
        if (dateKey === addDays(today, 1)) return '明天';
        const [, month, day] = dateKey.split('-').map(Number);
        return `${month}/${day}`;
    }

    /* ---------- 今天 ---------- */

    function totalsPanel() {
        const { days, minutes, untimedDays, since } = sumPractice();
        const hours = Math.floor(minutes / 60);
        const figure = (value, unit) => [el('b', {}, String(value)), ` ${unit} `];
        return el('.totals', {},
            el('h2', {}, '累積練習'),
            el('.figures', {},
                el('span', {}, figure(days, '天')),
                el('span', {}, hours > 0 && figure(hours, '小時'), figure(minutes % 60, hours > 0 ? '分' : '分鐘'))),
            el('p.soft', {}, since ? `從 ${since.replaceAll('-', '/')} 開始記錄${untimedDays ? `，其中 ${untimedDays} 天沒有記時間` : ''}` : '練完第一題就開始累積'));
    }

    // An empty strip: environment.js animates the kiwis outside this shadow root,
    // and render() moves them over the strip.
    const kiwiLane = () => {
        const kiwis = document.getElementById('kiwi-container');
        return kiwis && kiwis.style.display !== 'none' && el('.lane', { 'aria-hidden': 'true' });
    };

    const describePractice = (isDone, minutes) => (!isDone ? '沒有練習' : minutes ? `練了 ${minutes} 分鐘` : '有練習，沒有記時間');

    function getWeek() {
        const today = getLocalDateKey();
        const saturday = getReportSaturday(today); // the week of the points
        const practised = getPracticeDays();
        return ['六', '日', '一', '二', '三', '四', '五'].map((name, i) => {
            const date = addDays(saturday, i);
            return { name, date, isToday: date === today, isDone: date in practised, minutes: practised[date] };
        });
    }

    function weekCard() {
        const week = getWeek();
        const practised = week.filter(day => day.isDone).length;
        const missing = WEEK_GOAL_DAYS - countGoalDays();
        return el('section.card', {},
            el('h2', {}, `這週練了 ${practised} 天`),
            el('.days', {}, week.map(day => el(`.day${day.isDone ? '.done' : ''}${day.isToday ? '.now' : ''}`,
                { role: 'img', 'aria-label': `星期${day.name}，${describePractice(day.isDone, day.minutes)}` },
                el('span', {}, day.name), el('i', {}, day.isDone && (day.minutes || '✓'))))),
            el('p.soft', {}, '圈裡的數字是練習分鐘數。', missing > 0 ? `再有 ${missing} 天做完當天的必練，就達到本週目標。` : '本週目標達成了。'));
    }

    function todayView() {
        if (!Object.keys(vocab).length) return [el('h1', {}, '今天的練習'), el('.card', {}, el('p', {}, '單字正在載入。如果等很久，請重新整理。'))];
        collectAwards(vocab); // from another device, or from before the badges were back
        const { words } = planTodayRound(vocab);
        const unmastered = getNotebookEntries().filter(entry => !entry.mastered);
        const holidays = listActiveHolidays();
        const mayBeAsked = [...words, ...unmastered].map(item => item.word);
        const settled = getSettledWeek();
        const badges = listBadges(vocab);
        const { days, minutes } = sumPractice();
        const hours = Math.floor(minutes / 60);
        const time = [hours > 0 && `${hours} 小時`, hours < 100 && `${minutes % 60} 分`].filter(Boolean).join(' ');
        // No spellings here: these words may come up as soon as a round starts.
        const shortcuts = [
            settled.isOpen && shortcut('本週結算', `${settled.points} 點`, pointsViews.openRewards, '.fresh'),
            hasUnseenReport() && shortcut('每週總統計', '看字卡', budsViews.openReport, '.fresh'),
            ...holidays.map(id => shortcut(`${EVENTS[id].name} ${EVENTS[id].emoji}`, `${EVENTS[id].words.length} 個單字`, () => openHoliday(id))),
            shortcut('這週做完必練', `${countGoalDays()} / ${WEEK_GOAL_DAYS} 天`, () => openTab('progress')),
            shortcut('我的徽章', `${badges.filter(badge => badge.earned).length} / ${badges.length} 個`, () => openTab('badges')),
            shortcut('累積練習', `${days} 天 ${time}`, () => openTab('progress')),
            shortcut('更多練習', unmastered.length > 0 ? `${unmastered.length} 個字還沒記牢` : '選主題、動詞教室', () => openTab('more'))
        ].filter(Boolean);
        return [
            el('.row', {}, el('h1', {}, '今天的練習'), button(`${getPointsBalance().available} 點`, () => openTab('points'), 'pill')),
            accountLine(),
            kiwiLane(),
            !isMemorialDay() && holidays.filter(id => !EVENTS[id].solemn).map(id => holidayMarquee(el, id, mayBeAsked)),
            dayCard(words.length),
            shortcutGrid(shortcuts)
        ];
    }

    // Whose records these are, on 今天 and in the drawer. Without an account the points start at 0,
    // which looks like lost records on a second device.
    function accountLine() {
        const { nickname, email, text, failed, signedIn, signingOut, isSignedOut } = getAccountInfo();
        if (nickname) {
            const signOut = signedIn && button('登出', askToSignOut);
            if (signOut) signOut.disabled = signingOut;
            return el('.account-line', { 'data-account': true },
                el('span', {}, el('strong', {}, `${signedIn ? '已登入' : '離線'}：${nickname}`), el('br'), el('span.soft', {}, email)), signOut,
                failed && el('p.tip', { role: 'status' }, text));
        }
        return el(`.account-line${isSignedOut ? '.out' : ''}`, { 'data-account': true, hidden: !isSignedOut },
            el('span', {}, el('strong', {}, '還沒登入'), el('br'), '登入後才看得到原本的點數和紀錄'), button('登入 Gmail', askToSignIn));
    }

    const shortcut = (label, value, onclick, kind = '') => el(`button.shortcut${kind}`, { type: 'button', onclick },
        el('span.soft', {}, label), el('span', {}, value));

    // Never more than three lines on a phone: with over six, the first ones stand three in a line.
    function shortcutGrid(items) {
        const extra = Math.max(0, items.length - 6);
        items.slice(0, extra * 3).forEach(item => item.classList.add('narrow'));
        return el(`.shortcuts${extra ? '.many' : ''}`, {}, items);
    }

    // The parts of the day. The big button always starts the next one that is not done.
    function dayCard(wordCount) {
        const day = getPointsByDay()[getLocalDateKey()] || {};
        const budsCount = planBudsWords(vocab).length;
        const underWay = getRoutineUnderWay();
        const details = {
            today: wordCount > 0 ? `${wordCount} 個字` : '今天沒有要練的字',
            buds: `${budsCount} 個字`,
            verbs: getVerbsData().check ? `第 ${planVerbRound(vocab).stage} 關` : '先做小檢查',
            routine: underWay ? `還差 ${underWay.left.length} 個練習` : getRoutineStoryOfDay().zh
        };
        const isEmpty = id => (id === 'today' && wordCount === 0) || (id === 'buds' && budsCount === 0);
        const next = DAILY_AREAS.find(({ id }) => !isPartDone(id, day) && !isEmpty(id));
        const mustDo = getMustDo();
        const mustDoLeft = mustDo.filter(id => !isPartDone(id, day)).length;
        const points = getDonePoints(day);
        return el('section.card', {},
            row(mustDoLeft > 0 ? `還有 ${mustDoLeft} 項必練` : points < POINTS_FULL_DAY ? '必練都完成了！' : '今天全部完成了！', `${points} / ${POINTS_FULL_DAY} 點`),
            el('.meter.tall', { 'aria-hidden': 'true' }, el('i', { style: `width: ${points / POINTS_FULL_DAY * 100}%` })),
            next && button(`開始：${next.name}`, startPart[next.id], 'primary'),
            el('div', {}, DAILY_AREAS.map(({ id, name }) => {
                const isDone = isPartDone(id, day);
                return el(`button.step${isDone ? '.done' : ''}`, { type: 'button', disabled: isEmpty(id), onclick: startPart[id] },
                    el('i', { 'aria-hidden': 'true' }, isDone && '✓'),
                    el('span', {}, el('strong', {}, name), !mustDo.includes(id) && el('span.soft', {}, '（選練）')),
                    el('span.soft', {}, isDone ? '完成了' : details[id]));
            })));
    }

    function moreView() {
        const waiting = getNotebookEntries().filter(entry => !entry.mastered).length;
        return [
            el('.row', {}, el('h1', {}, '更多練習'), button('回今天', () => openTab('today'), 'plain')),
            el('.grid.cols', {}, extraCard(waiting), verbsViews.todayCard(), budsViews.todayCard(), routineViews.todayCard())
        ];
    }

    const extraCard = waiting => el('section.card', {},
        el('h2', {}, '想多練一點'),
        waiting > 0 && menuButton('只練還沒記牢的字', `${waiting} 個`, () => startWeakRound()),
        menuButton('自己選級別、主題或節日', '›', () => openTab('topics')),
        el('p.soft', {}, '多練的部分也會記進筆記和紀錄，但不加點數。'));

    function openHoliday(id) {
        shownHoliday = id;
        holidayFrom = tab;
        openTab('holiday');
    }

    /* ---------- Badges and challenges ---------- */

    const meter = ({ count, goal }) => el('.meter', { 'aria-hidden': 'true' }, el('i', { style: `width: ${Math.round(count / goal * 100)}%` }));
    const awardName = ({ name, title }) => el('span', {}, el('strong', {}, name), ' ', el('span.soft', { lang: 'en' }, title));
    const awardFigure = ({ emoji }) => el('span.figure', { 'aria-hidden': 'true' }, emoji);

    function badgesView() {
        const badges = listBadges(vocab);
        return [
            el('.row', {}, el('h1', {}, '我的徽章'), button('回今天', () => openTab('today'), 'plain')),
            el('p', {}, `得到 ${badges.filter(badge => badge.earned).length} 個，一共 ${badges.length} 個。得到的徽章會一直留著。`),
            el('.badge-grid', {}, badges.map(badge => el(`article.card.badge${badge.earned ? '.earned' : ''}`, {},
                awardFigure(badge), el('strong', {}, badge.name), el('span.soft', { lang: 'en' }, badge.title), el('span.soft', {}, badge.rule),
                badge.earned ? el('strong', {}, '✓ 得到了') : [meter(badge), el('span', {}, `${badge.count} / ${badge.goal}`)])))
        ];
    }

    const challengesCard = id => el('section.card', {}, el('h2', {}, '節日挑戰'),
        listHolidayChallenges(id).map(item => el('.award', {}, awardFigure(item), el('.grid', { style: 'gap: 4px' },
            el('.row', {}, awardName(item), el('strong', {}, item.earned ? '✓ 完成' : `${item.count} / ${item.goal}`)),
            el('span.soft', {}, item.rule), !item.earned && meter(item)))),
        el('p.soft', {}, `節日積分 ${getHolidayScore()} 分。登入以後，會排進「設定」裡「排行榜」的「節日冠軍」。`));

    // What a round has just completed.
    const awardsCard = ({ badges, challenges }) => [['得到新徽章', badges], ['完成節日挑戰', challenges]].map(([title, items]) => items.length > 0
        && el('section.card.badge.earned', {}, el('h2', {}, title), items.map(item => el('.award.fresh', {}, awardFigure(item),
            el('.grid', { style: 'gap: 0' }, awardName(item), el('span.soft', {}, item.rule))))));

    // A tap on a sentence reads it; the buttons read them all and mark the one that is heard.
    function storyReader(text) {
        const paragraphs = text.split('\n\n').map(paragraph => splitSentences(paragraph).map(sentence => el('span', {
            role: 'button', tabindex: '0',
            onclick: event => read(spans.indexOf(event.currentTarget), { isWhole: false }),
            onkeydown: (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                event.currentTarget.click();
            }
        }, sentence)));
        const spans = paragraphs.flat();
        let running = null; // the button of the reading that is on
        const buttons = [['聽整篇', false], ['慢慢聽整篇', true]].map(([label, isSlow]) => {
            const node = button(label, () => {
                const wasRunning = running === node;
                stopSpeech();
                mark();
                if (!wasRunning) read(0, { isWhole: true, isSlow, node });
            });
            node.dataset.label = label;
            return node;
        });

        function mark(span = null, node = null) {
            running = node;
            spans.forEach(item => item.classList.toggle('now', item === span));
            buttons.forEach((item) => { item.textContent = item === node ? '停止' : item.dataset.label; });
        }

        function read(at, { isWhole, isSlow = false, node = null }) {
            const span = spans[at];
            say(span.textContent, isSlow, () => {
                if (!span.isConnected || !span.classList.contains('now')) return; // the page was left
                if (isWhole && spans[at + 1]) read(at + 1, { isWhole, isSlow, node });
                else mark();
            });
            mark(span, node);
            if (isWhole) span.scrollIntoView({ block: 'nearest' });
            clearReading = () => mark();
        }

        return [
            el('p.soft', {}, '點一個句子，可以只聽那一句。'),
            el('.pair', {}, buttons),
            paragraphs.map(sentences => el('p.story', { lang: 'en' }, sentences.flatMap((span, i) => (i ? [' ', span] : [span]))))
        ];
    }

    // The English first; the Chinese and the sources open on a tap.
    function storyCard(id) {
        const story = HOLIDAY_STORIES[id]?.();
        return story && el('section.card', {}, el('h2', {}, '讀一讀'),
            storyReader(story.en),
            el('details.more', {}, el('summary', {}, '看中文說明'), story.zh.split('\n\n').map(text => el('p', {}, text))),
            el('details.more', {}, el('summary', {}, '資料來源（給家長）'), el('ul.sources', {}, story.sources.map(([label, url]) =>
                el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener' }, label))))));
    }

    function zodiacCard() {
        const zodiac = getShownZodiac();
        if (!zodiac) return null;
        const { name, title, emoji, words, year, start, isComing } = zodiac;
        const [month, day] = start.split('-').slice(1).map(Number);
        const practise = mode => () => startTopicRound(HOLIDAY_LEVEL, ZODIAC_TOPIC, mode);
        return el('section.card', {}, el('h2', {}, `${isComing ? '快到了' : '今年的生肖'}：${name}年 ${emoji}`),
            el('p', { lang: 'en' }, `Year of the ${title}`),
            el('p.soft', {}, `${year} 年 ${month} 月 ${day} 日（農曆初一）起是${name}年。這裡有 ${words.length} 個${name}年的單字。`),
            el('.pair', {}, MODES.map(([mode, label]) => button(label, practise(mode)))));
    }

    const wordCards = category => el('.grid.cols', {}, listTopicWords(vocab, HOLIDAY_LEVEL, category).map(item => el('article.card', {},
        el('.row', {}, el('p.word', { lang: 'en' }, item.word), wordPicture(item)),
        kkText(item.word), el('p', { lang: 'en' }, item.meaning), chunkRow(item.word), listenPair(item.word))));

    function holidayView() {
        const { name, title, emoji, solemn } = EVENTS[shownHoliday];
        const isLunarNewYear = shownHoliday === 'chinesenewyear';
        const { start, end } = getHolidayPeriod(shownHoliday, new Date().getFullYear());
        const dates = [...new Set([start, end])].map(date => date.split('-').map(Number).join('/')).join(' 到 ');
        const practise = mode => () => startTopicRound(HOLIDAY_LEVEL, shownHoliday, mode);
        return [
            el('.row', {}, el('h1', {}, `${name}單字 ${emoji}`), button(holidayFrom === 'topics' ? '回主題' : '回今天', () => openTab(holidayFrom), 'plain')),
            title && el('p.formal', { lang: 'en' }, title),
            !solemn && !isMemorialDay() && holidayMarquee(el, shownHoliday),
            storyCard(shownHoliday),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '練習'),
                    el('.pair', {}, MODES.map(([mode, label]) => button(label, practise(mode)))),
                    el('p.soft', {}, `一回最多 ${EXTRA_ROUND_SIZE} 個字，先出最久沒練的。${dates} 會出現在「今天」，其他日子也可以從「自己選」進來。`)),
                isLunarNewYear && zodiacCard(),
                !solemn && challengesCard(shownHoliday)),
            isLunarNewYear && getShownZodiac() && [el('h2', {}, `${getShownZodiac().name}年的單字`), wordCards(ZODIAC_TOPIC), el('h2', {}, `${name}的單字`)],
            wordCards(shownHoliday),
            el('p', { 'data-speech': true, role: 'status' })
        ];
    }

    function topicsView() {
        const isHolidays = topicLevel === HOLIDAY_LEVEL;
        return [
            el('.row', {}, el('h1', {}, '自己選主題'), button('回今天', () => openTab('today'), 'plain')),
            el('section.card', {},
                el('h2', {}, '級別'), choices('.four', '級別', Object.entries(LEVEL_LABELS), topicLevel, (key) => { topicLevel = key; }),
                !isHolidays && [el('h2', {}, '怎麼練'), choices('.two', '怎麼練', MODES, topicMode, (key) => { topicMode = key; })]),
            el('section.card', {}, el('h2', {}, isHolidays ? '節日和季節' : '主題'),
                el('.topic-list', {}, listTopics(vocab, topicLevel).map(({ category, label, emoji, practised, total }) =>
                    menuButton(`${emoji} ${label}`, `練過 ${practised} / ${total}`,
                        () => (isHolidays ? openHoliday(category) : startTopicRound(topicLevel, category, topicMode))))),
                !isHolidays && el('p.soft', {}, `一回最多 ${EXTRA_ROUND_SIZE} 個字，先出最久沒練的。`))
        ];
    }

    /* ---------- One round ---------- */

    const TODAY = { name: '今天的練習', level: 'mixed', category: 'today' };

    // source: name, level and category for the session log, mode, and again for another round of the same kind.
    function startRound(words, source) {
        const { level, category, mode = 'spelling', isReview = false } = source;
        const now = Date.now();
        round = { id: now, words, source, pointsBefore: getPointsSummary().byReason, index: 0, step: '', results: [], retyped: [], corrected: [], typed: '', cause: '', heard: false };
        startSessionLog({ mode, isReview, level, category, total: words.length });
        openQuestion();
    }

    // Without a list: the words that need it most from the whole notebook.
    function startWeakRound(entries = getNotebookEntries()) {
        const words = planWeakRound(vocab, entries);
        if (words.length) startRound(words, { name: '還沒記牢的字', level: 'mixed', category: 'weak', isReview: true, again: () => startWeakRound() });
        else openTab('notes');
    }

    function startTopicRound(level, category, mode) {
        startRound(planTopicRound(vocab, level, category, mode), {
            name: `${LEVEL_LABELS[level]} ${getTopicLabel(category)}`, level, category, mode, again: () => startTopicRound(level, category, mode)
        });
    }

    const asksMeaning = () => round.source.mode === 'meaning';

    function openQuestion() {
        const item = round.words[round.index];
        if (asksMeaning()) {
            Object.assign(round, { step: 'choose', options: pickMeanings(vocab, item), chosen: '' });
            render();
            say(item.word);
            return;
        }
        Object.assign(round, { step: item.kind === 'new' ? 'learn' : 'spell', typed: '', cause: '', slipped: false, heard: !item.fromMeaning });
        render();
        if (round.heard) say(item.word);
    }

    const isWordMastered = word => getWordSchedule(getReviewWords()[word]?.history).mastered;

    function answer(typed) {
        const item = round.words[round.index];
        const correct = normalizeAnswer(typed) === normalizeAnswer(item.word);
        // A new word was on screen a moment ago, so it does not count as recalled yet.
        // After a slip the right spelling has been on screen too, and so it was in today's Spelling Buds, 日常生活 or 動詞變化.
        const hinted = item.kind === 'new' || round.slipped || getWordsShownOn(getLocalDateKey()).includes(item.word);
        const phase = item.kind === 'new' ? 'learn' : 'review';
        const wasMastered = isWordMastered(item.word);
        round.entryBefore = getReviewWords()[item.word];
        logSessionAnswer(item.word, { mode: 'spelling', correct, hinted });
        saveForReview(item, correct, {
            mode: 'spelling', phase, hinted, typedAnswer: typed.trim(), questionKey: `today-${round.id}-${round.index}${round.slipped ? '-retyped' : ''}`
        });
        // Known Movers words are only warm-up. Points are for new words and past mistakes.
        const wasLearned = item.level === NEW_WORD_LEVEL || getWordSchedule(getReviewWords()[item.word]?.history).misses > 0;
        if (wasLearned && !wasMastered && isWordMastered(item.word)) logSessionMastered(item.word);
        if (correct && round.slipped) logSessionRetyped();
        round.results[round.index] = correct;
        round.retyped[round.index] = correct && round.slipped;
        Object.assign(round, { typed: typed.trim(), step: correct ? 'right' : 'why' });
        render();
        say(item.word);
    }

    const canBeSlip = () => !!round.typed && !round.slipped; // once per question

    // A slip of the finger is not a mistake: the answer is taken back and typed again, once per question.
    function retypeAfterSlip() {
        const { word } = round.words[round.index];
        undoSessionAnswer();
        restoreReviewEntry(word, round.entryBefore);
        delete round.results[round.index];
        Object.assign(round, { step: 'spell', typed: '', slipped: true });
        render();
    }

    // The word was in front of the child, so a wrong choice means that its meaning is not known yet.
    function answerMeaning(chosen) {
        const item = round.words[round.index];
        const correct = chosen === item.meaning;
        logSessionAnswer(item.word, { mode: 'meaning', correct });
        saveForReview(item, correct, {
            mode: 'meaning', phase: 'learn', selectedAnswer: chosen, correctAnswer: item.meaning, questionKey: `meaning-${round.id}-${round.index}`
        });
        if (!correct) saveMistakeCause(item.word, 'meaning', 'meaning');
        round.results[round.index] = correct;
        Object.assign(round, { chosen, step: correct ? 'right' : 'meaningTip' });
        render();
        say(item.word);
    }

    function nextQuestion() {
        round.index++;
        if (round.index < round.words.length) openQuestion();
        else finishRound();
    }

    function finishRound() {
        round.log = finishSessionLog();
        round.awards = recordCompletedRound(round.words.map((item, i) => ({ ...item, correct: !!round.results[i] })));
        round.step = 'done';
        render();
        if (!celebrateWeekGoal() && round.source === TODAY) window.playConfetti?.();
    }

    function celebrateWeekGoal() {
        const week = getWeek();
        if (countGoalDays() < WEEK_GOAL_DAYS) return false;
        try {
            if (localStorage.getItem(WEEK_GOAL_KEY) === week[0].date) return false;
            localStorage.setItem(WEEK_GOAL_KEY, week[0].date);
        } catch {
            return false; // Without storage it would play after every round.
        }
        window.playGoalCelebration?.('本週目標達成', `這週有 ${WEEK_GOAL_DAYS} 天做完必練。`);
        return true;
    }

    function leaveRound() {
        closeSessionLog();
        round = null;
        openTab(tab);
    }

    const clueCard = item => el('section.card', {},
        el('p.soft', {}, kindLabel(item)),
        el('.clue', {}, wordPicture(item),
            el('p.meaning', { lang: 'en' }, item.meaning)),
        listenButtons(item.word));

    // Only the English meaning, as in the Flyers reading paper. Other words can fit
    // the meaning too, so the first letter and the length are given.
    const meaningCard = (item) => {
        const letters = [...item.word];
        const blanks = letters.map((letter, i) => (i > 0 && /[a-z]/i.test(letter) ? '_' : letter));
        return el('section.card', {},
            el('p.soft', {}, `${kindLabel(item)}，看英文解釋拼字`),
            el('p.meaning', { lang: 'en' }, item.meaning),
            el('p.blanks', { role: 'img', 'aria-label': `第一個字母是 ${letters[0]}，共 ${letters.filter(letter => /[a-z]/i.test(letter)).length} 個字母` }, blanks.join(' ')),
            button('想不到，聽發音', () => {
                const typed = root.querySelector('#spell').value;
                round.heard = true;
                render();
                root.querySelector('#spell').value = typed;
                say(item.word);
            }));
    };

    const meaningChoices = (label, choose, note = null) => el('section.card', {},
        el('h2', {}, label), round.options.map(meaning => button(el('span', { lang: 'en' }, meaning), () => choose(meaning), 'left')), note);

    const wordCard = (item, missed, ...extra) => el('section.card', {},
        el('.row', {}, el('p.word', { lang: 'en' }, item.word), wordPicture(item)),
        kkText(item.word), chunkRow(item.word, missed), ...extra, listenButtons(item.word));

    const STEPS = {
        learn: item => [
            el('.grid.cols', {},
                wordCard(item, []),
                el('section.card', {}, el('p.soft', {}, `${kindLabel(item)}，主題是 ${getTopicLabel(item.category)}`), el('p.meaning', { lang: 'en' }, item.meaning),
                    el('p', {}, '聽一次，看每段字母唸什麼音，再蓋起來拼。'),
                    button('蓋起來，我來拼', () => { round.step = 'spell'; render(); }, 'primary')))
        ],
        spell: (item) => {
            const submit = () => { if (input.value.trim()) answer(input.value); else input.focus(); };
            const input = wordInput('spell', submit);
            return [el('.grid.cols', {}, round.heard ? clueCard(item) : meaningCard(item),
                el('section.card', {}, el('label', { for: 'spell' }, round.slipped ? '沒關係，再打一次' : '把這個字拼出來'),
                    el('.answer', {}, input, button('檢查', submit, 'primary')), button('我不會，看答案', () => answer(''))))];
        },
        right: item => [
            el('h1', {}, item.kind === 'mistake' ? '你想起來了' : '答對了'),
            wordCard(item, []),
            button(round.index + 1 < round.words.length ? '下一題' : '看結果', nextQuestion, 'primary')
        ],
        why: (item) => {
            const marks = compareSpelling(round.typed, item.word);
            // A word that was never heard cannot be missed because of its sound.
            const guess = suggestMistakeCause(item.word, round.typed);
            const suggested = round.heard || ['order', 'spelling'].includes(guess) ? guess : 'meaning';
            const isPossible = cause => (cause === 'meaning' ? item.fromMeaning
                : cause === 'sound' ? round.heard
                : cause === 'slip' ? canBeSlip()
                : cause === 'spelling' || round.typed);
            const choose = (cause) => {
                if (cause === 'slip') { retypeAfterSlip(); return; }
                saveMistakeCause(item.word, cause, suggested);
                Object.assign(round, { cause, step: 'tip' });
                render();
            };
            return [el('.grid.cols', {},
                el('section.card', {},
                    round.typed && [el('p.soft', {}, '你寫的'), el('p.typed', { lang: 'en' }, markedLetters(marks.typed))],
                    el('p.soft', {}, '正確拼法'),
                    el('p.word', { lang: 'en' }, round.typed ? markedLetters(marks.word) : item.word)),
                el('section.card', {}, el('h2', {}, '剛才是哪裡卡住？'),
                    Object.entries(MISTAKE_CAUSES).filter(([cause]) => isPossible(cause)).map(([cause, { choice }]) =>
                        button([choice, cause === suggested && el('span.soft', {}, '（可能是這個）')], () => choose(cause), 'left'))))];
        },
        tip: (item) => {
            const byMeaning = round.cause === 'meaning';
            const missed = byMeaning ? [] : getMissedChunks(item.word, round.typed);
            const tip = getMemoryTip(item.word, round.typed, round.cause);
            return [
                el('p', {}, `這次的原因：${MISTAKE_CAUSES[round.cause].choice}`),
                wordCard(item, missed, byMeaning && el('p.meaning', { lang: 'en' }, item.meaning), tip && el('p.tip', {}, tip)),
                button('蓋起來，再拼一次', () => { round.step = 'again'; render(); }, 'primary')
            ];
        },
        again: (item) => {
            const hint = el('p', { role: 'status' });
            const submit = () => {
                if (!input.value.trim()) { input.focus(); return; }
                if (normalizeAnswer(input.value) !== normalizeAnswer(item.word)) {
                    hint.textContent = '還差一點。可以再改，或回去看一次。';
                    input.focus();
                    return;
                }
                logSessionCorrection(item.word);
                round.corrected.push(item.word);
                round.step = 'fixed';
                render();
            };
            const input = wordInput('again', submit);
            return [el('.grid.cols', {}, clueCard(item),
                el('section.card', {}, el('label', { for: 'again' }, '再拼一次'),
                    el('.answer', {}, input, button('完成訂正', submit, 'primary')), hint, button('回去看一次', () => { round.step = 'tip'; render(); })))];
        },
        choose: item => [
            el('.grid.cols', {},
                el('section.card', {}, el('p.soft', {}, kindLabel(item)), el('p.word', { lang: 'en' }, item.word), kkText(item.word), listenButtons(item.word)),
                meaningChoices('這個字是什麼意思？', answerMeaning))
        ],
        meaningTip: item => [
            el('.grid.cols', {},
                el('section.card', {}, el('p.soft', {}, '你選的'), el('p', { lang: 'en' }, round.chosen),
                    el('p.soft', {}, '正確的意思'), el('p.meaning', { lang: 'en' }, item.meaning), el('p.tip', {}, getMemoryTip(item.word, '', 'meaning'))),
                wordCard(item, [])),
            button('蓋起來，再選一次', () => { round.options = pickMeanings(vocab, item); round.step = 'meaningAgain'; render(); }, 'primary')
        ],
        meaningAgain: (item) => {
            const hint = el('p', { role: 'status' });
            return [el('.grid.cols', {},
                el('section.card', {}, el('p.word', { lang: 'en' }, item.word), kkText(item.word), listenButtons(item.word)),
                meaningChoices('再選一次', (meaning) => {
                    if (meaning !== item.meaning) { hint.textContent = '不是這個，再想一想。'; return; }
                    logSessionCorrection(item.word);
                    round.corrected.push(item.word);
                    round.step = 'fixed';
                    render();
                }, hint))];
        },
        fixed: item => [
            el('h1', {}, '訂正好了'),
            el('section.card', {}, el('p.word', { lang: 'en' }, item.word), el('p', {}, '這個字已經排進明天的複習。')),
            button(round.index + 1 < round.words.length ? '下一題' : '看結果', nextQuestion, 'primary')
        ],
        done: () => {
            const { log } = round;
            const firstTry = round.results.filter((correct, i) => correct && !round.retyped[i]).length;
            const retyped = round.retyped.filter(Boolean).length;
            const missed = round.words.filter((item, i) => !round.results[i]).map(item => item.word);
            return [
                el('h1', {}, firstTry === round.words.length ? `全部第一次就${asksMeaning() ? '選' : '拼'}對` : '這一回練完了'),
                kiwiLane(),
                awardsCard(round.awards),
                el('section.card', {},
                    row(asksMeaning() ? '第一次就選對' : '第一次就拼對', `${firstTry} / ${round.words.length}`),
                    retyped > 0 && row('按錯後重打', `${retyped} 個`),
                    round.corrected.length > 0 && row('當場訂正', `${round.corrected.length} 個`),
                    log.fixedWords.length > 0 && row('克服以前的錯誤', `${log.fixedWords.length} 個`),
                    log.repeatedWords.length > 0 && row('以前錯過，這次又錯', `${log.repeatedWords.length} 個`),
                    row('練習時間', `${Math.max(1, Math.round(log.activeMs / 60000))} 分鐘`)),
                round.source === TODAY ? pointsEarnedCard(round.pointsBefore) : el('p.soft', {}, '這一回是多練的，不加點數，但已經記進筆記和紀錄。'),
                missed.length > 0 && el('section.card', {}, el('h2', {}, '明天會再複習'), el('p', { lang: 'en' }, missed.join('、'))),
                button('回到今天', () => { round = null; openTab('today'); }, 'primary'),
                round.source.again && button('再練一回', round.source.again),
                button('看我的筆記', () => { round = null; openTab('notes'); })
            ];
        }
    };

    function roundView() {
        const { index, words, step, results } = round;
        if (step === 'done') return STEPS.done();
        return [
            el('.row', {}, button('離開', leaveRound, 'plain'), el('span', {}, `${round.source === TODAY ? '' : `${round.source.name}，`}第 ${index + 1} 題，共 ${words.length} 題`)),
            el('.bar', { 'aria-hidden': 'true' }, words.map((_, i) => {
                const state = i in results ? (results[i] ? '.good' : '.bad') : (i === index ? '.now' : '');
                return el(`i${state}`);
            })),
            STEPS[step](words[index])
        ];
    }

    /* ---------- 筆記 ---------- */

    const getVocabByWord = () => new Map(listVocabWords(vocab).map(item => [item.word, item]));

    function noteCard(entry, vocabWord) {
        const typed = entry.typedAnswers[0] || '';
        // The saved copy can still hold a picture that the word list no longer has.
        const { meaning } = vocabWord || entry;
        const causeText = MISTAKE_CAUSES[entry.cause]?.label;
        const tip = getMemoryTip(entry.word, typed, entry.cause);
        return el('article.card', {},
            el('.row', {}, el('p.word', { lang: 'en' }, entry.word), wordPicture(vocabWord || entry)),
            kkText(entry.word),
            meaning && el('p', { lang: 'en' }, meaning),
            chunkRow(entry.word, entry.cause === 'meaning' ? [] : getMissedChunks(entry.word, typed)),
            el('p', {}, `錯 ${entry.misses} 次`, entry.typedAnswers.length > 0 && `，寫成 ${entry.typedAnswers.join('、')}`,
                `。${causeText ? `原因：${causeText}。` : '還沒記原因。'}`),
            tip && el('p.tip', {}, tip),
            listenPair(entry.word),
            entry.mastered
                ? el('p.soft', {}, '記牢了，在三個不同的日子都拼對。')
                : el('.row.soft', {}, el('span', {}, `隔天以後拼對 ${entry.recalls} / ${RECALLS_TO_MASTER}`), el('span', {}, `下次複習：${describeDay(entry.due)}`)));
    }

    function notesView() {
        const kinds = verbsViews.notesSwitch(notesKind, (kind) => { notesKind = kind; });
        if (notesKind === 'verb') return [el('h1', {}, '我的學習筆記'), kinds, verbsViews.notes()];
        const entries = getNotebookEntries();
        const byWord = getVocabByWord();
        const count = mastered => entries.filter(entry => entry.mastered === mastered).length;
        const shown = entries.filter(entry => entry.mastered === showMastered && (!filter || entry.cause === filter));
        return [
            el('h1', {}, '我的學習筆記'),
            kinds,
            budsViews.notesCard(),
            entries.length > 0 && choices('.two', '記牢了沒有', [[false, `還沒記牢 ${count(false)}`], [true, `記牢了 ${count(true)}`]], showMastered, (key) => { showMastered = key; }),
            entries.length > 0 && choices('', '依錯誤原因篩選', FILTERS, filter, (key) => { filter = key; }),
            !showMastered && shown.length > 0 && button(shown.length > EXTRA_ROUND_SIZE ? `練其中 ${EXTRA_ROUND_SIZE} 個字` : `練這 ${shown.length} 個字`, () => startWeakRound(shown), 'primary'),
            entries.length === 0 && el('.card', {}, el('p', {}, '還沒有拼錯的字。練習時拼錯的字，會自動記到這裡。'), button('開始今天的練習', () => openTab('today'), 'primary')),
            entries.length > 0 && shown.length === 0 && el('.card', {}, el('p', {}, filter ? '這個原因目前沒有字。' : showMastered ? '還沒有記牢的字。在三個不同的日子都拼對，就會移到這裡。' : '錯過的字都記牢了。')),
            el('p', { 'data-speech': true, role: 'status' }),
            el('.grid.cols', {}, shown.map(entry => noteCard(entry, findRoutineWord(entry.word, byWord.get(entry.word))))),
            entries.length > 0 && el('p.soft', {}, '在三個不同的日子都拼對，才算記牢。綠色格子上面是字母，下面是它在這個字裡的 KK 音標。KK 和 App 預設的錄音都是美式發音。')
        ];
    }

    /* ---------- 紀錄 ---------- */

    const recallText = ({ total, correct }) => (total ? `${Math.round((correct / total) * 100)}%` : '沒有資料');
    const shortDate = dateKey => dateKey.split('-').slice(1).map(Number).join('/');

    function calendarCard() {
        const today = getLocalDateKey();
        const thisMonth = today.slice(0, 7);
        const month = shownMonth || thisMonth;
        const minutes = getPracticeDays();
        const { days, minutes: total, untimedDays } = sumPractice(date => date.startsWith(month));
        const [year, number] = month.split('-').map(Number);
        const blanks = (new Date(year, number - 1, 1).getDay() + 6) % 7;
        const move = (count, label, sign, isDisabled) => el('button', {
            type: 'button', 'aria-label': label, disabled: isDisabled, onclick: () => { shownMonth = addMonths(month, count); render(); }
        }, sign);
        return el('section.card', {},
            el('.row', {}, move(-1, '上個月', '‹', false), el('h2', {}, formatMonth(month)), move(1, '下個月', '›', month >= thisMonth)),
            el('p', {}, `練了 ${days} 天，${total >= 60 ? `${Math.floor(total / 60)} 小時 ` : ''}${total % 60} 分鐘`),
            el('.month', {},
                ['一', '二', '三', '四', '五', '六', '日'].map(name => el('span', { 'aria-hidden': 'true' }, name)),
                Array.from({ length: blanks }, () => el('span')),
                Array.from({ length: new Date(year, number, 0).getDate() }, (_, i) => {
                    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
                    const isDone = date in minutes;
                    return el(`.date${isDone ? '.done' : ''}${date === today ? '.now' : ''}`, { role: 'img', 'aria-label': `${number} 月 ${i + 1} 日，${describePractice(isDone, minutes[date])}` },
                        el('span', {}, String(i + 1)), isDone && el('strong', {}, minutes[date] ? String(minutes[date]) : '✓'));
                })),
            el('p.soft', {}, '深色是有練習的日子，下面的數字是分鐘。', untimedDays > 0 && '✓ 是舊版留下的紀錄，沒有記時間。'));
    }

    function progressView() {
        const thisWeek = getWeekStart(getLocalDateKey());
        const reports = [21, 14, 7, 0].map(days => getWeekReport(addDays(thisWeek, -days)));
        const [previous, current] = reports.slice(-2);
        const rounds = rankRounds(order);
        const compare = (label, pick) => el('tr', {}, el('th', { scope: 'row' }, label), el('td', {}, pick(previous)), el('td', {}, pick(current)));
        return [
            el('h1', {}, '練習紀錄'),
            el('.grid.cols', {}, el('section.card', {}, totalsPanel()), weekCard()),
            el('.grid.cols', {}, budsViews.progressCard(), verbsViews.progressCard()),
            el('.grid.cols', {},
                calendarCard(),
                el('section.card', {}, el('h2', {}, '隔天以後還記得的比例'),
                    reports.some(report => report.recall.total)
                        ? el('.chart', {}, reports.map(report => el('.week', {}, el('strong', {}, report.recall.total ? recallText(report.recall) : '–'),
                            el('span.plot', { 'aria-hidden': 'true' },
                                report.recall.total > 0 && el('i', { style: `height: ${(report.recall.correct / report.recall.total) * 100}%` })),
                            el('span', {}, report === current ? '本週' : `${shortDate(report.weekStart)} 起`),
                            el('span.soft', {}, report.recall.total ? `${report.recall.correct} / ${report.recall.total} 個` : '沒有資料'))))
                        : el('p', {}, '同一個字隔天以後再拼一次，這裡就會有資料。'),
                    el('p.soft', {}, '只算以前練過、不看提示、當天第一次拼的字。字數少的時候，比例會跳動得比較大。')),
                el('section.card', {}, el('h2', {}, '這週和上週'),
                    el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', { scope: 'col' }, '上週'), el('th', { scope: 'col' }, '本週'))),
                        el('tbody', {},
                            compare('練習天數', report => `${report.days} 天`),
                            compare('練習時間', report => `${report.minutes} 分鐘`),
                            compare('克服舊錯誤', report => `${report.fixed} 次`),
                            compare('舊的字又錯', report => `${report.repeated} 次`)))),
                el('section.card', {}, el('h2', {}, '各級別練過的字'),
                    getLevelProgress(vocab).map(({ level, total, practised, mastered }) => row(LEVEL_LABELS[level], `${practised} / ${total}，記牢 ${mastered}`)),
                    el('p.soft', {}, '在三個不同的日子都拼對，才算記牢。「節日」只算不在三個級別裡的字。'))),
            el('section.card', {}, el('h2', {}, '跟自己比的排行'),
                choices('.four', '排行方式', Object.entries(ROUND_ORDERS).map(([key, { label }]) => [key, label]), order, (key) => { order = key; }),
                rounds.length === 0 && el('p', {}, '練完一回，這裡就會出現紀錄。'),
                rounds.length > 0 && el('ol', {}, rounds.slice(0, RANKED_ROUNDS_SHOWN).map((entry, i) => el('li.round-row', {},
                    el('span.rank', {}, String(i + 1)),
                    el('div', {}, el('strong', {}, describePastDay(entry.startedAt)), el('br'),
                        entry.source, el('br'), `${Math.max(1, Math.round(entry.activeMs / 60000))} 分鐘，答對 ${entry.correct} / ${entry.total}`,
                        entry.repeated > 0 && [el('br'), '又錯：', el('span', { lang: 'en' }, entry.repeatedWords.join('、'))]),
                    el('div', {}, `克服 ${entry.fixed} 個`, el('br'), `又錯 ${entry.repeated} 個`)))),
                rounds.length > RANKED_ROUNDS_SHOWN && el('p.soft', {}, `共 ${rounds.length} 回，這裡列出前 ${RANKED_ROUNDS_SHOWN} 回。`))
        ];
    }

    function describePastDay(time) {
        const date = new Date(time);
        const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        return `${shortDate(getLocalDateKey(date))}（${'日一二三四五六'[date.getDay()]}）${clock}`;
    }

    /* ---------- 點數 ---------- */

    function pointsEarnedCard(before, emptyText = '每天前兩回才有完成點數。多練還是會記在紀錄裡。') {
        const after = getPointsSummary().byReason;
        const gained = Object.keys(POINT_LABELS).map(reason => [reason, after[reason] - before[reason]]);
        const total = gained.reduce((sum, [, points]) => sum + points, 0);
        // At the daily limit a new bonus can take the place of another one, so the rows stop at the total.
        let left = total;
        const rows = gained.filter(([, points]) => points > 0).map(([reason, points]) => {
            const shown = Math.min(points, left);
            left -= shown;
            return [reason, shown];
        }).filter(([, points]) => points > 0);
        const bonus = getBonusPoints(getPointsByDay()[getLocalDateKey()]);
        return el('section.card', {}, el('h2', {}, total > 0 ? `這一回得到 ${total} 點` : '這一回沒有新的點數'),
            rows.map(([reason, points]) => row(POINT_LABELS[reason], `+${points}`)),
            total <= 0 && el('p.soft', {}, emptyText),
            bonus >= BONUS_DAILY_MAX && el('p.soft', {}, `今天的加分已經到 ${BONUS_DAILY_MAX} 點上限了。`));
    }

    /* ---------- 家長設定 ---------- */

    // Opened with the PIN of the demo, it stays closed for the real rewards.
    // A sync can bring the PIN of the account, and then the one that was entered no longer counts.
    const getPinKey = () => `${isRewardDemo() ? 'demo' : 'real'}:${getRewardData().settings.pin?.hash || ''}`;
    const openParentPage = () => { parentOpen = getPinKey(); };
    const isParentPageOpen = () => parentOpen === getPinKey();
    const pinInput = (id, onEnter) => el('input', {
        id, type: 'password', inputmode: 'numeric', maxlength: '4', autocomplete: 'off',
        onkeydown: (event) => { if (event.key === 'Enter') onEnter(); }
    });

    const emailInput = (id, value = '') => el('input.field', { id, type: 'email', maxlength: '254', autocomplete: 'off', value });
    const EMAIL_HINT = '忘記密碼時，重設碼會寄到這裡。請選孩子的裝置打不開的信箱。這個 email 只用來寄重設碼。';
    const readEmail = input => input.value.trim().toLowerCase();

    // The new PIN is asked for twice, because a typing mistake would lock the parent out. check()
    // resolves to an error text, and runs once the new PIN is fine.
    function newPinFields(label, done, { fields = [], check = () => '', email } = {}) {
        const message = el('p', { role: 'status' });
        let isSaving = false;
        const save = async () => {
            if (isSaving) return;
            const value = input.value.trim();
            if (!/^\d{4}$/.test(value)) { message.textContent = '請輸入 4 個數字。'; input.focus(); return; }
            if (again.value.trim() !== value) { message.textContent = '兩次輸入的不一樣，請再試一次。'; again.value = ''; again.focus(); return; }
            isSaving = true;
            const error = await check() || (await setParentPin(value, email?.()) ? '' : '這個瀏覽器不能存密碼，可能是無痕模式。');
            isSaving = false;
            if (error) message.textContent = error;
            else done();
        };
        const input = pinInput('new-pin', () => again.focus());
        const again = pinInput('new-pin-again', save);
        return [fields, el('label', { for: 'new-pin' }, '新密碼，4 個數字'), input, el('label', { for: 'new-pin-again' }, '再輸入一次'), again, message, button(label, save, 'primary')];
    }

    const describePause = () => `輸錯太多次，請等 ${Math.ceil(getPinPause() / 60000)} 分鐘再試。`;

    // Resolves to an error text, or '' for the right PIN.
    async function checkPinInput(input) {
        const value = input.value.trim();
        if (!/^\d{4}$/.test(value)) return '請輸入 4 個數字的密碼。';
        if (await checkParentPin(value)) return '';
        input.value = '';
        return getPinPause() ? describePause() : '密碼不對，請再試一次。';
    }

    function changePinFields() {
        const old = pinInput('old-pin', () => root.getElementById('new-pin').focus());
        return newPinFields('換成新密碼', () => { pinNote = '密碼換好了。其他裝置同步以後也用新的。'; openParentPage(); render(); }, {
            fields: [el('label', { for: 'old-pin' }, '舊密碼'), old],
            check: () => checkPinInput(old)
        });
    }

    function parentEmailFields() {
        const message = el('p', { role: 'status' });
        const email = emailInput('parent-email');
        const save = async () => {
            if (!isEmail(readEmail(email))) { message.textContent = '請輸入完整的 email。'; email.focus(); return; }
            const pin = input.value.trim();
            const error = await checkPinInput(input) || (await setParentPin(pin, readEmail(email)) ? '' : '沒有存成功，請再試一次。');
            if (error) { message.textContent = error; return; }
            pinNote = 'email 存好了。';
            openParentPage();
            render();
        };
        const input = pinInput('email-pin', save);
        return [el('label', { for: 'parent-email' }, '家長 email'), email, el('p.soft', {}, EMAIL_HINT),
            el('label', { for: 'email-pin' }, '家長密碼'), input, message, button('存 email', save, 'primary')];
    }

    const maskEmail = email => `${email[0]}***${email.slice(email.indexOf('@'))}`;

    // Until an email is there, it stands open at the top of the page.
    const missingEmailCard = () => !getParentEmail() && el('section.card', {}, el('h2', {}, '請登記家長 email'), parentEmailFields());
    const pinCard = () => el('section.card', {}, el('h2', {}, '家長密碼和 email'),
        el('details.more', {}, el('summary', {}, '換家長密碼'), el('.grid', {}, changePinFields())),
        getParentEmail() && el('details.more', {}, el('summary', {}, '換家長 email'), el('.grid', {}, el('p', {}, `現在是 ${maskEmail(getParentEmail())}`), parentEmailFields())));

    // What 忘記密碼 opens: a code by email, or the wait of a day when no email was saved.
    function forgottenPinFields(enter) {
        if (!getParentEmail()) {
            return [el('p.soft', {}, '這個密碼沒有登記家長 email，所以不能寄重設碼。申請重設後要等 24 小時，才能設新的密碼。這段時間「點數」頁會一直顯示有人申請重設，免得孩子自己重設。想起原本的密碼，輸入後就會取消。'),
                button('申請重設密碼', () => { askPinReset(); render(); })];
        }
        const { signedIn, canSignIn } = getAccountInfo();
        if (!signedIn && !isPinMailDemo()) {
            return [el('p', {}, '請先登入這個帳號的 Gmail，才能寄重設碼。'), canSignIn && button('登入 Gmail', askToSignIn, 'primary')];
        }
        const message = el('p', { role: 'status' });
        if (resetStep !== 'code') {
            const email = emailInput('reset-email');
            const send = button('寄重設碼', async () => {
                send.disabled = true;
                message.textContent = '正在寄信。';
                message.textContent = await mailResetCode(readEmail(email));
                send.disabled = false;
                if (message.textContent) return;
                resetStep = 'code';
                render();
            }, 'primary');
            return [el('label', { for: 'reset-email' }, '登記的家長 email'), email, message, send];
        }
        const code = el('input.field.number', { id: 'reset-code', type: 'text', inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code' });
        return [
            el('p.tip', {}, isPinMailDemo() ? `這是示範，沒有真的寄信。重設碼請填 ${DEMO_RESET_CODE}。`
                : '如果填的 email 和登記的一樣，幾分鐘內會收到重設碼。沒收到時，請看垃圾信件匣，或檢查 email 有沒有打錯。'),
            newPinFields('重設密碼', () => { resetStep = ''; enter(); }, {
                fields: [el('label', { for: 'reset-code' }, '信裡的重設碼，6 個數字'), code],
                check: () => useResetCode(code.value.trim())
            }),
            button('重新寄一次', () => { resetStep = 'email'; render(); }, 'plain')
        ];
    }

    function pinView() {
        const enter = () => { if (tab === 'parent') { openParentPage(); render(); } };
        const head = el('.row', {}, el('h1', {}, '家長設定'), button('離開', () => openTab(parentFrom), 'plain'));
        const demo = isRewardDemo() && pointsViews.demoCard();
        if (!hasParentPin() || isPinResetReady()) {
            const email = emailInput('parent-email');
            return [head, demo, el('section.card', {}, el('h2', {}, hasParentPin() ? '重新設定家長密碼' : '請家長設一組密碼'),
                newPinFields('設定並進入', enter, {
                    fields: [el('label', { for: 'parent-email' }, '家長 email'), email, el('p.soft', {}, EMAIL_HINT)],
                    check: () => (isEmail(readEmail(email)) ? '' : '請輸入完整的 email。'),
                    email: () => readEmail(email)
                }),
                el('p.soft', {}, '請家長自己設，不要讓孩子看到，也不要用您在其他地方的密碼。同意兌換和改獎項都要輸入它，同一個帳號的每台裝置都用這一組。'))];
        }
        const message = el('p', { role: 'status' });
        const submit = async () => {
            message.textContent = await checkPinInput(input);
            if (message.textContent) input.focus();
            else enter();
        };
        const input = pinInput('pin', submit);
        if (getPinPause()) message.textContent = describePause();
        return [head, demo,
            el('section.card', {}, el('label', { for: 'pin' }, '請輸入家長密碼'), input, message, button('進入', submit, 'primary')),
            getPinReset() ? resetNote()
                : el('details.more', { open: !!resetStep }, el('summary', {}, '忘記密碼'), el('.grid', {}, forgottenPinFields(enter)))];
    }

    const resetNote = () => el('p.tip', {}, `有人在 ${describePastDay(getPinReset())} 申請重設家長密碼，${describePastDay(getPinReset() + PIN_RESET_WAIT_MS)} 以後可以設新的。如果不是家長申請的，請家長輸入原本的密碼，就會取消。`);

    function parentView() {
        if (!isParentPageOpen()) return pinView();
        const pending = listRewardRequests().filter(request => request.status === 'pending');
        const today = getLocalDateKey();
        const { byDay } = getPointsSummary();
        const recent = Object.entries(byDay).filter(([date]) => date > addDays(today, -7)).reduce((sum, [, points]) => sum + points, 0);
        const message = el('p', { role: 'status' });
        const title = el('input.field', { id: 'reward-title', type: 'text', maxlength: '40', autocomplete: 'off' });
        const cost = el('input.field.number', { id: 'reward-cost', type: 'text', inputmode: 'numeric', maxlength: '5', autocomplete: 'off' });
        const max = el('input.field.number', { id: 'redeem-max', type: 'text', inputmode: 'numeric', maxlength: '5', autocomplete: 'off', value: String(getRedeemMax()) });
        const maxMessage = el('p', { role: 'status' });
        const prizeMessage = el('p', { role: 'status' });
        const prizeFields = listPrizes().map(prize => ({
            prize,
            title: el('input.field', { id: prize.id, type: 'text', maxlength: '40', autocomplete: 'off', value: prize.title }),
            byHour: DEFAULT_REWARDS[prize.id].maxHours && el('input', { id: `${prize.id}-hour`, type: 'checkbox' })
        }));
        prizeFields.forEach(({ prize, byHour }) => { if (byHour) byHour.checked = prize.maxHours > 1; });
        const savePrizeForm = () => {
            const saved = savePrizes(prizeFields.map(({ prize, title: field, byHour }) => ({ id: prize.id, title: field.value.trim(), byHour: !!byHour?.checked })));
            if (!saved) { prizeMessage.textContent = '沒有存成功，請再試一次。'; return; }
            prizesSaved = true;
            render();
        };
        if (prizesSaved) prizeMessage.textContent = '存好了。孩子在「申請兌換」會看到新的內容。';
        prizesSaved = false;
        const savedNote = pinNote && el('p.tip', { role: 'status' }, pinNote);
        pinNote = '';
        const heading = el('h3', {}, '加一個獎項');
        const isPoints = points => Number.isInteger(points) && points >= 1;
        let editedId; // the reward in the form, none for a new one
        const edit = (reward) => {
            editedId = reward.id;
            heading.textContent = `修改「${reward.title}」`;
            title.value = reward.title;
            cost.value = reward.cost;
            title.focus();
        };
        const save = () => {
            const points = Number(cost.value.trim());
            if (!title.value.trim() || !isPoints(points)) { message.textContent = '請填獎項名稱，點數要是 1 以上的整數。'; return; }
            if (points > getRedeemMax()) { message.textContent = `點數不能超過每週上限 ${getRedeemMax()} 點，不然孩子換不到。`; return; }
            if (!saveReward(title.value.trim(), points, editedId)) { message.textContent = '沒有存成功，請再試一次。'; return; }
            render();
        };
        const saveMax = () => {
            const points = Number(max.value.trim());
            const highest = Math.max(0, ...listRewards().map(reward => reward.cost));
            if (!isPoints(points)) maxMessage.textContent = '上限要是 1 以上的整數。';
            else if (points < highest) maxMessage.textContent = `最高的獎項要 ${highest} 點，上限不能比它少。`;
            else maxMessage.textContent = setRedeemMax(points) ? '存好了。' : '沒有存成功，請再試一次。';
        };
        return [
            el('.row', {}, el('h1', {}, '家長設定'), button('離開', () => openTab(parentFrom), 'plain')),
            isRewardDemo() && pointsViews.demoCard(),
            savedNote,
            missingEmailCard(),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '等您確認的兌換'),
                    pending.length === 0 && el('p', {}, '目前沒有。'),
                    pending.map(request => el('.grid.reward', {}, row(request.title, `${request.cost} 點`),
                        el('span.soft', {}, `${describePastDay(request.askedAt)} 申請`), el('.pair', {},
                        getApprovalBlock(request)
                            ? el('span.soft', {}, getApprovalBlock(request))
                            : button('同意', () => { decideRewardRequest(request.id, true); render(); }),
                        button('不同意，退回點數', () => { decideRewardRequest(request.id, false); render(); }))))),
                pointsViews.parentCards(),
                el('section.card', {}, el('h2', {}, '一到四獎的內容'),
                    el('p.soft', {}, '填上您家要給的獎勵。這裡只改這個帳號，留空就是不提供這一獎。'),
                    prizeFields.map(({ prize, title: field, byHour }) => el('.grid', {},
                        el('label', { for: prize.id }, `${prize.rank}（${prize.cost} 點）`), field,
                        byHour && el('label.check', { for: byHour.id }, byHour, `按小時算：一次 1 小時，再加 1 小時要再 ${prize.cost} 點，最多 ${PRIZE_HOURS} 小時`))),
                    prizeMessage,
                    button('存獎項內容', savePrizeForm, 'primary')),
                el('section.card', {}, el('h2', {}, '調整點數或加獎項'),
                    listRewards().map(reward => el('.grid.reward', {}, row(nameReward(reward), `${reward.cost} 點`), el('.pair', {},
                        button('修改', () => edit(reward)), button('刪除', () => { removeReward(reward.id); render(); })))),
                    heading,
                    el('label', { for: 'reward-title' }, '獎項名稱'), title,
                    el('label', { for: 'reward-cost' }, '需要幾點'), cost, message,
                    button('存起來', save, 'primary'),
                    el('p.soft', {}, `訂點數時可以參考：最近 7 天一共得到 ${recent} 點。`)),
                el('section.card', {}, el('h2', {}, '每週兌換上限'),
                    el('label', { for: 'redeem-max' }, '每週最多換幾點'), max, maxMessage,
                    button('存上限', saveMax, 'primary'),
                    el('p.soft', {}, `孩子從週五晚上 ${REDEEM_FROM_HOUR - 12} 點到週日可以換，同一個獎項每週一次。${describeExtraHour()}沒用完的點數留到下週。`))),
            pinCard()
        ];
    }

    /* ---------- 帳號 ---------- */

    function signInCard({ message, trial, optional }) {
        return el('section.card', {},
            el('h2', {}, '登入後才看得到原本的點數和紀錄'),
            el('p', {}, '請用平常練習的那個 Gmail。每個帳號只有一份進度，換 iPhone 或 iPad 都會接著練。'),
            message && el('p.tip', { role: 'alert' }, message),
            !trial && el('.google', {}, el('slot', { name: 'google' })),
            !trial && el('p.soft', {}, '在同一台裝置登入一次就好，之後打開會直接進到「今天」。看不到登入按鈕時，請檢查網路，再重新整理。'),
            optional && button('先不登入，直接練習', () => setAccountScreen(null)),
            trial && el('p.tip', {}, '這是預覽網址，不能用 Google 登入。試用的紀錄只留在這個瀏覽器，不會帶到正式網站。'),
            trial && button('不登入，試用看看', startTrial, 'primary'),
            trial && button('看登入後的示範', startDemo));
    }

    function signOutCard() {
        const { nickname, email } = getAccountInfo();
        return el('section.card', {},
            el('p', {}, el('strong', {}, nickname), el('br'), email),
            el('p', {}, '會先把紀錄上傳到帳號，再清掉這台裝置上的紀錄。用同一個 Gmail 登入，點數和紀錄就會回來。'),
            el('p.soft', {}, '如果沒有上傳成功，就不會登出，紀錄也不會清掉。'),
            button('不要登出', () => setAccountScreen(null), 'primary'),
            button('登出', signOutAccount));
    }

    function firstSignInCards({ profile, records }) {
        const message = el('p', { role: 'alert' });
        const nickname = !profile && el('input.field', { id: 'nickname', type: 'text', maxlength: '20', autocomplete: 'off' });
        const submit = async (addRecords) => {
            if (nickname && !nickname.value.trim()) { message.textContent = '請先輸入暱稱。'; nickname.focus(); return; }
            const buttons = [...root.querySelectorAll('button')];
            buttons.forEach((item) => { item.disabled = true; });
            const { error } = await submitFirstSignIn({ nickname: nickname && nickname.value.trim(), addRecords }) || {};
            message.textContent = error || '';
            buttons.forEach((item) => { item.disabled = false; });
        };
        return [
            nickname && el('section.card', {}, el('label', { for: 'nickname' }, '孩子的暱稱'), nickname,
                el('p.soft', {}, '請不要用真實全名。每個 Gmail 只能設定一次。')),
            records && el('section.card', {}, el('h2', {}, '這台裝置有登入前的練習'),
                row('練習', `${records.days} 天，${records.minutes} 分鐘`),
                row('還沒記牢的字', `${records.waiting} 個`),
                row('點數', `${records.points} 點`),
                el('p', {}, '要加進這個帳號嗎？如果是別人練的，請選「不要加入」。')),
            message,
            records
                ? [button('加進這個帳號', () => submit(true), 'primary'), button('不要加入', () => submit(false))]
                : button('開始使用', () => submit(true), 'primary'),
            button('換一個 Gmail', signOutAccount, 'plain')
        ];
    }

    function accountView() {
        const screen = getAccountScreen();
        return [
            kiwiLane(),
            el('h1', {}, { first: '第一次登入', 'sign-out': '要登出嗎？' }[screen.kind] || 'Kiwi 英文練習'),
            screen.kind === 'sign-in' && signInCard(screen),
            screen.kind === 'first' && firstSignInCards(screen),
            screen.kind === 'sign-out' && signOutCard(),
            screen.kind === 'loading' && el('.card', {}, el('p', { role: 'status' }, screen.message))
        ];
    }

    /* ---------- Shell ---------- */

    function openTab(next) {
        verbsViews.tabOpened(next, tab);
        tab = next;
        window.stopConfetti?.();
        if (next !== 'parent') parentOpen = '';
        if (!['points', 'parent'].includes(next)) {
            stopRewardDemo();
            pointsViews.closed();
        }
        if (next !== 'cards') budsViews.closeCards();
        if (next !== 'routines') routineViews.closeStory();
        render();
        window.scrollTo(0, 0);
    }

    const budsViews = createBudsViews({
        el, button, menuButton, row, say, openTab, render, wordPicture, listenPair, kkText, chunkRow, shortDate, kiwiLane, pointsEarnedCard, celebrateWeekGoal
    });
    const routineViews = createRoutineViews({
        el, button, row, say, openTab, render, wordPicture, wordInput, normalizeAnswer, markedLetters, kkText, chunkRow, shortDate, kiwiLane, pointsEarnedCard, getVocabByWord
    });
    const verbsViews = createVerbsViews({
        el, button, menuButton, row, say, openTab, render, wordInput, markedLetters, choices, shortDate, kiwiLane, pointsEarnedCard, celebrateWeekGoal
    });
    // Practices that take the whole screen, without the menu.
    const isPlaying = () => budsViews.isPlaying() || verbsViews.isPlaying() || routineViews.isPlaying();
    // Starts a part of the day from 今天, the drawer or 點數. 日常生活 opens on the cards of all stories.
    const startPart = {
        today: () => {
            const { words } = planTodayRound(vocab);
            if (words.length) startRound(words, TODAY);
        },
        buds: () => budsViews.startToday(), verbs: () => verbsViews.startToday(), routine: () => routineViews.startToday()
    };
    const pointsViews = createPointsViews({
        el, button, row, render, choices, shortDate, find: selector => root.querySelector(selector),
        startPart: (id) => { openTab('today'); startPart[id](); },
        openPoints: () => openTab('points'),
        resetNote: () => getPinReset() > 0 && resetNote(),
        openParent: () => { parentFrom = 'points'; openTab('parent'); }
    });
    const drawer = createDrawer({
        el, button, row, render, shortDate, accountLine, find: selector => root.querySelector(selector),
        startPart: (id) => { openTab('today'); startPart[id](); }
    });
    const settingsViews = createSettingsViews({
        el, button, menuButton, row, say, openTab, render, refresh, budsCard: budsViews.analysisCard,
        openRewards: () => { parentFrom = 'settings'; openTab('parent'); }
    });
    const VIEWS = {
        round: roundView, account: accountView, today: todayView, topics: topicsView, more: moreView, holiday: holidayView, badges: badgesView, notes: notesView,
        progress: progressView, points: pointsViews.view, parent: parentView, ...budsViews.views, ...verbsViews.views, ...routineViews.views, ...settingsViews
    };

    function render() {
        const typing = (round && ['spell', 'again'].includes(round.step)) || verbsViews.isTyping() || routineViews.isTyping() ? '.typing' : '';
        // Until the child says why, the answer can still be taken back.
        holdSyncForAnswer((!!round && round.step === 'why' && canBeSlip()) || verbsViews.canBeSlip());
        const view = round ? 'round' : budsViews.isPlaying() ? 'buds' : verbsViews.isPlaying() ? 'verbs' : routineViews.isPlaying() ? 'routine' : getAccountScreen() ? 'account' : tab;
        const markedTab = tab === 'parent' ? parentFrom : SUB_PAGES[tab] || tab;
        const solemn = view === 'holiday' && EVENTS[shownHoliday].solemn ? '.solemn' : '';
        const hasMenu = !['round', 'buds', 'verbs', 'routine', 'account'].includes(view);
        const side = hasMenu && view !== 'parent' && Object.keys(vocab).length > 0 && drawer.view();
        const app = el(`.app.${view}${typing}${solemn}`, { lang: 'zh-Hant' },
            el('main', { inert: drawer.isOpen() && !!side }, VIEWS[view]()),
            hasMenu && el('nav', { 'aria-label': '主選單', inert: drawer.isOpen() }, TABS.map(([key, label]) =>
                el('button', { type: 'button', 'aria-current': markedTab === key ? 'page' : null, onclick: () => openTab(key) }, label))),
            side);
        const focused = view === 'buds' && root.activeElement;
        root.replaceChildren(el('style', {}, CSS), app);
        // For a keyboard: stay at the letters, or go to the button for the next word.
        if (focused) {
            const target = root.querySelector(`[data-letter="${focused.dataset.letter}"]:enabled`) || root.querySelector('[data-letter]:enabled, .primary');
            target?.focus({ preventScroll: true });
        }
        if (side) drawer.drawn();
        placeKiwis();
        if (typing && !round) root.querySelector('input').focus({ preventScroll: true });
        if (round) window.scrollTo(0, 0);
        if (round || view === 'verbs') {
            const target = root.querySelector('input') || root.querySelector('.primary');
            target?.focus({ preventScroll: true });
        }
    }

    // Safari lays its keyboard over the page without making the page smaller. When the
    // button under the answer box is hidden, scroll just far enough to show it.
    window.visualViewport?.addEventListener('resize', () => {
        const app = root.querySelector('.typing');
        if (!app) return;
        const { height, offsetTop } = window.visualViewport;
        app.style.paddingBottom = `${Math.max(24, window.innerHeight - height + 24)}px`;
        const hidden = app.querySelector('.primary').getBoundingClientRect().bottom + 8 - (offsetTop + height);
        if (hidden > 0) window.scrollBy(0, hidden);
    });

    // Draws the page again when its data changed. Not during a round, and not while
    // something is being typed or chosen: that would be lost.
    function refresh(...tabs) {
        if (round || isPlaying() || getAccountScreen() || root.activeElement?.matches('input, select')) return;
        if (!tabs.length || tabs.includes(tab)) render();
    }

    function placeKiwis() {
        const lane = root.querySelector('.lane');
        document.body.classList.toggle('kiwi-lane', !!lane);
        if (!lane) return;
        const { top, left, width } = lane.getBoundingClientRect();
        document.body.style.setProperty('--kiwi-lane-top', `${top + window.scrollY}px`);
        document.body.style.setProperty('--kiwi-lane-left', `${left}px`);
        document.body.style.setProperty('--kiwi-lane-width', `${width}px`);
    }

    // The kiwis are made on DOMContentLoaded, after the first render.
    window.addEventListener('load', () => refresh('today'));
    window.addEventListener('resize', placeKiwis);
    root.host.addEventListener('click', touchSessionLog);
    root.host.addEventListener('input', touchSessionLog);
    window.addEventListener('vocab:loaded', () => refresh());
    window.addEventListener('account:changed', () => {
        parentOpen = ''; // it may have been opened with the PIN of another account
        if (!round && !isPlaying()) { render(); window.scrollTo(0, 0); }
    });
    window.addEventListener('account:status', () => {
        root.querySelectorAll('[data-account]').forEach(line => line.replaceWith(accountLine()));
        refresh('settings');
    });
    window.addEventListener('cloud:applied', () => {
        // Also while something is being typed there, when refresh() would wait.
        if (parentOpen && !isParentPageOpen()) { parentOpen = ''; render(); } else refresh();
    });
    // A tab left open overnight must not show yesterday's round.
    let parentHiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') parentHiddenAt = Date.now();
        else if (tab !== 'parent') refresh();
        // A parent who left the page open does not leave it open for the child.
        else if (parentOpen && Date.now() - parentHiddenAt > PARENT_AWAY_MS) { parentOpen = ''; render(); }
    });
    render();
})();
