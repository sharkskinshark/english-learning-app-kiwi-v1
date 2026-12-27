// The screens of 每日 Spelling Buds, the Saturday report and the flashcards.
// today.js draws them and passes in its helpers.
const BUDS_CSS = `
      .buds p[data-speech] { bottom: calc(16px + env(safe-area-inset-bottom)); }
      .buds .clue { grid-template-columns: auto minmax(0, 1fr); align-items: center; }
      .buds .clue > :only-child { grid-column: 1 / -1; }
      .tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px 16px; }
      .tile-word { display: flex; justify-content: center; gap: clamp(2px, .8vw, 6px); min-width: 0; max-width: 100%; }
      .tile { flex: 0 1 54px; min-width: 0; min-height: 0; padding: 0; border: 0; background: none; border-radius: 10px; display: grid; justify-items: center; align-content: end; }
      .tile svg { display: block; width: 100%; max-width: 42px; height: 42px; }
      .tile b { width: 100%; min-width: 20px; height: 50px; display: grid; place-items: center; font-size: clamp(20px, 7vw, 30px); line-height: 1; border-radius: 10px; background: #eef5e2; }
      .tile.mark { flex: 0 0 14px; }
      .tile.mark b { background: none; min-width: 0; }
      .tile.blank b { background: #fff; border: 2px dashed #6f9a35; }
      .tile.chosen b { border: 3px solid #b0305f; background: #fff0f5; }
      .tile.open b { background: #ffe3ec; }
      .tile.shake b { animation: bud-shake .3s; }
      .tile.fresh svg { animation: bud-open .45s ease-out; transform-origin: 50% 60%; }
      @keyframes bud-shake { 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
      @keyframes bud-open { 0% { transform: scale(.2); } 70% { transform: scale(1.25); } 100% { transform: none; } }
      @media (prefers-reduced-motion: reduce) { .tile b, .tile svg { animation: none !important; } }
      .letters { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
      .letters button { min-height: 54px; padding: 0; font-size: 24px; }
      .letters button:disabled { opacity: .35; text-decoration: line-through; }
      .bud-status { text-align: center; min-height: 24px; }
      .known { border-top: 1px solid #dbe8c8; padding-top: 10px; display: grid; gap: 6px; }
      .known.middle .meter i { background: #d9a400; }
      .known.weak .meter i { background: #b0305f; }
      .flashcard { min-height: 320px; align-content: center; justify-items: center; text-align: center; }
      .flashcard .emoji { font-size: 88px; }
      .flashcard .chunks { justify-content: center; }`;

