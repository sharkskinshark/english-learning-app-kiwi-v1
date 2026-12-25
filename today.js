// The learner's screens: 今天 (one daily round), 筆記 (mistake notebook),
// 紀錄 (own progress) and 點數 (points and rewards).
// They live in a shadow root, because styles.css forces its own look on every
// button and input of the page with !important rules.
(function () {
    'use strict';

    const WEEK_GOAL_DAYS = POINT_RULES.week.days;
    const RANKED_ROUNDS_SHOWN = 10;
    const WEEK_GOAL_KEY = 'englishAppWeekGoalCelebrated';
    const SLOW_SPEECH = 0.6;
    const KIND_LABELS = { mistake: '以前錯過的字', learned: '複習學過的 Flyers 字', warmup: 'Movers 保溫', new: 'Flyers 新字' };
    const TABS = [['today', '今天'], ['notes', '筆記'], ['progress', '紀錄'], ['points', '點數'], ['more', '更多']];
    const FILTERS = [['', '全部'], ['sound', '發音'], ['spelling', '拼法'], ['order', '順序'], ['meaning', '意思']];

    const CSS = `
      :host { all: initial; display: block; }
      * { box-sizing: border-box; }
      .app { --ink: #1f2d12; --soft: #55644a; --green: #3f6b14; --line: #b9cf9c;
        min-height: 100vh; min-height: 100dvh; background: #e9f2dc; color: var(--ink);
        font: 400 16px/1.5 'Andika', 'Noto Sans TC', sans-serif; -webkit-text-size-adjust: 100%;
        padding: calc(20px + env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) calc(96px + env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left)); }
      .app.more { min-height: 0; padding: 0; background: none; }
      .app.round { padding-bottom: calc(24px + env(safe-area-inset-bottom)); }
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
      .soft { font-size: 14px; color: var(--soft); }
      button { font: 600 16px/1.4 'Andika', 'Noto Sans TC', sans-serif; color: var(--ink); background: #fff; border: 2px solid var(--line);
        border-radius: 14px; min-height: 48px; padding: 8px 14px; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
      button:focus-visible, input:focus-visible { outline: 3px solid #1f2d12; outline-offset: 2px; }
      button:active { background: #eef5e2; }
      button:disabled { opacity: .55; cursor: default; }
      .primary { background: var(--green); border-color: var(--green); color: #fff; font-size: 18px; font-weight: 700; min-height: 52px; border-radius: 16px; }
      .primary:active { background: #335710; }
      .left { text-align: left; }
      .plain { border: 0; background: none; padding: 0 4px; min-height: 44px; }
      .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      input { width: 100%; height: 60px; border: 2px solid #6f9a35; border-radius: 14px; padding: 0 14px; color: var(--ink); background: #fbfdf6;
        font: 400 28px 'Andika', sans-serif; letter-spacing: 2px; -webkit-appearance: none; appearance: none; }
      label { font-weight: 700; }
      .emoji { font-size: 56px; line-height: 1.15; }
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
      .filters.four { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      .pill { background: #ffd84d; border: 0; border-radius: 999px; padding: 4px 16px; min-height: 44px; font-weight: 700; }
      .balance { background: #ffd84d; gap: 4px; }
      .balance strong { font-size: 48px; line-height: 1.1; }
      .number { width: 120px; }
      .field { height: 52px; font-size: 18px; letter-spacing: 0; font-family: 'Andika', 'Noto Sans TC', sans-serif; }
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
      .lane { height: 104px; }
      @media (max-height: 500px) { .lane { display: none; } }
      .bar { display: grid; grid-template-columns: repeat(9, 1fr); gap: 4px; }
      .bar i { height: 8px; border-radius: 4px; background: #cfdfb8; }
      .bar i.good { background: var(--green); } .bar i.bad { background: #d9a400; } .bar i.now { background: #1f2d12; }
      nav { position: fixed; z-index: 10001; left: 0; right: 0; bottom: 0; background: #fff; border-top: 1px solid #dbe8c8;
        display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px;
        padding: 6px max(8px, calc(50vw - 300px)) calc(8px + env(safe-area-inset-bottom)); }
      nav button { padding: 0; border: 0; min-height: 52px; font-weight: 700; }
      nav [aria-current] { background: #d4e6b8; }
      .totals { display: grid; gap: 2px; padding-bottom: 12px; border-bottom: 1px solid #dbe8c8; }
      .figures { display: flex; flex-wrap: wrap; gap: 0 24px; font-size: 18px; }
      .figures b { font-size: 40px; line-height: 1.2; font-variant-numeric: tabular-nums; }
      /* On a phone the keyboard takes about half the screen: keep the question, the
         box and the main button together above it. */
      @media (max-width: 699px) {
        .app.typing { padding-top: calc(8px + env(safe-area-inset-top)); }
        .typing main, .typing .grid { gap: 6px; }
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
      @media (min-width: 700px) {
        .cols { grid-template-columns: 1fr 1fr; align-items: start; }
        .word { font-size: 38px; }
      }`;

    const root = document.getElementById('kiwiApp').attachShadow({ mode: 'open' });
    let tab = 'today';
    let filter = '';
    let order = 'recent';
    let parentOpen = false;
    let notice = '';
    let round = null;
    let speechNoteTimer = 0;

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
    const row = (label, value) => el('.row', {}, el('span', {}, label), el('strong', {}, value));

    function say(word, slow = false) {
        const note = root.querySelector('[data-speech]');
        if (note) note.textContent = '';
        speakWord(word, slow ? { rateScale: SLOW_SPEECH } : {});
    }

    window.addEventListener('speech:feedback', (event) => {
        const note = root.querySelector('[data-speech]');
        if (!note) return;
        note.textContent = event.detail.isError ? '聲音沒有播出來，請再按一次，或到「更多」換一個英文聲音。' : '';
        clearTimeout(speechNoteTimer);
        speechNoteTimer = setTimeout(() => { note.textContent = ''; }, 5000);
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
        const { days, minutes, since } = getPracticeTotals();
        const hours = Math.floor(minutes / 60);
        const figure = (value, unit) => [el('b', {}, String(value)), ` ${unit} `];
        return el('.totals', {},
            el('h2', {}, '累積練習'),
            el('.figures', {},
                el('span', {}, figure(days, '天')),
                el('span', {}, hours > 0 && figure(hours, '小時'), figure(minutes % 60, hours > 0 ? '分' : '分鐘'))),
            el('p.soft', {}, since ? `從 ${since.replaceAll('-', '/')} 開始記錄` : '練完第一題就開始累積'));
    }

    // An empty strip: environment.js animates the kiwis outside this shadow root,
    // and render() moves them over the strip.
    const kiwiLane = () => {
        const kiwis = document.getElementById('kiwi-container');
        return kiwis && kiwis.style.display !== 'none' && el('.lane', { 'aria-hidden': 'true' });
    };

    function getWeek() {
        const now = new Date();
        const today = getLocalDateKey(now);
        const monday = addDays(today, -((now.getDay() + 6) % 7));
        const sessions = getPracticeSessions();
        const finished = new Set(Object.values(getPointsEntries()).filter(entry => entry.done).map(entry => entry.date));
        return ['一', '二', '三', '四', '五', '六', '日'].map((name, i) => {
            const date = addDays(monday, i);
            const ms = sessions.filter(entry => entry.date === date && entry.seen > 0).map(entry => Number(entry.activeMs) || 0);
            return { name, date, isToday: date === today, reachedGoal: finished.has(date), minutes: ms.length ? Math.max(1, Math.round(ms.reduce((a, b) => a + b, 0) / 60000)) : 0 };
        });
    }

    function weekCard() {
        const week = getWeek();
        const practised = week.filter(day => day.minutes).length;
        const missing = WEEK_GOAL_DAYS - week.filter(day => day.reachedGoal).length;
        return el('section.card', {},
            el('h2', {}, `這週練了 ${practised} 天`),
            el('.days', {}, week.map(day => el(`.day${day.minutes ? '.done' : ''}${day.isToday ? '.now' : ''}`,
                { role: 'img', 'aria-label': `星期${day.name}，${day.minutes ? `練了 ${day.minutes} 分鐘` : '沒有練習'}` },
                el('span', {}, day.name), el('i', {}, day.minutes || '')))),
            el('p.soft', {}, '圈裡的數字是練習分鐘數。', missing > 0 ? `再有 ${missing} 天練完一回，就達到本週目標。` : '本週目標達成了。'));
    }

    function todayView() {
        if (!Object.keys(vocab).length) return [el('h1', {}, '今天的練習'), el('.card', {}, el('p', {}, '單字正在載入。如果等很久，請重新整理。'))];
        const plan = planTodayRound(vocab);
        const count = kind => plan.words.filter(item => item.kind === kind).length;
        const waiting = getNotebookEntries().filter(entry => !entry.mastered);
        return [
            el('.row', {}, el('h1', {}, '今天的練習'), button(`${getPointsBalance().available} 點`, () => openTab('points'), 'pill')),
            kiwiLane(),
            el('.grid.cols', {},
                el('section.card', {},
                    totalsPanel(),
                    ['mistake', 'learned', 'warmup', 'new'].filter(count).map(kind => row(KIND_LABELS[kind], `${count(kind)} 個`)),
                    plan.words.length > 0
                        ? button('開始練習', () => startRound(plan.words), 'primary')
                        : el('p', {}, '今天沒有要練的字，明天再來。想多練可以到「更多」。'),
                    plan.waiting > 0 && el('p.soft', {}, `還有 ${plan.waiting} 個錯過的字也該複習了，會排在下一回。`)),
                el('.grid', {}, weekCard(),
                    // No spellings here: these words may come up as soon as the round starts.
                    waiting.length > 0 && button(`還有 ${waiting.length} 個字沒記牢，看筆記`, () => openTab('notes'), 'left')))
        ];
    }

    /* ---------- One round ---------- */

    function startRound(words) {
        const now = Date.now();
        endPracticeSession();
        round = { id: now, words, pointsBefore: getPointsSummary().byReason, index: 0, step: '', results: [], retyped: [], corrected: [], typed: '', cause: '', heard: false };
        startSessionLog({ mode: 'spelling', isReview: false, level: 'mixed', category: 'today', total: words.length });
        openQuestion();
    }

    function openQuestion() {
        const item = round.words[round.index];
        Object.assign(round, { step: item.kind === 'new' ? 'learn' : 'spell', typed: '', cause: '', slipped: false, heard: !item.fromMeaning });
        render();
        if (round.heard) say(item.word);
    }

    const isWordMastered = word => getWordSchedule(getReviewWords()[word]?.history).mastered;

    function answer(typed) {
        const item = round.words[round.index];
        const correct = normalizeAnswer(typed) === normalizeAnswer(item.word);
        // A new word was on screen a moment ago, so it does not count as recalled yet.
        // After a slip the right spelling has been on screen too.
        const hinted = item.kind === 'new' || round.slipped;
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
        if (correct) {
            updateChallengesForAction('word_complete');
            updateChallengesForAction(phase === 'review' ? 'review_complete' : 'perfect_spell');
        }
        if (correct && round.slipped) logSessionRetyped();
        round.results[round.index] = correct;
        round.retyped[round.index] = correct && round.slipped;
        Object.assign(round, { typed: typed.trim(), step: correct ? 'right' : 'why' });
        render();
        say(item.word);
    }

    // A slip of the finger is not a mistake: the answer is taken back and typed again, once per question.
    function retypeAfterSlip() {
        const { word } = round.words[round.index];
        undoSessionAnswer();
        restoreReviewEntry(word, round.entryBefore);
        delete round.results[round.index];
        Object.assign(round, { step: 'spell', typed: '', slipped: true });
        render();
    }

    function nextQuestion() {
        round.index++;
        if (round.index < round.words.length) openQuestion();
        else finishRound();
    }

    function finishRound() {
        round.log = finishSessionLog();
        recordCompletedRound(round.words.map((item, i) => ({ ...item, correct: !!round.results[i] })));
        round.step = 'done';
        render();
        if (!celebrateWeekGoal()) window.playConfetti?.();
    }

    function celebrateWeekGoal() {
        const week = getWeek();
        if (week.filter(day => day.reachedGoal).length < WEEK_GOAL_DAYS) return false;
        try {
            if (localStorage.getItem(WEEK_GOAL_KEY) === week[0].date) return false;
            localStorage.setItem(WEEK_GOAL_KEY, week[0].date);
        } catch {
            return false; // Without storage it would play after every round.
        }
        window.playGoalCelebration?.('本週目標達成', `這週有 ${WEEK_GOAL_DAYS} 天練完一回。`);
        return true;
    }

    function leaveRound() {
        closeSessionLog();
        round = null;
        openTab('today');
    }

    const clueCard = item => el('section.card', {},
        el('p.soft', {}, KIND_LABELS[item.kind]),
        el('.clue', {}, item.emoji && el('.emoji', { 'aria-hidden': 'true' }, item.emoji),
            el('p.meaning', { lang: 'en' }, item.meaning)),
        listenButtons(item.word));

    // Only the English meaning, as in the Flyers reading paper. Other words can fit
    // the meaning too, so the first letter and the length are given.
    const meaningCard = (item) => {
        const letters = [...item.word];
        const blanks = letters.map((letter, i) => (i > 0 && /[a-z]/i.test(letter) ? '_' : letter));
        return el('section.card', {},
            el('p.soft', {}, `${KIND_LABELS[item.kind]}，看英文解釋拼字`),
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

    const wordCard = (item, missed, ...extra) => el('section.card', {},
        el('.row', {}, el('p.word', { lang: 'en' }, item.word), item.emoji && el('span.emoji', { 'aria-hidden': 'true' }, item.emoji)),
        kkText(item.word), chunkRow(item.word, missed), ...extra, listenButtons(item.word));

    const STEPS = {
        learn: item => [
            el('.grid.cols', {},
                wordCard(item, []),
                el('section.card', {}, el('p.soft', {}, `Flyers 新字，主題是 ${prettyCategoryLabel(item.category)}`), el('p.meaning', { lang: 'en' }, item.meaning),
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
                : cause === 'slip' ? round.typed && !round.slipped // once per question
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
                el('h1', {}, firstTry === round.words.length ? '全部第一次就拼對' : '這一回練完了'),
                kiwiLane(),
                el('section.card', {},
                    row('第一次就拼對', `${firstTry} / ${round.words.length}`),
                    retyped > 0 && row('按錯後重打', `${retyped} 個`),
                    round.corrected.length > 0 && row('當場訂正', `${round.corrected.length} 個`),
                    log.fixedWords.length > 0 && row('克服以前的錯誤', `${log.fixedWords.length} 個`),
                    log.repeatedWords.length > 0 && row('以前錯過，這次又錯', `${log.repeatedWords.length} 個`),
                    row('練習時間', `${Math.max(1, Math.round(log.activeMs / 60000))} 分鐘`)),
                pointsEarnedCard(round.pointsBefore),
                missed.length > 0 && el('section.card', {}, el('h2', {}, '明天會再複習'), el('p', { lang: 'en' }, missed.join('、'))),
                button('回到今天', () => { round = null; openTab('today'); }, 'primary'),
                button('看我的筆記', () => { round = null; openTab('notes'); })
            ];
        }
    };

    function roundView() {
        const { index, words, step, results } = round;
        if (step === 'done') return STEPS.done();
        return [
            el('.row', {}, button('離開', leaveRound, 'plain'), el('span', {}, `第 ${index + 1} 題，共 ${words.length} 題`)),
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
        const { emoji, meaning } = vocabWord || entry;
        const causeText = MISTAKE_CAUSES[entry.cause]?.label;
        const tip = getMemoryTip(entry.word, typed, entry.cause);
        return el('article.card', {},
            el('.row', {}, el('p.word', { lang: 'en' }, entry.word), emoji && el('span.emoji', { 'aria-hidden': 'true' }, emoji)),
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
        const entries = getNotebookEntries();
        const byWord = getVocabByWord();
        const shown = entries.filter(entry => !filter || entry.cause === filter);
        return [
            el('h1', {}, '我的學習筆記'),
            entries.length > 0 && el('.filters', { role: 'group', 'aria-label': '依錯誤原因篩選' }, FILTERS.map(([key, label]) =>
                el('button', { type: 'button', 'aria-pressed': String(filter === key), onclick: () => { filter = key; render(); } }, label))),
            entries.length === 0 && el('.card', {}, el('p', {}, '還沒有拼錯的字。練習時拼錯的字，會自動記到這裡。'), button('開始今天的練習', () => openTab('today'), 'primary')),
            entries.length > 0 && shown.length === 0 && el('.card', {}, el('p', {}, '這個原因目前沒有字。')),
            el('p', { 'data-speech': true, role: 'status' }),
            el('.grid.cols', {}, shown.map(entry => noteCard(entry, byWord.get(entry.word)))),
            entries.length > 0 && el('p.soft', {}, '上面是字母，下面是它在這個字裡的 KK 音標。KK 和 App 預設的錄音都是美式發音。')
        ];
    }

    /* ---------- 紀錄 ---------- */

    const recallText = ({ total, correct }) => (total ? `${Math.round((correct / total) * 100)}%` : '沒有資料');
    const shortDate = dateKey => dateKey.split('-').slice(1).map(Number).join('/');

    function progressView() {
        const thisWeek = getWeekStart(getLocalDateKey());
        const reports = [21, 14, 7, 0].map(days => getWeekReport(addDays(thisWeek, -days)));
        const [previous, current] = reports.slice(-2);
        const rounds = rankRounds(order);
        const compare = (label, pick) => el('tr', {}, el('th', { scope: 'row' }, label), el('td', {}, pick(previous)), el('td', {}, pick(current)));
        return [
            el('h1', {}, '練習紀錄'),
            el('.grid.cols', {},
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
                            compare('舊的字又錯', report => `${report.repeated} 次`))))),
            el('section.card', {}, el('h2', {}, '跟自己比的排行'),
                el('.filters.four', { role: 'group', 'aria-label': '排行方式' }, Object.entries(ROUND_ORDERS).map(([key, { label }]) =>
                    el('button', { type: 'button', 'aria-pressed': String(order === key), onclick: () => { order = key; render(); } }, label))),
                rounds.length === 0 && el('p', {}, '練完一回，這裡就會出現紀錄。'),
                rounds.length > 0 && el('ol', {}, rounds.slice(0, RANKED_ROUNDS_SHOWN).map((entry, i) => el('li.round-row', {},
                    el('span.rank', {}, String(i + 1)),
                    el('div', {}, el('strong', {}, describePastDay(entry.startedAt)), el('br'),
                        `${Math.max(1, Math.round(entry.activeMs / 60000))} 分鐘，答對 ${entry.correct} / ${entry.total}${entry.isToday ? '' : '（更多）'}`,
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

    const REASON_LABELS = { rounds: '完成一回練習', first: '第一次就拼對', corrected: '當場訂正', fixed: '克服以前的錯誤', mastered: '把字記牢', week: `一週有 ${WEEK_GOAL_DAYS} 天練完一回` };
    const REQUEST_LABELS = { pending: '等家長確認', approved: '已兌換', declined: '沒有兌換，點數已退回' };

    function pointsEarnedCard(before) {
        const after = getPointsSummary().byReason;
        const gained = Object.keys(REASON_LABELS).map(reason => [reason, after[reason] - before[reason]]).filter(([, points]) => points > 0);
        const total = gained.reduce((sum, [, points]) => sum + points, 0);
        return el('section.card', {}, el('h2', {}, total ? `這一回得到 ${total} 點` : '這一回沒有新的點數'),
            gained.map(([reason, points]) => row(REASON_LABELS[reason], `+${points}`)),
            !total && el('p.soft', {}, '每天前兩回才有完成點數。多練還是會記在紀錄裡。'));
    }

    function pointsView() {
        const balance = getPointsBalance();
        const rewards = listRewards();
        const requests = listRewardRequests();
        const { rounds, first, corrected, fixed, mastered, week } = POINT_RULES;
        return [
            el('h1', {}, '我的點數'),
            el('section.card.balance', {}, el('span', {}, '現在可以用'), el('strong', {}, String(balance.available)),
                el('span', {}, `一共得到 ${balance.earned} 點，換掉 ${balance.spent} 點${balance.held ? `，等確認 ${balance.held} 點` : ''}。`)),
            notice && el('p.tip', { role: 'status' }, notice),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '可以換的獎勵'),
                    rewards.length === 0 && el('p', {}, '還沒有獎勵。請家長到下面的「家長設定」加上去。'),
                    rewards.map(reward => el('.row.reward', {}, el('span', {}, reward.title, el('br'), el('strong', {}, `${reward.cost} 點`)),
                        reward.cost <= balance.available
                            ? button('我要換', () => {
                                notice = requestReward(reward.id) ? `「${reward.title}」已經送出，等家長確認。` : '沒有送出，請再試一次。';
                                render();
                            })
                            : el('span.soft', {}, `還差 ${reward.cost - balance.available} 點`)))),
                el('section.card', {}, el('h2', {}, '怎麼得到點數'),
                    row('當天第一回練完', `${rounds[0]} 點`), row('當天第二回練完', `${rounds[1]} 點`),
                    row('第一次就拼對一個字', `${first.each} 點`), row('當場訂正一個字', `${corrected.each} 點`), row('克服一個舊錯誤', `${fixed.each} 點`),
                    row('把一個字記牢', `${mastered.each} 點`), row(REASON_LABELS.week, `${week.points} 點`),
                    el('p.soft', {}, `答錯不會扣點。每天最多：第一次拼對 ${first.dailyMax} 點、訂正 ${corrected.dailyMax} 點、克服 ${fixed.dailyMax} 點、記牢 ${mastered.dailyMax} 點。只算「今天」的練習。`))),
            requests.length > 0 && el('section.card', {}, el('h2', {}, '兌換紀錄'), requests.slice(0, 10).map(request =>
                el('.row.reward', {}, el('span', {}, request.title, el('br'), el('span.soft', {}, `${shortDate(getLocalDateKey(new Date(request.askedAt)))}　${REQUEST_LABELS[request.status]}`)),
                    el('strong', {}, `${request.cost} 點`)))),
            button('家長設定', () => { notice = ''; openTab('parent'); })
        ];
    }

    /* ---------- 家長設定 ---------- */

    function pinView() {
        const { pin, resetAt } = getParentPin();
        const message = el('p', { role: 'status' });
        const submit = () => {
            const value = input.value.trim();
            if (!/^\d{4}$/.test(value)) message.textContent = '請輸入 4 個數字。';
            else if (pin && value !== pin) { message.textContent = '密碼不對，請再試一次。'; input.value = ''; }
            else if (!pin && !setParentPin(value)) message.textContent = '這個瀏覽器不能存密碼，可能是無痕模式。';
            else { parentOpen = true; render(); return; }
            input.focus();
        };
        const input = el('input', {
            id: 'pin', type: 'password', inputmode: 'numeric', maxlength: '4', autocomplete: 'off',
            onkeydown: (event) => { if (event.key === 'Enter') submit(); }
        });
        return [
            el('.row', {}, el('h1', {}, '家長設定'), button('回點數', () => openTab('points'), 'plain')),
            el('section.card', {}, el('label', { for: 'pin' }, pin ? '請輸入家長密碼' : '請家長設一組 4 位數密碼'), input, message,
                button(pin ? '進入' : '設定並進入', submit, 'primary'),
                el('p.soft', {}, '這組密碼只防孩子誤按，請不要用您在其他地方的密碼。密碼只存在這台裝置。'),
                resetAt && el('p.soft', {}, `密碼在 ${describePastDay(resetAt)} 重設過。`),
                pin && button('忘記密碼，重新設定', () => { resetParentPin(); render(); }))
        ];
    }

    function parentView() {
        if (!parentOpen) return pinView();
        const { resetAt } = getParentPin();
        const pending = listRewardRequests().filter(request => request.status === 'pending');
        const today = getLocalDateKey();
        const { byDay } = getPointsSummary();
        const recent = Object.entries(byDay).filter(([date]) => date > addDays(today, -7)).reduce((sum, [, points]) => sum + points, 0);
        const message = el('p', { role: 'status' });
        const title = el('input.field', { id: 'reward-title', type: 'text', maxlength: '40', autocomplete: 'off' });
        const cost = el('input.field.number', { id: 'reward-cost', type: 'text', inputmode: 'numeric', maxlength: '5', autocomplete: 'off' });
        const add = () => {
            const points = Number(cost.value.trim());
            if (!title.value.trim() || !Number.isInteger(points) || points < 1) { message.textContent = '請填獎勵名稱，點數要是 1 以上的整數。'; return; }
            if (!addReward(title.value.trim(), points)) { message.textContent = '沒有存成功，請再試一次。'; return; }
            render();
        };
        return [
            el('.row', {}, el('h1', {}, '家長設定'), button('離開', () => openTab('points'), 'plain')),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '等您確認的兌換'),
                    pending.length === 0 && el('p', {}, '目前沒有。'),
                    pending.map(request => el('.grid.reward', {}, row(request.title, `${request.cost} 點`), el('.pair', {},
                        canApproveRequest(request)
                            ? button('同意', () => { decideRewardRequest(request.id, true); render(); })
                            : el('span.soft', {}, '點數不夠，現在不能同意。'),
                        button('不同意，退回點數', () => { decideRewardRequest(request.id, false); render(); }))))),
                el('section.card', {}, el('h2', {}, '獎勵項目'),
                    listRewards().map(reward => el('.row.reward', {}, el('span', {}, `${reward.title}，${reward.cost} 點`),
                        button('刪除', () => { removeReward(reward.id); render(); }))),
                    el('label', { for: 'reward-title' }, '獎勵名稱'), title,
                    el('label', { for: 'reward-cost' }, '需要幾點'), cost, message,
                    button('加入獎勵', add, 'primary'),
                    el('p.soft', {}, `訂點數時可以參考：最近 7 天一共得到 ${recent} 點。`))),
            resetAt && el('p.soft', {}, `家長密碼在 ${describePastDay(resetAt)} 重設過。如果不是您做的，請看看兌換紀錄。`)
        ];
    }

    /* ---------- Shell ---------- */

    function openTab(next) {
        tab = next;
        window.stopConfetti?.();
        if (next !== 'parent') parentOpen = false;
        if (next !== 'points') notice = '';
        render();
        window.scrollTo(0, 0);
    }

    function render() {
        const view = round ? 'round' : tab;
        document.body.classList.toggle('learner-view', view !== 'more');
        const content = { round: roundView, today: todayView, notes: notesView, progress: progressView, points: pointsView, parent: parentView, more: () => [] }[view]();
        const typing = round && ['spell', 'again'].includes(round.step) ? '.typing' : '';
        const app = el(`.app.${view}${typing}`, { lang: 'zh-Hant' },
            view !== 'more' && el('main', {}, content),
            !round && el('nav', { 'aria-label': '主選單' }, TABS.map(([key, label]) =>
                el('button', { type: 'button', 'aria-current': (tab === 'parent' ? 'points' : tab) === key ? 'page' : null, onclick: () => openTab(key) }, label))));
        root.replaceChildren(el('style', {}, CSS), app);
        placeKiwis();
        if (round) {
            window.scrollTo(0, 0);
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
    window.addEventListener('load', () => { if (!round && tab === 'today') render(); });
    window.addEventListener('resize', placeKiwis);
    root.host.addEventListener('click', touchSessionLog);
    root.host.addEventListener('input', touchSessionLog);
    window.addEventListener('vocab:loaded', () => { if (!round) render(); });
    window.addEventListener('cloud:applied', () => { if (!round) render(); });
    // A tab left open overnight must not show yesterday's round.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !round && tab !== 'more') render(); });
    render();
})();
