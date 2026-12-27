// The screens of 日常生活: the comic story, the practice after it and the steps to tick off.
// today.js draws them and passes in its helpers.
const ROUTINE_CSS = `
      .routine p[data-speech] { bottom: calc(16px + env(safe-area-inset-bottom)); }
      .comic { display: block; width: 100%; height: auto; aspect-ratio: 500 / 430; border: 3px solid #2b2a28; border-radius: 14px; background: #eef5e2; }
      .panel { touch-action: pan-y; }
      .panel .text { display: grid; gap: 14px; align-content: start; }
      .line { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; align-items: start; }
      .line .play { width: 48px; padding: 0; font-size: 18px; border-radius: 50%; }
      .line p { font-size: 21px; line-height: 1.75; padding-top: 4px; }
      .line .zh { grid-column: 2; font-size: 16px; line-height: 1.5; padding: 0; color: var(--soft); }
      .line.now p:first-of-type { background: #fff3bf; border-radius: 8px; }
      .line .key { display: inline; min-height: 0; padding: 4px 2px; border: 0; border-bottom: 2px solid #6f9a35; border-radius: 0; background: none; font: inherit; font-weight: 700; color: inherit; }
      .line .key[aria-pressed="true"] { background: #ffd84d; }
      .turn { text-align: center; font-size: 18px; font-weight: 700; min-height: 28px; }
      .pager { display: grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items: center; }
      .dots { display: flex; gap: 5px; }
      .dots i { width: 8px; height: 8px; border-radius: 50%; background: #cfdfb8; }
      .pager button { white-space: nowrap; padding: 0 10px; }
      .dots i.now { background: #1f2d12; }
      .line .whole { white-space: nowrap; }
      .lookup { background: #fff8d6; scroll-margin-bottom: calc(96px + env(safe-area-inset-bottom)); }
      .lookup .row { flex-wrap: wrap; }
      .lookup .row .word { flex: 1; }
      .syllables { font-size: 21px; letter-spacing: 1px; }
      .order { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .order button { position: relative; padding: 0; border-width: 0; border-radius: 14px; background: none; }
      .order button:disabled { opacity: 1; }
      .order .done .comic { border-color: var(--green); opacity: .55; }
      .order b { position: absolute; left: 8px; top: 8px; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--green); color: #fff; font-size: 20px; }
      .order .shake { animation: routine-shake .3s; }
      @keyframes routine-shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
      @media (prefers-reduced-motion: reduce) { .order .shake { animation: none; } }
      .sentence { font-size: 22px; line-height: 1.7; }
      .sentence .hole { display: inline-block; min-width: 88px; border-bottom: 3px solid #6f9a35; text-align: center; font-weight: 700; line-height: 1.3; }
      .stories { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .stories button { display: grid; gap: 4px; align-content: start; justify-items: start; padding: 8px 8px 12px; text-align: left; white-space: normal; }
      .stories .has-stage { padding: 2px 10px; border-radius: 99px; background: #dff0f6; color: #1f4a63; font-size: 14px; }
      .stories strong { color: var(--green); font-size: 15px; }
      .subtitle { display: block; font-size: 17px; font-weight: 400; }
      .path { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
      .path li { min-height: 36px; padding: 4px 2px; display: grid; place-items: center; border-radius: 10px; background: #dbe8c8; font-size: 15px; line-height: 1.3; white-space: nowrap; }
      .path .done { background: #fff; color: var(--green); font-weight: 700; }
      .path .now { background: #ffd84d; color: var(--ink); font-weight: 700; }
      .practice.now { box-shadow: 0 0 0 3px #ffd84d; }
      .pager .primary { font-size: 16px; min-height: 48px; border-radius: 14px; }
      @media (max-width: 699px) { .typing .path { display: none; } } /* room for the keyboard */
      .small-comic { max-width: 260px; justify-self: center; }
      .tick { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: center; text-align: left; font-weight: 400; }
      .tick i { width: 34px; height: 34px; border: 2px solid #6f9a35; border-radius: 10px; display: grid; place-items: center; font-style: normal; font-weight: 700; font-size: 20px; }
      .tick[aria-pressed="true"] { background: #eef5e2; }
      .tick[aria-pressed="true"] i { background: var(--green); border-color: var(--green); color: #fff; }
      .tick span span { display: block; }
      .ticks-week th, .ticks-week td { text-align: center; padding: 8px 2px; border-top: 1px solid #dbe8c8; }
      .ticks-week th:first-child { font-size: 15px; }
      @media (min-width: 700px) {
        .panel { grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; gap: 12px 18px; }
        .pager { align-self: start; }
        .panel .text { grid-column: 2; grid-row: 1 / 3; }
        .order, .stories { grid-template-columns: repeat(3, 1fr); }
      }
      ${STAGE_CSS}`;