function createBudsViews({ el, button, menuButton, row, say, openTab, render, wordPicture, listenPair, kkText, chunkRow, shortDate, kiwiLane, pointsEarnedCard, celebrateWeekGoal }) {
    const drawing = (text) => {
        const template = document.createElement('template');
        template.innerHTML = text;
        return template.content.firstChild;
    };
    const STEM = '<path d="M20 40V23" stroke="#6f9a35" stroke-width="3"/>';
    const BUD = `<svg viewBox="0 0 40 40" aria-hidden="true">${STEM}<path d="M20 5c8 7 8 16 0 21c-8-5-8-14 0-21" fill="#e8799c"/><path d="M11 19c1 7 5 9 9 9s8-2 9-9c-4 1-7 4-9 7c-2-3-5-6-9-7" fill="#6f9a35"/></svg>`;
    const FLOWER = `<svg viewBox="0 0 40 40" aria-hidden="true">${STEM}${[0, 72, 144, 216, 288].map(angle => `<ellipse cx="20" cy="9" rx="6" ry="8" fill="#e8799c" transform="rotate(${angle} 20 17)"/>`).join('')}<circle cx="20" cy="17" r="5" fill="#ffd84d"/></svg>`;
    const LISTEN_AFTER = 3; // wrong guesses in one place

    let game = null; // { date, area, words, index, word: the open play, at, last, play, results, pointsBefore }
    let shownSaturday = '';
    let deck = null; // { saturday, total, words, flipped, pointsBefore }

    /* ---------- 今天 ---------- */

    function todayCard() {
        const played = countBudsPlayed();
        const left = planBudsWords(vocab).length;
        return el('section.card', {}, el('h2', {}, '每日 Spelling Buds'),
            left === 0
                ? el('p', {}, `今天的 ${played} 個字都開花了，明天再來。`)
                : [el('p', {}, '看空格猜字母，填對就開花。單字來自 Starters、Movers 和 Flyers。'),
                    row('今天的字', played ? `完成 ${played} / ${played + left}` : `${left} 個`),
                    button(played ? '繼續 Spelling Buds' : '開始 Spelling Buds', () => start())],
            winWinArea());
    }

    function winWinArea() {
        if (!Object.keys(vocab[WIN_WIN_LEVEL] || {}).length) return el('.row.reward', {}, el('span', {}, 'Win Win 單字專區'), el('span.soft', {}, '等單字表加入'));
        const played = countBudsPlayed(WIN_WIN_LEVEL);
        const left = planBudsWords(vocab, WIN_WIN_LEVEL).length;
        return left === 0
            ? el('.row.reward', {}, el('span', {}, 'Win Win 單字專區'), el('span.soft', {}, played ? '今天完成了' : '今天沒有字'))
            : menuButton('Win Win 單字專區', played ? `完成 ${played} / ${played + left}` : `${left} 個`, () => start(WIN_WIN_LEVEL));
    }

    const reportCard = () => hasUnseenReport() && el('section.card', {}, el('h2', {}, '每週總統計出來了'),
        button('看統計和本週字卡', () => openReport()));

    /* ---------- The game ---------- */

    function start(area = '') {
        const words = planBudsWords(vocab, area);
        if (!words.length) return;
        game = { date: getLocalDateKey(), area, words, index: 0, results: [], pointsBefore: getPointsSummary().byReason };
        startSessionLog({ mode: 'buds', isReview: true, level: 'mixed', category: 'buds', total: words.length });
        openWord();
        window.scrollTo(0, 0);
    }

    function openWord() {
        const item = game.words[game.index];
        const word = openBudsWord(item, game.date, game.area);
        Object.assign(game, { word, at: word.open.places.find(place => !word.open.found.includes(place)), last: null, play: null });
        render();
        say(item.word);
    }

    function tryLetter(key) {
        const { word, at } = game;
        const item = game.words[game.index];
        if (item.word[at].toLowerCase() !== key) {
            word.wrong[at] = (word.wrong[at] || '') + key;
            game.last = { place: at, right: false };
            saveBudsPlay(item.word, word);
            render();
            return;
        }
        word.open.found.push(at);
        game.last = { place: at, right: true };
        const left = word.open.places.filter(place => !word.open.found.includes(place));
        if (left.length) {
            game.at = left.find(place => place > at) ?? left[0];
            saveBudsPlay(item.word, word);
            render();
            return;
        }
        game.at = -1;
        const isLast = game.index + 1 === game.words.length;
        game.play = recordBudsPlay(item, word, game.date, isLast);
        game.results.push({ word: item.word, score: getPlayScore(game.play), wrong: countWrong(game.play) });
        if (isLast) {
            finishSessionLog();
            syncAccount();
        }
        render();
        say(item.word);
    }

    function nextWord() {
        game.index++;
        if (game.index < game.words.length) openWord();
        else {
            game.finished = true;
            render();
            if (!celebrateWeekGoal()) window.playConfetti?.();
        }
        window.scrollTo(0, 0);
    }

    function leave(next = 'today') {
        closeSessionLog();
        scheduleAccountSync(); // also the guesses of a word that is not finished
        game = null;
        openTab(next);
    }

    function tile(char, place) {
        const { word, at, last } = game;
        if (!isLetter(char)) return el('span.tile.mark', {}, el('b', {}, char));
        const letter = text => el('b', { lang: 'en' }, text);
        if (!word.open.places.includes(place)) return el('span.tile', {}, letter(char));
        const isLast = last?.place === place;
        if (word.open.found.includes(place)) return el(`span.tile.open${isLast ? '.fresh' : ''}`, {}, drawing(FLOWER), letter(char));
        return el(`button.tile.blank${at === place ? '.chosen' : ''}${isLast ? '.shake' : ''}`, {
            type: 'button', 'aria-label': `第 ${place + 1} 個位置，空格`, 'aria-pressed': String(at === place),
            onclick: () => { Object.assign(game, { at: place, last: null }); render(); }
        }, drawing(BUD), letter(''));
    }

    // Each word of a phrase stays on one line.
    function tiles(text) {
        let place = 0;
        return el('.tiles', {}, text.split(' ').map((part) => {
            const start = place;
            place += part.length + 1;
            return el('.tile-word', {}, [...part].map((char, i) => tile(char, start + i)));
        }));
    }

    function statusText() {
        const { word, at, last, play } = game;
        if (play) return `拼出來了！${countWrong(play) ? `猜錯 ${countWrong(play)} 次，` : '一次都沒猜錯，'}這次 ${getPlayScore(play)} 分。`;
        if ((word.wrong[at] || '').length >= LISTEN_AFTER) return '按「慢慢聽」，聽聽這裡是什麼音。';
        if (last && !last.right) return '不是這個字母，再猜一次。';
        return last ? '開花了！再猜下一個。' : '選一個花苞，填上字母。';
    }

    function wrongChunks(text, wrong) {
        const places = Object.keys(wrong).map(Number);
        return (getWordPhonetics(text)?.chunks || []).filter(({ start, letters }) => places.some(place => place >= start && place < start + letters.length));
    }

    function gameView() {
        if (game.finished) return resultView();
        const { words, index, word, at, play } = game;
        const item = words[index];
        const tried = word.wrong[at] || '';
        return [
            el('.row', {}, button('離開', () => leave(), 'plain'), el('span', {}, `Spelling Buds 第 ${index + 1} 個字，共 ${words.length} 個`)),
            el('.grid.cols', {},
                el('section.card', {}, el('.clue', {}, wordPicture(item), el('p.meaning', { lang: 'en' }, item.meaning)), listenPair(item.word),
                    el('p', { 'data-speech': true, role: 'status' })),
                el('section.card', {}, tiles(item.word),
                    el('p.bud-status', { role: 'status' }, statusText()),
                    play
                        ? [kkText(item.word), chunkRow(item.word, wrongChunks(item.word, word.wrong)),
                            button(index + 1 < words.length ? '下一個字' : '看結果', nextWord, 'primary')]
                        : el('.letters', { role: 'group', 'aria-label': '字母' }, word.open.keys.map(key =>
                            el('button', { type: 'button', lang: 'en', 'data-letter': key, disabled: tried.includes(key), onclick: () => tryLetter(key) }, key)))))
        ];
    }

    const knownRow = ({ word, score, note }) => el(`.known${score >= BUDS_KNOWN_SCORE ? '' : score >= BUDS_WEAK_SCORE ? '.middle' : '.weak'}`, {},
        el('.row', {}, el('strong', { lang: 'en' }, word), el('span.soft', {}, `${score === null ? '' : `${score} 分，${describeScore(score)}。`}${note}`)),
        score !== null && el('.meter', { 'aria-hidden': 'true' }, el('i', { style: `width: ${score}%` })));

    function resultView() {
        const weak = game.results.filter(result => result.score < BUDS_WEAK_SCORE).map(result => result.word);
        return [
            el('h1', {}, '今天的花都開了'),
            kiwiLane(),
            pointsEarnedCard(game.pointsBefore),
            el('section.card', {}, el('h2', {}, '這一回的字'),
                game.results.map(({ word, score, wrong }) => knownRow({ word, score, note: wrong ? `猜錯 ${wrong} 次` : '沒有猜錯' }))),
            weak.length > 0 && el('section.card', {}, el('h2', {}, '放進筆記的字'), el('p', { lang: 'en' }, weak.join('、')), el('p.soft', {}, '這些字隔天起會在「今天的練習」再出現。')),
            button('回到今天', () => leave(), 'primary')
        ];
    }

    /* ---------- The Saturday report ---------- */

    function openReport() {
        shownSaturday = getReportSaturday();
        markReportSeen(shownSaturday);
        openTab('weekly');
    }

    const sourceNote = ({ wrong, misspelled }) => [wrong && `猜錯 ${wrong} 次`, misspelled && `拼錯 ${misspelled} 次`].filter(Boolean).join('，') || '之前還不熟';

    function weeklyView() {
        const latest = getReportSaturday();
        const saturday = shownSaturday || latest;
        const report = getSaturdayReport(saturday);
        const { previous, cards, spots, improved } = report;
        const move = (days, label, sign, disabled) => el('button', {
            type: 'button', 'aria-label': label, disabled, onclick: () => { shownSaturday = addDays(saturday, days); render(); }
        }, sign);
        const compare = (label, key, unit) => el('tr', {}, el('th', { scope: 'row' }, label), el('td', {}, `${previous[key]} ${unit}`), el('td', {}, `${report[key]} ${unit}`));
        return [
            el('.row', {}, el('h1', {}, '每週六總統計'), button('回紀錄', () => openTab('progress'), 'plain')),
            el('.row', {}, move(-7, '前一週', '‹', false), el('strong', {}, `${shortDate(report.start)}（六）到 ${shortDate(report.end)}（五）`), move(7, '後一週', '›', saturday >= latest)),
            isEmptyWeek(report) ? el('.card', {}, el('p', {}, '這一週沒有練習紀錄。')) : el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '這一週的練習'),
                    el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', { scope: 'col' }, '前一週'), el('th', { scope: 'col' }, '這一週'))),
                        el('tbody', {}, compare('練習天數', 'days', '天'), compare('練習時間', 'minutes', '分鐘'), compare('練過的字', 'words', '個'),
                            compare('Buds 猜錯字母', 'wrong', '次'), compare('整個字拼錯', 'misspelled', '次')))),
                el('section.card', {}, el('h2', {}, cards.length ? `要加強的 ${cards.length} 個字` : '沒有要加強的字'),
                    cards.map(card => knownRow({ ...card, note: sourceNote(card) })),
                    cards.length > 0 && saturday === latest && button('背本週字卡', openCards, 'primary')),
                spots.length > 0 && el('section.card', {}, el('h2', {}, '最常填錯的字母'),
                    spots.slice(0, 5).map(({ word, start, letters, count, tried }) => el('.row.reward', {},
                        el('span', { lang: 'en', style: 'white-space: nowrap; flex: none' }, word.slice(0, start), el('mark', {}, letters), word.slice(start + letters.length)),
                        el('span', {}, '填過 ', el('span', { lang: 'en' }, tried.slice(0, 5).join('、'), tried.length > 5 && '…'), `，錯 ${count} 次`)))),
                improved.length > 0 && el('section.card', {}, el('h2', {}, '這一週變熟的字'), el('p', { lang: 'en' }, improved.join('、')))),
            el('p.soft', {}, `每週六統計前七天。熟悉度是最近 ${BUDS_RECENT_PLAYS} 次 Spelling Buds 的平均，${BUDS_KNOWN_SCORE} 分以上是熟悉，不到 ${BUDS_WEAK_SCORE} 分是不熟。`)
        ];
    }

    const progressCard = () => el('section.card', {}, el('h2', {}, '每週六總統計'),
        menuButton('看不熟的字和常錯的字母', '›', () => openReport()));

    /* ---------- Flashcards ---------- */

    function openCards() {
        const saturday = getReportSaturday();
        const words = listCardWords(saturday).map(card => card.word);
        deck = { saturday, total: words.length, words, flipped: false, pointsBefore: getPointsSummary().byReason };
        if (words.length) startSessionLog({ mode: 'cards', isReview: true, level: 'mixed', category: 'cards', total: words.length });
        openTab('cards');
    }

    // today.js calls this when another page opens.
    function closeCards() {
        if (!deck) return;
        deck = null;
        closeSessionLog();
    }

    function answerCard(remembered) {
        const word = deck.words.shift();
        logSessionWordSeen();
        if (!remembered) deck.words.push(word);
        deck.flipped = false;
        if (!deck.words.length) {
            finishSessionLog();
            finishCards(deck.saturday);
        }
        render();
        window.scrollTo(0, 0);
    }

    function cardsView() {
        const heading = right => el('.row', {}, el('h1', {}, '本週字卡'), right);
        const back = button('回筆記', () => openTab('notes'), 'plain');
        if (!deck?.total) return [heading(back), el('.card', {}, el('p', {}, '目前沒有字卡。每週六會把前七天不熟的字做成字卡。'))];
        if (!deck.words.length) {
            return [el('h1', {}, '這一輪字卡背完了'), pointsEarnedCard(deck.pointsBefore, '這週的字卡點數已經拿過了。多背幾次還是很有用。'),
                button('再背一輪', openCards), button('回筆記', () => openTab('notes'), 'primary')];
        }
        const word = deck.words[0];
        const item = listVocabWords(vocab).find(entry => entry.word === word) || getReviewWords()[word] || { word, meaning: '' };
        const wrong = Object.assign({}, ...(getBudsData().plays[word] || []).slice(-BUDS_RECENT_PLAYS).map(play => play.wrong));
        const typed = getNotebookEntries().find(entry => entry.word === word)?.typedAnswers[0];
        const missed = [...wrongChunks(word, wrong), ...(typed ? getMissedChunks(word, typed) : [])];
        const flip = () => { deck.flipped = !deck.flipped; render(); };
        return [
            heading(back),
            el('p.soft', {}, `還有 ${deck.words.length} 張，共 ${deck.total} 張`),
            el('section.card.flashcard', {}, deck.flipped
                ? [el('p.word', { lang: 'en' }, word), kkText(word), chunkRow(word, missed), missed.length > 0 && el('p.soft', {}, '黃色是容易寫錯的地方。')]
                : [wordPicture(item), el('p.meaning', { lang: 'en' }, item.meaning), el('p.soft', {}, '先在心裡拼一次，再翻面。')]),
            listenPair(word),
            el('p', { 'data-speech': true, role: 'status' }),
            deck.flipped
                ? [el('.pair', {}, button('還不熟', () => answerCard(false)), button('我記得', () => answerCard(true), 'primary')), button('翻回正面', flip)]
                : button('翻面看拼法', flip, 'primary')
        ];
    }

    function notesCard() {
        const count = listCardWords(getReportSaturday()).length;
        return el('section.card', {}, menuButton('本週字卡', count ? `${count} 張` : '週六會做好', openCards));
    }

    /* ---------- For the parent ---------- */

    function analysisCard() {
        const words = listFamiliarity();
        const line = ({ word, score, wrong, times, oftenWrong }) => knownRow({ word, score, note: `玩 ${times} 次，共猜錯 ${wrong} 次${oftenWrong ? '，經常錯' : ''}` });
        return el('section.card', {}, el('h2', {}, 'Spelling Buds 熟悉度'),
            words.length === 0 && el('p', {}, '玩過 Spelling Buds 以後，這裡會列出每個字的分數和猜錯次數。'),
            words.slice(0, 10).map(line),
            words.length > 10 && el('details', {}, el('summary', {}, `看其他 ${words.length - 10} 個字`), el('.grid', {}, words.slice(10).map(line))),
            menuButton('每週六總統計', '›', () => openReport()));
    }

    return {
        views: { buds: gameView, weekly: weeklyView, cards: cardsView },
        isPlaying: () => !!game, todayCard, startToday: () => start(), reportCard, progressCard, notesCard, analysisCard, closeCards
    };
}