function createRoutineViews({ el, button, row, say, openTab, render, wordPicture, wordInput, normalizeAnswer, markedLetters, kkText, chunkRow, shortDate, kiwiLane, pointsEarnedCard, getVocabByWord }) {
    const SLOW = 0.75;
    const REPEAT_PAUSE = 1.6; // times the length of the sentence

    const NEW_QUESTION = { answer: null, step: 'ask', ruledOut: [], corrected: false };

    let story = getRoutineStoryOfDay();
    const reading = { at: 0, word: '', chinese: false, slow: false, isChoosing: false, isRead: false, shownAt: 0 };
    let speaking = null; // { line, turn } while 跟讀 runs
    let turnTimer = 0;
    let openCard = null; // the word card under the story
    let game = null; // { id, date, part, index, step, answer, pointsBefore, missed, ...what the part needs }

    const comic = (panel, kind = '') => el(`img.comic${kind}`, { src: `pictures/routines/${panel.picture}`, alt: panel.alt, width: '500', height: '430', draggable: 'false' });
    const getWord = word => ({ ...findRoutineWord(word, getVocabByWord().get(word)), ...ROUTINE_WORDS[word].sense });
    const speechNote = () => el('p', { 'data-speech': true, role: 'status' });

    /* ---------- The way through a story: read it, then the three practices ---------- */

    const listPartsLeft = (id = story.id) => ROUTINE_PARTS.filter(part => !hasRoutinePart(id, part));
    const isBegun = (id = story.id) => listPartsLeft(id).length < ROUTINE_PARTS.length;
    const isLastPanel = () => reading.at === story.panels.length - 1;

    function pathView(now) {
        const step = (id, label, isDone) => el(`li${id === now ? '.now' : isDone ? '.done' : ''}`, { 'aria-current': id === now ? 'step' : 'false' },
            el('span', {}, isDone && '✓ ', label));
        return el('ol.path', { 'aria-label': '這篇要做的四步' },
            step('read', '讀短文', reading.isRead || isBegun()),
            ROUTINE_PARTS.map(part => step(part, ROUTINE_PART_LABELS[part], hasRoutinePart(story.id, part, game?.date))));
    }

    function nextPracticeButton(kind) {
        const [next] = listPartsLeft();
        return button(`${isBegun() ? '繼續練習' : '開始練習'}：${ROUTINE_PART_LABELS[next]}`, () => start(next), kind);
    }

    /* ---------- 今天 ---------- */

    function todayCard() {
        const today = getRoutineStoryOfDay();
        const ticked = ROUTINE_STORIES.reduce((sum, each) => sum + countTicks(each), 0);
        return el('section.card', {}, el('h2', {}, '日常生活'),
            el('p', {}, '看漫畫讀短文，學每天都會用到的單字。'),
            row(`今天的短文：${today.zh}`, getNextRoutinePart(today.id) ? '還沒做' : '今天完成了'),
            ticked > 0 && row('今天打勾', `${ticked} 件事`),
            button('選一篇短文', () => { openStory(today); reading.isChoosing = true; openTab('routines'); }));
    }

    /* ---------- The story ---------- */

    function stopSpeaking() {
        clearTimeout(turnTimer);
        speaking = null;
        stopSpeech();
    }

    // today.js calls this when another page opens.
    function closeStory() {
        stopSpeaking();
        openStory(getRoutineStoryOfDay());
    }

    function openStory(next) {
        stage.close();
        story = next;
        Object.assign(reading, { at: 0, word: '', isChoosing: false, isRead: false });
    }

    function chooseStory() {
        stopSpeaking();
        reading.isChoosing = true;
        render();
        window.scrollTo(0, 0);
    }

    function showPanel(at) {
        if (at < 0 || at >= story.panels.length) return;
        stopSpeaking();
        Object.assign(reading, { at, word: '', shownAt: Date.now() });
        if (isLastPanel()) reading.isRead = true;
        render();
    }

    function sayLine(text) {
        stopSpeaking();
        render();
        say(text, reading.slow && SLOW);
    }

    // 跟讀: hear the sentence, say it in the pause, then hear it once more.
    function repeatAfterMe(text) {
        stopSpeaking();
        const turn = { line: text, note: '先聽一次。' };
        speaking = turn;
        render();
        const startedAt = Date.now();
        const isCurrent = () => speaking === turn;
        const setNote = (note) => { turn.note = note; render(); };
        say(text, reading.slow && SLOW, () => {
            if (!isCurrent()) return;
            const pause = Math.max(2500, (Date.now() - startedAt) * REPEAT_PAUSE);
            setNote('換你唸！');
            turnTimer = setTimeout(() => {
                if (!isCurrent()) return;
                setNote('再聽一次，和你唸的比一比。');
                say(text, reading.slow && SLOW, () => { if (isCurrent()) { speaking = null; render(); } });
            }, pause);
        });
    }

    // The mark after a word stays on the same line as the word.
    const getClosingMark = part => (typeof part === 'string' ? part.match(/^[.,!?]*/)[0] : '');

    const keyButton = ({ word, text }) => el('button.key', { type: 'button', 'aria-pressed': String(reading.word === word), onclick: () => openWord(word) }, text);

    function openWord(word) {
        stopSpeaking();
        reading.word = word;
        render();
        openCard.scrollIntoView({ block: 'nearest' });
        say(word);
    }

    function lineView([english, chinese]) {
        const text = getRoutineLineText(english);
        return el(`.line${speaking?.line === text ? '.now' : ''}`, {},
            el('button.play', { type: 'button', 'aria-label': `聽這一句：${text}`, onclick: () => sayLine(text) }, '▶'),
            el('p', { lang: 'en' }, splitRoutineLine(english).map((part, i, parts) => {
                if (part.word) return el('span.whole', {}, keyButton(part), getClosingMark(parts[i + 1]));
                return parts[i - 1]?.word ? part.slice(getClosingMark(part).length) : part;
            })),
            reading.chinese && el('p.zh', {}, chinese),
            el('.zh', {}, button('跟著唸', () => repeatAfterMe(text), 'plain')));
    }

    // The stage stays in view, so the page does not move to the word card.
    function showStageWord(word) {
        stopSpeaking();
        reading.word = word;
        render();
        say(word);
    }

    const stage = createRoutineStage({ el, button, render, comic, lineView, turnNote, showWord: showStageWord });

    // Tells the child when to repeat, and after the last sentences what comes next.
    function turnNote() {
        const left = listPartsLeft().length;
        const isEnd = !stage.isOpen() && isLastPanel() && left > 0;
        return el('p.turn', { role: 'status' }, speaking?.note || (isEnd ? `讀完了！還有 ${left} 個練習。` : ''));
    }

    function openStage() {
        stopSpeaking();
        reading.word = '';
        stage.open(story.id);
    }

    function leaveStage() {
        stopSpeaking();
        reading.word = '';
        stage.close();
        render();
        window.scrollTo(0, 0);
    }

    function stageView() {
        return [
            el('.row', {}, el('h1', {}, '3D 小舞台'), button('回短文', leaveStage, 'plain')),
            stage.view(),
            reading.word ? (openCard = wordCard(reading.word)) : el('p.soft', {}, '點有綠線的字，看意思、音標和發音。'),
            listPartsLeft().length > 0 && el('section.card', {}, el('p', {}, `玩完了，還有 ${listPartsLeft().length} 個練習。`), nextPracticeButton()),
            speechNote()
        ];
    }

    function sayWord(word, slow) {
        const wasRepeating = !!speaking;
        stopSpeaking();
        if (wasRepeating) render();
        say(word, slow);
    }

    const listenButtons = word => el('.pair', {}, button('聽發音', () => sayWord(word)), button('慢慢聽', () => sayWord(word, true)));

    function wordCard(word, missed = [], ...extra) {
        const item = getWord(word);
        return el('section.card.lookup', {},
            el('.row', {}, el('p.word', { lang: 'en' }, item.word), wordPicture(item)),
            el('p.meaning', {}, item.zh),
            el('p', { lang: 'en' }, item.meaning),
            item.note && el('p', {}, item.note),
            item.isEveryday && el('p.soft', {}, '生活單字，不在劍橋考試單字表裡'),
            el('.row', {}, kkText(item.word), item.syllables && el('span.syllables', { lang: 'en', 'aria-label': '音節' }, item.syllables)),
            chunkRow(item.word, missed), ...extra, listenButtons(item.word));
    }

    function panelView() {
        const panel = story.panels[reading.at];
        markRoutineWordsSeen(listPanelWords(panel));
        let startX = 0;
        const toggle = (key, label) => el('button', { type: 'button', 'aria-pressed': String(reading[key]), onclick: () => { stopSpeaking(); reading[key] = !reading[key]; render(); } }, label);
        return el('section.card', {},
            el('.panel.grid', {
                ontouchstart: (event) => { startX = event.touches[0].clientX; },
                ontouchend: (event) => {
                    const moved = event.changedTouches[0].clientX - startX;
                    if (Math.abs(moved) > 60) showPanel(reading.at + (moved < 0 ? 1 : -1));
                }
            },
                comic(panel),
                el('.pager', {},
                    el('button', { type: 'button', disabled: reading.at === 0, onclick: () => showPanel(reading.at - 1) }, '上一格'),
                    el('.dots', { role: 'img', 'aria-label': `第 ${reading.at + 1} 格，共 ${story.panels.length} 格` }, story.panels.map((_, i) => el(`i${i === reading.at ? '.now' : ''}`))),
                    isLastPanel() && listPartsLeft().length > 0
                        ? button('去練習', startAfterReading, 'primary')
                        : el('button', { type: 'button', disabled: isLastPanel(), onclick: () => showPanel(reading.at + 1) }, '下一格')),
                el('.text', {}, panel.lines.map(lineView), turnNote())),
            el('.filters.two', { role: 'group', 'aria-label': '閱讀設定' }, toggle('chinese', '看中文'), toggle('slow', '慢慢聽')));

    }

    // 去練習 stands where 下一格 was, so a quick second tap must not skip the last picture.
    function startAfterReading() {
        if (Date.now() - reading.shownAt > 600) start(listPartsLeft()[0]);
    }

    function practiceCard() {
        const left = listPartsLeft().length;
        const title = left === 0 ? '三個練習都完成了' : isBegun() ? `還有 ${left} 個練習` : reading.isRead ? '讀完了！接著做 3 個練習' : '讀完短文，還要做 3 個練習';
        return el(`section.card.practice${left > 0 && (reading.isRead || isBegun()) ? '.now' : ''}`, {}, el('h2', {}, title),
            ROUTINE_PARTS.map((part, i) => row(`${i + 1}. ${ROUTINE_PART_LABELS[part]}`, hasRoutinePart(story.id, part) ? '✓ 完成' : '還沒做')),
            left > 0
                ? nextPracticeButton('primary')
                : [el('p', {}, '這篇今天練完了。明天換下一篇。'), button('再練一次', () => start(ROUTINE_PARTS[0]))],
            el('p.soft', {}, isStoryOfDay(story)
                ? `${isSchoolDay() ? '這篇算今天的必練。' : ''}三個練習都完成，得到 ${POINT_RULES.routine} 點，一天一次。`
                : '這篇可以練，但上學日沒有點數。想拿點數，請換一篇標著「上學日必練」的短文。'));
    }

    function choiceView() {
        const today = getRoutineStoryOfDay();
        const getNote = each => (!getNextRoutinePart(each.id) ? '✓ 今天練完了' : isBegun(each.id) ? `還有 ${listPartsLeft(each.id).length} 個練習` : each === today ? '今天的短文' : '');
        const stories = [today, ...ROUTINE_STORIES.filter(each => each !== today)];
        return [
            el('.row', {}, el('h1', {}, '選一篇短文'), button('回今天', () => openTab('today'), 'plain')),
            el('p', {}, isSchoolDay() ? '先讀短文，再做 3 個練習。一天做完一篇就好。上學日要練標著「上學日必練」的短文，才有點數。' : '先讀短文，再做 3 個練習。一天做完一篇就好。'),
            el('.stories', {}, stories.map(each => el('button', { type: 'button', onclick: () => { openStory(each); render(); window.scrollTo(0, 0); } },
                comic(each.panels[0]), el('span', {}, each.zh), el('span.soft', { lang: 'en' }, each.title), getNote(each) && el('strong', {}, getNote(each)),
                isSchoolDay() && isStoryOfDay(each) && el('span.soft', {}, '上學日必練'),
                hasStageThings(each.id) && el('span.has-stage', {}, '有 3D 小舞台'))))
        ];
    }

    function storyView() {
        if (stage.isOpen()) return stageView();
        if (reading.isChoosing) return choiceView();
        return [
            el('.row', {}, el('h1', {}, el('span', { lang: 'en' }, story.title), el('span.soft.subtitle', {}, story.zh)), button('回今天', () => openTab('today'), 'plain')),
            pathView(reading.isRead || isBegun() ? listPartsLeft()[0] : 'read'),
            isBegun() && listPartsLeft().length > 0 && nextPracticeButton('primary'),
            hasStageThings(story.id) ? el('.pair', {}, button('換一篇短文', chooseStory), button('3D 小舞台', openStage)) : button('換一篇短文', chooseStory),
            panelView(),
            reading.word ? (openCard = wordCard(reading.word)) : el('p.soft', {}, '點有綠線的字，看意思、音標和發音。'),
            practiceCard(),
            ticksCard(),
            story.weekTitle && weekCard(),
            speechNote()
        ];
    }

    /* ---------- Steps of the real day ---------- */

    function ticksCard() {
        const date = getLocalDateKey();
        return el('section.card', {}, el('h2', {}, `我做到了 ${countTicks(story)} / ${story.steps.length}`),
            el('p.soft', {}, story.isChoice ? '這是自己選的活動，沒做也不算漏掉。做到了再打勾，打勾不算點數。' : '今天真的做到了，再打勾。打勾不算點數。'),
            story.steps.map(([step, english, chinese, isChoice]) => {
                const isDone = isTicked(story.id, step);
                return el('button.tick', { type: 'button', 'aria-pressed': String(isDone), onclick: () => { stopSpeaking(); tickRoutineStep(story.id, step, !isDone, date); render(); } },
                    el('i', { 'aria-hidden': 'true' }, isDone && '✓'), el('span', {}, el('span', { lang: 'en' }, english), el('span.soft', {}, isChoice ? `${chinese}（自己選，不用每天）` : chinese)));
            }),
            getNextRoutinePart(story.id) && countTicks(story) > 0 && el('p.tip', {}, '打勾不算練完。要做完「排順序、填單字、拼單字」三個練習，日常生活才會顯示完成。'));
    }

    function weekCard() {
        const today = getLocalDateKey();
        const week = getRoutineWeek();
        return el('section.card', {}, el('h2', {}, story.weekTitle),
            el('table.ticks-week', {},
                el('thead', {}, el('tr', {}, el('th', {}, ''), week.map(({ name, date }) => el('th', { scope: 'col' }, name, el('br'), shortDate(date))))),
                el('tbody', {}, story.steps.map(([step, , chinese, isChoice]) => el('tr', {}, el('th', { scope: 'row' }, chinese),
                    week.map(({ date }) => el('td', {}, isTicked(story.id, step, date) ? '✓' : date > today || isChoice || story.isChoice ? '' : el('span.soft', { 'aria-label': '沒有打勾' }, '·'))))))),
            el('p.soft', {}, '只列星期一到星期五。'));
    }

    /* ---------- Practice ---------- */

    function start(part) {
        stopSpeaking();
        stage.close();
        game = { id: Date.now(), date: getLocalDateKey(), part: '', pointsBefore: getPointsSummary().byReason, missed: [] };
        startSessionLog({ mode: 'routine', isReview: true, level: 'mixed', category: 'routines', total: ROUTINE_GAPS + ROUTINE_SPELLINGS });
        openPart(part);
    }

    function openPart(part) {
        Object.assign(game, { part, index: 0, ...NEW_QUESTION });
        if (part !== 'order') markRoutineWordsSeen(listRoutineWordsOf(story));
        if (part === 'order') Object.assign(game, { tiles: shufflePanels(), found: 0, wrong: -1 });
        if (part === 'gaps') game.questions = planRoutineGaps(story);
        if (part === 'spelling') game.questions = planRoutineSpelling(story);
        render();
        window.scrollTo(0, 0);
        if (part === 'spelling') say(game.questions[0]);
    }

    // Saved with the last right answer, so nobody has to press the button after it.
    function savePart() {
        finishRoutinePart(story.id, game.part, game.date);
        if (game.part === ROUTINE_PARTS.at(-1)) scheduleAccountSync();
    }
    const isLastQuestion = () => game.index === game.questions.length - 1;

    function finishPart() {
        const { part } = game;
        const next = ROUTINE_PARTS[ROUTINE_PARTS.indexOf(part) + 1];
        if (next) {
            openPart(next);
            return;
        }
        finishSessionLog();
        syncAccount();
        game.part = 'done';
        render();
        window.scrollTo(0, 0);
        window.playConfetti?.();
    }

    function leave(tab = 'routines') {
        closeSessionLog();
        scheduleAccountSync();
        game = null;
        openTab(tab);
    }

    function nextQuestion() {
        game.index++;
        if (game.index === game.questions.length) {
            finishPart();
            return;
        }
        Object.assign(game, NEW_QUESTION);
        render();
        window.scrollTo(0, 0);
        if (game.part === 'spelling') say(game.questions[game.index]);
    }

    // Never the right order already.
    function shufflePanels() {
        const places = story.panels.map((_, i) => i);
        let tiles = places;
        while (tiles.every((place, i) => place === i)) tiles = shuffled(places);
        return tiles;
    }

    function orderView() {
        const { tiles, found, wrong } = game;
        const isDone = found === tiles.length;
        const choose = (place) => {
            Object.assign(game, place === found ? { found: found + 1, wrong: -1 } : { wrong: place });
            const isLast = game.found === tiles.length;
            if (isLast) savePart();
            render();
            if (isLast) window.scrollTo(0, 0); // to the button for the next practice
        };
        return [
            el('h1', {}, '照故事的順序，一格一格點'),
            el('p', { role: 'status' }, isDone ? '順序全對了！這是第 1 個練習，還有 2 個。' : wrong >= 0 ? '這一格還沒到，再想一想。' : `現在找第 ${found + 1} 格。`),
            isDone && button('下一個練習：填單字', finishPart, 'primary'),
            el('.order', {}, tiles.map(place => el(`button${place < found ? '.done' : ''}${place === wrong ? '.shake' : ''}`, {
                type: 'button', disabled: place < found, 'data-place': String(place), onclick: () => choose(place)
            }, comic(story.panels[place]), place < found && el('b', {}, String(place + 1)))))
        ];
    }

    function gapsView() {
        const { panel, line, word, text, choices } = game.questions[game.index];
        const { answer, ruledOut } = game;
        const isRight = answer === text;
        const choose = (choice) => {
            if (!answer) {
                recordRoutineAnswer(word, 'gaps', choice === text);
                if (choice !== text) game.missed.push(word);
            }
            Object.assign(game, { answer: choice, ruledOut: choice === text ? ruledOut : [...ruledOut, choice] });
            if (choice === text && isLastQuestion()) savePart();
            render();
            if (choice === text) say(getRoutineLineText(line[0]));
        };
        let isOpen = true; // only the first place of the word is the gap
        const parts = splitRoutineLine(line[0]).map((part) => {
            if (part.word !== word || !isOpen) return part.text ?? part;
            isOpen = false;
            return el('span.hole', {}, isRight ? text : ' ');
        });
        return [
            el('h1', {}, '看圖，選對的字'),
            el('.grid.cols', {},
                el('section.card', {}, comic(panel, '.small-comic')),
                el('section.card', {}, el('p.sentence', { lang: 'en' }, parts),
                    answer && el('p.soft', {}, line[1]),
                    el('p', { role: 'status' }, isRight ? `答對了。${text} 是「${getWord(word).zh}」。` : answer ? `${answer} 放在這裡不對。看看中文，再選一次。` : ''),
                    isRight
                        ? button(game.index + 1 < game.questions.length ? '下一句' : '下一個練習：拼單字', nextQuestion, 'primary')
                        : el('.grid', {}, choices.map(choice => el('button', { type: 'button', lang: 'en', disabled: ruledOut.includes(choice), onclick: () => choose(choice) }, choice))))),
            speechNote()
        ];
    }

    function spellingView() {
        const word = game.questions[game.index];
        const item = getWord(word);
        const next = button(game.index + 1 < game.questions.length ? '下一個字' : '看結果', nextQuestion, 'primary');
        if (game.step === 'right') return [el('h1', {}, game.corrected ? '訂正好了' : '答對了'), wordCard(word), next, speechNote()];
        if (game.step === 'wrong') {
            const marks = compareSpelling(game.answer, word);
            return [el('h1', {}, '看一看哪裡不一樣'),
                game.answer && el('section.card', {}, el('p.soft', {}, '你寫的'), el('p.typed', { lang: 'en' }, markedLetters(marks.typed)),
                    el('p.soft', {}, '正確拼法'), el('p.word', { lang: 'en' }, markedLetters(marks.word))),
                wordCard(word, getMissedChunks(word, game.answer)),
                button('蓋起來，再拼一次', () => { game.step = 'again'; render(); }, 'primary'), speechNote()];
        }
        const isAgain = game.step === 'again';
        const hint = el('p', { role: 'status' });
        const answer = (typed) => {
            const right = normalizeAnswer(typed) === normalizeAnswer(word);
            if (isAgain && !right) {
                hint.textContent = '還差一點。可以再改，或回去看一次。';
                input.focus();
                return;
            }
            if (isAgain) {
                logSessionCorrection(word);
                game.corrected = true;
            } else {
                recordRoutineSpelling(item, typed.trim(), right, `routine-${game.id}-${word}`);
                game.answer = right ? '' : typed.trim();
                if (!right) game.missed.push(word);
            }
            game.step = right ? 'right' : 'wrong';
            if (right && isLastQuestion()) savePart();
            render();
            say(word);
        };
        const submit = () => { if (input.value.trim()) answer(input.value); else input.focus(); };
        const input = wordInput('routine-word', submit);
        return [
            el('.grid.cols', {},
                el('section.card', {}, el('.clue', {}, wordPicture(item), el('p.meaning', {}, item.zh)), listenButtons(word)),
                el('section.card', {}, el('label', { for: 'routine-word' }, isAgain ? '再拼一次' : '聽發音，把這個字拼出來'),
                    el('.answer', {}, input, button('檢查', submit, 'primary')), hint,
                    isAgain ? button('回去看一次', () => { game.step = 'wrong'; render(); }) : button('我不會，看答案', () => answer('')))),
            speechNote()
        ];
    }

    function doneView() {
        const missed = [...new Set(game.missed)];
        return [
            el('h1', {}, `${story.zh}練完了`),
            pathView(),
            el('p', { role: 'status' }, isStoryOfDay(story, game.date) ? '三個練習都做完，今天的「日常生活」完成了！' : '這篇的三個練習都做完了！'),
            kiwiLane(),
            pointsEarnedCard(game.pointsBefore, isStoryOfDay(story, game.date) ? '日常生活的點數一天算一次，今天已經拿過了。' : '上學日要練標著「上學日必練」的短文，才有點數。'),
            missed.length > 0 && el('section.card', {}, el('h2', {}, '下次會先出這些字'), el('p', { lang: 'en' }, missed.join('、')), el('p.soft', {}, '拼錯的字也放進「筆記」了。')),
            button('回今天', () => leave('today'), 'primary'),
            button('去打勾：今天做到的事（不算練習）', () => leave())
        ];
    }

    const PARTS = { order: orderView, gaps: gapsView, spelling: spellingView, done: doneView };

    function gameView() {
        const { part, index, questions } = game;
        if (part === 'done') return doneView();
        return [
            el('.row', {}, button('離開', () => leave(), 'plain'), el('span', {}, part === 'order' ? '第 1 個練習，共 3 個' : `第 ${ROUTINE_PARTS.indexOf(part) + 1} 個練習，第 ${index + 1} 題，共 ${questions.length} 題`)),
            pathView(part),
            PARTS[part]()
        ];
    }

    return {
        views: { routine: gameView, routines: storyView },
        isPlaying: () => !!game,
        isTyping: () => game?.part === 'spelling' && ['ask', 'again'].includes(game.step),
        todayCard, closeStory,
        // Goes on with the story that was begun, or lets the child choose one.
        startToday: () => {
            const underWay = getRoutineUnderWay();
            if (!underWay) {
                openStory(getRoutineStoryOfDay());
                reading.isChoosing = true;
                openTab('routines');
                return;
            }
            openStory(underWay.story);
            start(underWay.left[0]);
        },
    };
}
