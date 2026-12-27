// The screens of 動詞變化: the check, the daily round with its lessons, the classrooms, and
// its pages in 筆記 and 紀錄. today.js draws them and passes in its helpers.
const VERBS_CSS = `
      .verbs p[data-speech] { bottom: calc(16px + env(safe-area-inset-bottom)); }
      .sent { font-size: 24px; line-height: 1.6; font-weight: 700; overflow-wrap: anywhere; }
      .sent .gapped { display: inline-block; width: 84px; border-bottom: 3px solid var(--green); }
      .passage { display: grid; gap: 8px; font-size: 20px; line-height: 1.55; }
      .passage .gapped { display: inline-block; min-width: 64px; border-bottom: 3px solid var(--green); text-align: center; color: var(--soft); }
      .passage .now { border-radius: 12px; background: #eef5e2; padding: 6px 10px; margin: 0 -10px; }
      .passage mark { background: #cfe8b5; border-radius: 6px; padding: 0 4px; }
      .passage span.zh { display: block; font-size: 16px; color: var(--soft); }
      .cue { background: #ffd84d; border-radius: 6px; padding: 0 4px; }
      .vtiles { display: flex; flex-wrap: wrap; gap: 5px; }
      .vtiles b { min-width: 32px; padding: 4px 6px; border-radius: 10px; background: #eef5e2; text-align: center; font-size: 25px; line-height: 1.35; }
      .vtiles .look { background: #ffd84d; }
      .vtiles .new { background: var(--green); color: #fff; }
      .vtiles .gone { background: #f6cfc0; text-decoration: line-through; }
      .vtiles .consonant { background: #cfe0f5; }
      .steps { display: grid; gap: 14px; }
      .steps li { display: grid; gap: 6px; border-top: 1px solid #dbe8c8; padding-top: 12px; }
      .steps li:first-child { border: 0; padding: 0; }
      .typed.right mark { background: #ffd84d; }
      .mistakes { display: grid; gap: 2px; }
      .mistakes .typed { font-size: 22px; letter-spacing: 1px; }
      .rule-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; border-top: 1px solid #dbe8c8; padding-top: 10px; }
      h2 + .rule-row { border: 0; padding: 0; }
      .rule-row .meter { grid-column: 1 / -1; }
      .meter.low i { background: #d9a400; }
      .strong { font-size: 20px; line-height: 1.5; font-weight: 700; }
      .halves { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      .halves > div { border-radius: 14px; background: #eef5e2; padding: 10px 12px; display: grid; gap: 4px; align-content: start; }
      .halves .vtiles { flex-wrap: nowrap; gap: 3px; }
      .halves .vtiles b { min-width: 0; flex: 1; max-width: 32px; padding: 4px 0; font-size: 19px; background: #fff; }
      .halves .vtiles .look { background: #ffd84d; }
      .halves .vtiles .new { background: var(--green); }
      .vowel { display: grid; grid-template-columns: 44px minmax(0, 1fr) minmax(0, 1fr); gap: 8px; align-items: center; }
      .vowel > b { font-size: 32px; line-height: 1.5; text-align: center; background: #ffd84d; border-radius: 12px; }
      .vowel button { padding: 6px 10px; text-align: left; font-weight: 400; }
      .vowel button strong { display: block; font-size: 20px; letter-spacing: 1px; }
      .tense { display: inline-block; padding: 0 8px; border-radius: 6px; background: #dceaf7; color: #1d3f5e; font-weight: 700; white-space: nowrap; }
      .tense-row { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; align-items: center; padding: 10px 0; }
      .tense-row + .tense-row { border-top: 1px solid var(--line); }
      .tense-row .soft { grid-column: 1 / -1; }
      .triple { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; text-align: center; }
      .triple button { padding: 8px 2px; font-size: 19px; }
      .triple i { display: block; min-height: 21px; font: 400 15px/1.4 'Andika', sans-serif; color: var(--soft); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chips button { min-width: 64px; }
      .chips [aria-pressed="true"] { background: var(--green); border-color: var(--green); color: #fff; }
      .quiz { border: 2px solid var(--line); border-radius: 16px; padding: 14px; display: grid; gap: 10px; }
      .quiz-list { display: grid; gap: 10px; }
      .numbered { list-style: decimal; padding-left: 22px; display: grid; gap: 8px; }
      .sources { font-size: 14px; color: var(--soft); }
      .sources summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; text-decoration: underline; }`;

function createVerbsViews({ el, button, menuButton, row, say, openTab, render, wordInput, markedLetters, choices, shortDate, kiwiLane, pointsEarnedCard, celebrateWeekGoal }) {
    const DRILLS = 2;

    let game = null; // the open check, round or single question, see openGame()
    let side = []; // explaining pages on top of each other: { page, arg }
    let sideFrom = 'today'; // the tab they were opened from
    let quizzes = {}; // { key: { at, note } }
    let family = 0;
    let sample = ENDING_SAMPLES[0];

    /* ---------- Small parts ---------- */

    const english = text => el('span', { lang: 'en' }, text);
    const tiles = letters => el('.vtiles', { lang: 'en' }, letters.map(([letter, kind]) => el(`b${kind ? `.${kind}` : ''}`, {}, letter)));
    const tip = (...content) => el('p.tip', {}, ...content);

    const sentence = ({ parts, answer, end = '.' }, isFilled = false, isCueShown = true) => el('p.sent', { lang: 'en' }, parts.map((part, i) => [
        i > 0 && !/^[,.!]/.test(part.text || '') && ' ',
        part.blank ? (isFilled ? el('mark', {}, answer) : el('span.gapped', { role: 'img', 'aria-label': '空格' })) : part.cue && isCueShown ? el('span.cue', {}, part.text) : part.text
    ]), end);

    // A whole story. Gaps before the current one are filled in, later ones show the plain verb.
    // isShort: only the sentences around the current one.
    // isAnswered: the current one is filled in too, and the words that show its form are marked.
    function passage(story, { current = null, isDone = false, isAnswered = false, isShort = false } = {}) {
        const questions = makeStoryQuestions(story);
        const hasCue = ([text]) => markCue(text.replace(/\{[^}]+\}/, '|'), current.cue).some(part => part.cue);
        const cueLine = !isAnswered ? -1 : hasCue(story.lines[current.line]) ? current.line : story.lines.findIndex(hasCue);
        const marked = (text, line) => (line === cueLine ? markCue(text, current.cue).map((part, i) => [i > 0 && !/^[,.!]/.test(part.text) && ' ', part.cue ? el('span.cue', {}, part.text) : part.text]) : text);
        const isListed = line => !isShort || Math.abs(line - current.line) <= 1 || line === cueLine;
        return el('.passage', {}, story.lines.map(([text, zh], line) => {
            if (!isListed(line)) return line > 0 && isListed(line - 1) && el('p.soft', { 'aria-hidden': 'true' }, '⋯');
            const question = questions.find(item => item.line === line);
            const isNow = current?.line === line;
            const isFilled = isDone || (current && (line < current.line || (isNow && isAnswered)));
            const [before, after] = text.split(/\{[^}]+\}/);
            return el(`p${isNow ? '.now' : ''}`, {}, el('span', { lang: 'en' }, question
                ? [marked(before.trim(), line), ' ', isFilled ? el('mark', {}, question.answer) : el('span.gapped', {}, `(${question.base})`), after.length > 1 && ' ', marked(after.trim(), line)]
                : marked(text, line)), game.isZhShown && el('span.zh', {}, zh));
        }));
    }
    const zhButton = () => button(game.isZhShown ? '收起中文' : '看中文', () => { game.isZhShown = !game.isZhShown; render(); });

    const typedPair = ({ typed, answer }) => {
        if (!typed) return el('span.typed.right', { lang: 'en' }, answer);
        const marks = compareSpelling(typed, answer);
        return el('.pair', { lang: 'en' }, el('span.typed', {}, markedLetters(marks.typed)), el('span.typed.right', {}, markedLetters(marks.word)));
    };
    const mistakeList = items => el('.mistakes', {}, items.map(typedPair));

    const sources = key => el('details.sources', {}, el('summary', {}, '給家長：這一頁的依據'),
        el('p', {}, VERB_SOURCES[key].map(part => (Array.isArray(part) ? el('a', { href: part[1], target: '_blank', rel: 'noopener' }, part[0]) : part))));

    // One question after another; a wrong choice gives a hint and can be tried again.
    function quiz(key, questions) {
        const state = quizzes[key] || { at: 0, note: '' };
        const question = questions[state.at];
        if (!question) return el('p.tip', { role: 'status' }, el('strong', {}, '都答對了。'), state.note);
        const [text, options, right, explanation] = question;
        const choose = (i) => {
            quizzes[key] = i === right ? { at: state.at + 1, note: explanation } : { at: state.at, note: `再想一想。${explanation}` };
            render();
        };
        return el('.quiz', {}, el('p.soft', {}, `試試看，第 ${state.at + 1} 題，共 ${questions.length} 題`), el('p', {}, el('strong', {}, text)),
            el(options.length > 2 ? '.quiz-list' : '.pair', {}, options.map((option, i) => button(option, () => choose(i)))),
            state.note && el('p.tip', { role: 'status' }, state.note));
    }

    /* ---------- 今天 ---------- */

    function todayCard() {
        const data = getVerbsData();
        const rooms = button('動詞小教室：a e i o u 和變音', () => openSide('rooms'));
        if (!data.check) {
            return el('section.card', {}, el('h2', {}, '動詞變化'), el('p', {}, '學動詞的尾巴怎麼變，例如 study 變成 studies、studied。先做 12 題小檢查，會的關卡直接跳過。'),
                button('開始小檢查', startCheck), rooms);
        }
        const { focus, reason, stage } = planVerbRound(vocab);
        const isDone = !!data.days[getLocalDateKey()]?.done;
        const roundButton = button(isDone ? '再練一回規則' : `開始 ${VERB_ROUND_SIZE} 題動詞練習`, () => startRound());
        const storyButton = button(`生活短文：${STORY_TOPICS[planStories()[0].topic]}`, () => openSide('stories'));
        return el('section.card', {}, el('h2', {}, '動詞變化'),
            el('p', {}, `第 ${stage} 關：${VERB_STAGES[stage - 1].name}`),
            isDone && el('p', {}, '今天這一回練完了，明天再來。'),
            !isDone && el('.rule-row', {}, el('span', {}, { habit: '要加強', fresh: '今天學', review: '今天複習' }[reason]), el('strong', {}, VERB_RULES[focus].name)),
            // An often-made mistake comes first, else the verbs are met in stories.
            reason === 'habit' ? [roundButton, storyButton] : [storyButton, roundButton], rooms);
    }

    // The same first step as on the card above.
    function startToday() {
        if (!getVerbsData().check) startCheck();
        else if (planVerbRound(vocab).reason === 'habit') startRound();
        else openSide('stories');
    }

    /* ---------- The course of a practice ---------- */

    // mode: 'check', 'round', 'story' or 'note'. phase: 'main', then for a missed question 'drill', and at the end 'retest'.
    function openGame(mode, questions, more = {}) {
        side = [];
        quizzes = {};
        // A phone shows only the sentences around a gap until the child asks for the whole story.
        game = { isWhole: window.innerWidth >= 700, mode, questions, index: 0, phase: 'main', step: 'ask', results: [], missed: [], retests: [], achieved: [], cleanLessons: 0, date: getLocalDateKey(), pointsBefore: getPointsSummary().byReason, ...more };
        startSessionLog({ mode: 'verbs', isReview: true, level: 'mixed', category: 'verbs', total: questions.length });
    }

    const show = (changes) => { Object.assign(game, changes); render(); window.scrollTo(0, 0); };
    const ask = (question, phase) => show({ question, phase, step: 'ask', typed: '', cause: '', slipped: false, answer: null });

    function startCheck() {
        openGame('check', planVerbCheck());
        ask(game.questions[0], 'main');
    }

    function startRound(group = '') {
        const plan = planVerbRound(vocab, { group });
        openGame('round', plan.questions, { plan });
        if (plan.example) show({ step: 'warm' });
        else ask(game.questions[0], 'main');
    }

    function startStories(first = '') {
        openGame('story', planStories(first).flatMap(makeStoryQuestions));
        show({ step: 'read', question: game.questions[0] });
    }

    function startOne(item) {
        openGame('note', [makeVerbQuestion(item.base, item.rule)]);
        ask(game.questions[0], 'main');
    }

    function leave(next = 'today') {
        closeSessionLog();
        scheduleAccountSync();
        game = null;
        side = [];
        openTab(next);
    }

    function submit(typed, isRight, cause) {
        const { mode, phase, question, slipped } = game;
        const isPick = phase === 'main' && !!question.pick;
        if (phase === 'main') logSessionAnswer(question.answer, { mode: 'verbs', correct: isRight });
        else touchSessionLog();
        const kind = phase === 'retest' ? 'retest' : { check: 'check', round: 'main', story: 'main', note: 'note' }[mode];
        const saved = phase !== 'drill' && recordVerbAnswer(question, { typed: isRight ? '' : typed, ok: isRight, kind, cause: isRight ? '' : cause, hinted: isPick || slipped || isFormSeen(question) });
        if (saved && (saved.learned || saved.fixed)) game.achieved.push({ rule: question.rule, learned: saved.learned });
        Object.assign(game, { typed: normalizeVerbAnswer(typed), cause, answer: saved && saved.answer });

        if (phase === 'main') {
            game.results[game.index] = isRight;
            if (!isRight) game.missed.push({ ...question, pick: false, typed: game.typed, cause });
            if (mode === 'check') { nextMain(); return; }
        }
        if (phase === 'retest') game.retests[game.retestAt] = isRight;
        if (isRight) {
            show({ step: 'right' });
            say(question.answer);
        } else if (phase === 'drill') {
            game.isDrillClean = false;
            show({ step: 'guide', guideAt: 0, hint: '' });
        } else show({ step: 'lesson', shown: 1 });
    }

    const canBeSlip = () => !!game && ['round', 'story'].includes(game.mode) && game.phase === 'main' && game.step === 'lesson' && !!game.typed && !game.slipped;

    // A slip of the finger is not a mistake: the answer is taken back and typed again, once per question.
    function retypeAfterSlip() {
        undoSessionAnswer();
        removeVerbAnswer(game.answer.ts);
        delete game.results[game.index];
        game.missed.pop();
        side = [];
        show({ step: 'ask', typed: '', cause: '', slipped: true });
    }

    // The mistakes of a story are asked again without it.
    const withoutStory = question => (question.story ? makeVerbQuestion(question.base, question.rule) : question);

    function nextMain() {
        const { story } = game.questions[game.index];
        game.index++;
        if (story && game.questions[game.index]?.story !== story) {
            saveVerbDay(game.date, { stories: [story] });
            show({ step: 'whole' });
        } else goOn();
    }

    function leaveStory() {
        const question = game.questions[game.index];
        if (question) show({ step: 'read', question, phase: 'main' });
        else goOn();
    }

    function goOn() {
        if (game.index < game.questions.length) ask(game.questions[game.index], 'main');
        else if (game.mode === 'note') leave('notes');
        else if (game.mode === 'check') finish(() => {
            saveVerbCheck(game.questions, game.results);
            // It has more questions than a round, so it is the verb practice of its day. The check itself
            // cannot tell: a sync keeps only the first one of two devices.
            saveVerbDay(game.date, { done: true });
        });
        else if (game.missed.length) {
            game.retestAt = 0;
            ask(withoutStory(game.missed[0]), 'retest');
        } else finish(() => saveVerbDay(game.date, { done: true }));
    }

    function finish(save) {
        save();
        finishSessionLog();
        syncAccount();
        show({ step: 'done' });
        if (!celebrateWeekGoal() && ['round', 'story'].includes(game.mode)) window.playConfetti?.();
    }

    function startDrill() {
        Object.assign(game, { drills: 0, isDrillClean: true, used: [game.question.base] });
        ask({ ...game.question, pick: false }, 'drill');
    }

    function next() {
        if (game.phase === 'main') { nextMain(); return; }
        if (game.phase === 'drill') {
            game.drills++;
            if (game.drills < DRILLS) {
                const similar = pickSimilarVerb(game.question.rule, [...game.questions.map(question => question.base), ...game.used]);
                game.used.push(similar.base);
                ask(similar, 'drill');
                return;
            }
            const { base, rule } = game.missed.at(-1);
            if (game.isDrillClean && game.mode !== 'note') {
                game.cleanLessons++;
                saveVerbDay(game.date, { clean: [`${base}|${rule}`] });
            }
            nextMain();
            return;
        }
        game.retestAt++;
        if (game.retestAt < game.missed.length) ask(withoutStory(game.missed[game.retestAt]), 'retest');
        else finish(() => saveVerbDay(game.date, { done: true }));
    }

    /* ---------- The screens of a practice ---------- */

    function heading() {
        const { mode, phase, index, questions, drills, retestAt, missed, results } = game;
        const text = phase === 'drill' && game.step !== 'whole' ? `再練同一條規則，第 ${drills + 1} 題，共 ${DRILLS} 題`
            : phase === 'retest' ? `最後再考，第 ${retestAt + 1} 題，共 ${missed.length} 題`
                : mode === 'note' ? '從筆記練習' : mode === 'story' ? `生活短文第 ${Math.min(game.step === 'whole' ? index : index + 1, questions.length)} 題，共 ${questions.length} 題` : `${mode === 'check' ? '小檢查' : '動詞變化'}第 ${index + 1} 題，共 ${questions.length} 題`;
        return [
            el('.row', {}, button('離開', () => leave(mode === 'note' ? 'notes' : 'today'), 'plain'), el('span', {}, text)),
            mode !== 'note' && el('.bar', { 'aria-hidden': 'true' }, questions.map((_, i) => el(`i${i in results ? (mode === 'check' ? '.good' : results[i] ? '.good' : '.bad') : i === index ? '.now' : ''}`)))
        ];
    }

    const verbName = question => el('p', {}, '動詞：', el('strong', { lang: 'en', style: 'font-size: 24px' }, question.base), `（${question.zh}）`);

    // Before the round: the rule that the day is about.
    function warmView() {
        const { focus, reason, habits, example } = game.plan;
        const rule = VERB_RULES[focus];
        const group = RULE_GROUPS[focus];
        return [
            el('.row', {}, button('離開', () => leave(), 'plain'), el('span', {}, '開始前先看')),
            el('h1', {}, `${{ habit: '你最近常錯', fresh: '今天學一條規則', review: '先複習一條規則' }[reason]}：${rule.name}`),
            el('.grid.cols', {},
                el('section.card', {}, el('p.soft', {}, `${VERB_FORMS[example.form]}，${example.base} 怎麼變`), stepList(getVerbSteps(example))),
                el('section.card', {}, el('h2', {}, '和很像的字比一比'), compareCard(example), el('h2', {}, '怎麼記住'), el('p', {}, explainVerbWhy(example, group).remember),
                    el('p.soft', {}, `今天 ${game.questions.length} 題裡，有 ${habits} 題練這條規則。`),
                    reason === 'habit' && button('為什麼我一直錯這個', () => openSide('why', group)))),
            button(`開始 ${game.questions.length} 題`, () => ask(game.questions[0], 'main'), 'primary')
        ];
    }

    function askView() {
        const { question, phase, slipped, mode } = game;
        if (phase === 'main' && question.pick) {
            return [heading(), el('.grid.cols', {},
                el('section.card', {}, el('p.soft', {}, '先選規則'), tiles([...question.base].map(letter => [letter, ''])), verbName(question), el('p', {}, `${VERB_FORMS[question.form]}，尾巴怎麼變？`)),
                el('section.card', {}, VERB_PICKS[question.form].map(option => button(option.label, () => submit('', option.rules.includes(question.rule), 'pick'), 'left'))))];
        }
        const isInStory = phase === 'main' && !!question.story;
        const check = () => {
            if (input.value.trim()) submit(input.value, isRightVerbForm(question, input.value), diagnoseVerb(question, input.value));
            else input.focus();
        };
        const input = wordInput('verb-answer', check);
        return [heading(), el('.grid.cols', {},
            isInStory ? el('section.card', {}, el('p.soft', {}, `${findStory(question.story).zh}：從前後的句子找時間`), passage(findStory(question.story), { current: question, isShort: !game.isWhole }), el('.pair', {}, button(game.isWhole ? '只看前後句' : '看整篇', () => { game.isWhole = !game.isWhole; render(); }), zhButton()))
                : el('section.card', {}, el('p.soft', {}, '先看黃色的地方，再改動詞'), sentence(question), verbName(question)),
            el('section.card', {}, isInStory && [sentence(question, false, false), verbName(question)], el('label', { for: 'verb-answer' }, slipped ? '沒關係，再打一次' : phase === 'retest' ? '這次沒有提示，打出變化後的動詞' : '打出變化後的動詞'),
                el('.answer', {}, input, button('檢查', check, 'primary')),
                button(mode === 'check' ? '我不會，下一題' : phase === 'main' ? '我不會，教我' : '我不會', () => submit('', false, 'none'))))];
    }

    const stepList = (steps, count = steps.length) => el('ol.steps', {}, steps.slice(0, count).map(([letters, text]) => el('li', {}, tiles(letters), el('p', {}, text))));

    function compareCard({ base, rule, answer }) {
        const [likeBase, likeAnswer, text] = VERB_RULES[rule].like;
        return [el('.pair', { lang: 'en' }, el('p.typed', {}, rule === 'plain' ? 'they' : base, el('br'), answer), el('p.typed', {}, rule === 'plain' ? 'he' : likeBase, el('br'), rule === 'plain' ? inflect(base, 's') : likeAnswer)), el('p', {}, text)];
    }

    // The time in Chinese with the English name of the tense, shown once the answer is known.
    const tenseLine = form => el('p', {}, el('strong', {}, '時間：'), VERB_TENSES[form].zh, ' ', el('span.tense', { lang: 'en' }, VERB_TENSES[form].en));

    // The four steps of a lesson: side by side, letter by letter, a similar verb, the sentence.
    function lessonView() {
        const { question, typed, cause, phase, shown } = game;
        const steps = getVerbSteps(question);
        const isRead = shown > steps.length;
        const group = getCauseGroup(cause, question.rule);
        const why = explainVerbWhy(question, group);
        const earlier = listVerbMistakes().filter(item => item.group === group && item.base !== question.base && item.typed).slice(0, 3);
        const isRetest = phase === 'retest';
        return [
            heading(),
            el('h1', {}, '我們一起看怎麼變'),
            el('.grid.cols', {},
                el('section.card', {},
                    typed ? el('.pair', {}, el('p.soft', {}, '你寫的'), el('p.soft', {}, '正確的')) : el('p.soft', {}, '正確的'),
                    typedPair({ typed, answer: question.answer }),
                    tip(el('strong', {}, `這次錯在：${VERB_CAUSES[cause]}`), earlier.length > 0 && [el('br'), '同樣的錯以前也有：', english(earlier.map(item => item.typed).join('、'))]),
                    tenseLine(question.form),
                    question.story ? el('p', {}, el('strong', {}, '線索：'), question.clue) : ['time', 'bare', 'subject'].includes(cause) && el('p', {}, explainForm(question)),
                    question.story ? passage(findStory(question.story), { current: question, isAnswered: true, isShort: true }) : sentence(question, true),
                    canBeSlip() && button('我只是按錯，重打一次', retypeAfterSlip)),
                el('section.card', {}, el('h2', {}, '一步一步變'), stepList(steps, shown),
                    !isRead && button(shown < steps.length ? '下一步' : '看完了，和像的字比一比', () => { game.shown++; render(); }, 'primary'))),
            isRead && [
                el('.grid.cols', {},
                    el('section.card', {}, el('h2', {}, '和很像的字比一比'), compareCard(question)),
                    el('section.card', {}, el('h2', {}, '放進句子聽'), sentence(question, true), button('聽句子', () => say(getVerbSentence(question)))),
                    el('section.card', {}, el('h2', {}, '為什麼會錯'), el('p', {}, why.why), button('看完整解說', () => openSide('why', group))),
                    el('section.card', {}, el('h2', {}, '怎麼記住'), el('p.strong', {}, why.remember), why.room && button('去小教室看規則', () => { family = Math.max(findVerbFamily(question.base), 0); openSide(why.room); }))),
                button(isRetest ? '我懂了，明天再考' : `我懂了，再練 ${DRILLS} 題`, isRetest ? next : startDrill, 'primary')
            ],
            el('p', { 'data-speech': true, role: 'status' })
        ];
    }

    // The same rule went wrong again: the child decides each step.
    function guideView() {
        const { question, guideAt, hint } = game;
        const guide = getVerbGuide(question);
        const open = guide[guideAt];
        const choose = (i) => {
            Object.assign(game, i === open[2] ? { guideAt: guideAt + 1, hint: '' } : { hint: open[3] });
            render();
        };
        return [
            heading(),
            el('h1', {}, '這次換你帶路'),
            el('section.card', {}, sentence(question), tiles([...question.base].map(letter => [letter, ''])),
                el('ol.steps', {}, guide.slice(0, guideAt).map(([text, options, right]) => el('li', {}, el('p', {}, `${text} `, el('strong', {}, options[right])))),
                    open && el('li', {}, el('p', {}, el('strong', {}, open[0])), el('.pair', {}, open[1].map((option, i) => button(option, () => choose(i)))))),
                hint && el('p.tip', { role: 'status' }, hint),
                !open && button('每一步都對了，自己打一次', () => ask(question, 'drill'), 'primary'))
        ];
    }

    const rightView = () => [
        heading(),
        el('h1', { role: 'status' }, '答對了'),
        el('section.card', {}, el('p.typed.right', { lang: 'en' }, `${game.question.base} → ${game.question.answer}`), tenseLine(game.question.form), game.question.story && el('p', {}, game.question.clue), !(game.question.story && ['ing', 'ed'].includes(game.question.rule)) && el('p', {}, praiseVerb(game.question)), sentence(game.question, true),
            el('.pair', {}, button('聽動詞', () => say(game.question.answer)), button('聽句子', () => say(getVerbSentence(game.question))))),
        button('下一題', next, 'primary'),
        el('p', { 'data-speech': true, role: 'status' })
    ];

    // Before the gaps: read, and find out when it happens.
    function readView() {
        const story = findStory(game.question.story);
        const times = story.times.map(([text, right, explanation]) => [text, STORY_TIMES, right, explanation]);
        const isReady = (quizzes[`time${story.id}`]?.at || 0) >= times.length;
        return [heading(), el('h1', {}, story.zh),
            el('.grid.cols', {},
                el('section.card', {}, el('p.soft', {}, '先讀一次。括號裡是還沒有變化的動詞。故事中間會換時間，要小心。'), passage(story), zhButton()),
                el('section.card', {}, el('h2', {}, '先找時間'), quiz(`time${story.id}`, times))),
            isReady && button('開始填動詞', () => ask(game.question, 'main'), 'primary')];
    }

    function playStory(story) {
        const sentences = listStorySentences(story);
        const { index } = game;
        const play = (at) => {
            const isOpen = game?.step === 'whole' && game.index === index;
            if (isOpen && sentences[at]) say(sentences[at], false, () => play(at + 1));
        };
        play(0);
    }

    function wholeView() {
        const story = findStory(game.questions[game.index - 1].story);
        const [text, options, right, explanation] = story.ask;
        return [heading(), el('h1', {}, `讀完了：${story.zh}`),
            el('.grid.cols', {},
                el('section.card', {}, passage(story, { isDone: true }), el('.pair', {}, button('聽整個故事', () => playStory(story)), zhButton())),
                el('section.card', {}, el('h2', {}, '讀懂了嗎？'), quiz(`ask${story.id}`, [[text, options, right, explanation]]), el('p.soft', {}, '這一題不算分。'))),
            (quizzes[`ask${story.id}`]?.at || 0) > 0 && button(game.index < game.questions.length ? '下一篇' : game.missed.length ? '最後再考錯過的動詞' : '完成', leaveStory, 'primary'),
            el('p', { 'data-speech': true, role: 'status' })];
    }

    function checkedView() {
        const data = getVerbsData();
        const stage = getVerbStage(data);
        return [
            el('h1', {}, '小檢查做完了'),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '從哪裡開始'), VERB_CHECK.map(part => el('.rule-row', {},
                    el('span', {}, `第 ${part.stage} 關：${VERB_STAGES[part.stage - 1].name}`), el('strong', {}, `${data.check.right[part.stage]} / ${part.rules.length}`),
                    el('strong', {}, part.stage < stage ? '已會，跳過' : part.stage === stage ? '從這裡開始' : '之後再學'))),
                    el('p.soft', {}, '跳過的關卡，之後還是會偶爾抽考。答錯了，就會回來教。')),
                game.missed.length > 0 && el('section.card', {}, el('h2', {}, '這次還不會的'), mistakeList(game.missed), el('p.soft', {}, '左邊是你寫的，右邊是正確的。只有一個字的，是正確答案。'))),
            button(`開始 ${VERB_ROUND_SIZE} 題動詞練習`, () => startRound(), 'primary'),
            button('回到今天', () => leave())
        ];
    }

    function doneView() {
        const { mode, results, missed, retests, achieved, pointsBefore, questions } = game;
        if (mode === 'check') return checkedView();
        const right = results.filter(Boolean).length;
        const rules = [...new Set((missed.length ? missed : mode === 'story' ? questions : questions.filter(question => question.rule === game.plan.focus)).map(question => question.rule))];
        return [
            el('h1', {}, right === questions.length ? `${right} 題全部第一次就答對` : '這一回練完了'),
            kiwiLane(),
            pointsEarnedCard(pointsBefore, '今天的動詞點數已經拿過了。多練還是會記在紀錄裡。'),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '這一回'), row('第一次就答對', `${right} / ${questions.length}`),
                    missed.length > 0 && row('看完教學，最後再考答對', `${retests.filter(Boolean).length} / ${missed.length}`),
                    achieved.map(({ rule, learned }) => tip(el('strong', {}, learned ? '學會一條規則：' : '改掉一個常犯的錯：'), VERB_RULES[rule].name))),
                el('section.card', {}, el('h2', {}, missed.length ? '之後會再考的規則' : '今天練的規則'),
                    rules.map(rule => el('.rule-row', {}, el('span', {}, VERB_RULES[rule].name), el('strong', { lang: 'en' }, VERB_RULES[rule].example))))),
            button('回到今天', () => leave(), 'primary'),
            button('看我的筆記', () => leave('notes'))
        ];
    }

    const STEPS = { warm: warmView, read: readView, ask: askView, whole: wholeView, lesson: lessonView, guide: guideView, right: rightView, done: doneView };

    // Whatever explains an answer also shows it. A later answer to the same question is not remembered then.
    function markShown() {
        const { step, question, plan, missed, phase, mode } = game;
        const rules = { warm: () => [plan.example], lesson: () => [question], guide: () => [question], right: () => [question], done: () => missed }[step]?.() || [];
        const compared = ['warm', 'lesson'].includes(step) ? rules.map(item => [VERB_RULES[item.rule].like, explainVerbWhy(item, step === 'warm' ? RULE_GROUPS[item.rule] : getCauseGroup(game.cause, item.rule)).remember]) : [];
        if (step === 'read') {
            const story = findStory(question.story);
            markVerbsSeen({ words: makeStoryQuestions(story).map(({ base }) => base), text: story.lines.map(([text]) => text.replace(/\{[^}]+\}/g, '')).join(' ') });
        }
        markVerbsSeen({ forms: rules, words: step === 'ask' && (phase === 'drill' || mode === 'check') ? [question.base] : [], text: JSON.stringify(compared) });
    }

    function gameView() {
        if (side.length) return sideView();
        markShown();
        return STEPS[game.step]();
    }

    /* ---------- Classrooms and explanations ---------- */

    function openSide(page, arg = '') {
        side.push({ page, arg, scroll: window.scrollY });
        delete quizzes[`${page}${arg}`];
        if (game || side.length > 1) { render(); window.scrollTo(0, 0); }
        else openTab('verbinfo');
    }

    function closeSide() {
        const { scroll } = side.pop() || {};
        if (game || side.length) { render(); window.scrollTo(0, scroll); }
        else openTab(sideFrom);
    }

    const sideHeading = title => el('.row', {}, el('h1', {}, title), button('返回', closeSide, 'plain'));
    const speech = () => el('p', { 'data-speech': true, role: 'status' });

    const causeButtons = groups => groups.map(({ group, misses }) => menuButton(VERB_WHY[group].title, `${misses} 次，看原因`, () => openSide('why', group)));

    function roomsPage() {
        const groups = groupVerbMistakes();
        return [sideHeading('動詞小教室'),
            el('section.card', {}, Object.entries(VERB_ROOMS).map(([page, [title, text]]) => menuButton(title, text, () => openSide(page)))),
            el('section.card', {}, el('h2', {}, '時間的英文名稱'), [['s', 'She helps.'], ['ing', 'She is helping.'], ['past', 'She helped.']].map(([form, example]) =>
                el('.tense-row', {}, el('span', {}, VERB_TENSES[form].zh), el('span.tense', { lang: 'en' }, VERB_TENSES[form].en), el('span.soft', { lang: 'en' }, example)))),
            groups.length > 0 && el('section.card', {}, el('h2', {}, '我錯過的地方'), causeButtons(groups))];
    }

    function vowelsPage() {
        const past = inflect(sample, 'past');
        return [sideHeading('a e i o u 小教室'),
            el('p', {}, 'a、e、i、o、u 是', el('strong', {}, '母音'), '，其他字母是', el('strong', {}, '子音'), '。動詞的尾巴怎麼變，常常要看母音。'),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '1. 每個母音有短音和長音'),
                    VOWEL_PAIRS.map(([vowel, ...pair]) => el('.vowel', {}, el('b', { lang: 'en' }, vowel), pair.map(([word, sound], i) =>
                        el('button', { type: 'button', onclick: () => say(word) }, el('strong', { lang: 'en' }, word), `${i ? '長音' : '短音'} [${sound}]`)))),
                    el('p', {}, '右邊的字最後多了一個 e。這個 e 自己不出聲，它讓前面的母音唸長音。'),
                    el('p.soft', {}, '按一下就會唸。也有例外，例如 give、have、come，要用聽的。')),
                el('section.card', {}, el('h2', {}, '2. 為什麼要寫兩次'),
                    el('.halves', {},
                        el('div', {}, tiles([['h'], ['o', 'look'], ['p'], ['p', 'new'], ['e', 'new'], ['d', 'new']]), el('strong', { lang: 'en' }, 'hop → hopped'), el('span', {}, '短音。兩個 p 保住短音。')),
                        el('div', {}, tiles([['h'], ['o', 'look'], ['p'], ['e'], ['d', 'new']]), el('strong', { lang: 'en' }, 'hope → hoped'), el('span', {}, '長音。只加 d。'))),
                    el('p', {}, '如果 hop 只寫一個 p，就會變成 hoped，那是「希望」的過去式。'),
                    el('.pair', {}, button('聽 hopped', () => say('hopped')), button('聽 hoped', () => say('hoped'))))),
            el('section.card', {}, el('h2', {}, '3. 選一個動詞，看尾巴怎麼決定'),
                el('.chips', { lang: 'en', role: 'group', 'aria-label': '動詞' }, ENDING_SAMPLES.map(base => el('button', { type: 'button', 'aria-pressed': String(base === sample), onclick: () => { sample = base; render(); } }, base))),
                tiles([...sample].map(letter => [letter, isVowel(letter) ? 'look' : 'consonant'])),
                el('p.soft', {}, '黃色是母音，藍色是子音。y 在字尾時另外看。'), el('p', {}, explainPastEnding(sample)), el('p.strong', { lang: 'en' }, `${sample} → ${past}`)),
            el('section.card', {}, el('h2', {}, '4. 寫過去式（past simple），只要問三個問題'),
                el('ol.numbered', {}, el('li', {}, '最後是 e 嗎？只加 d。'), el('li', {}, '最後是 y 嗎？看左邊一個。子音就變 i，母音不變。'), el('li', {}, '最後三個是「子音、母音、子音」，又唸短音嗎？尾巴寫兩次。')),
                el('p', {}, '三個都不是，就直接加 ed。'), el('p.soft', {}, 'w、x、y 不寫兩次。比較長的字，重音不在最後面，也不寫兩次，例如 visit → visited。不規則動詞要另外記。')),
            sources('vowels'), speech()];
    }

    function changePage() {
        const { name, sounds, changed, verbs, how, remember, quiz: question } = VERB_FAMILIES[family];
        const form = (word, i) => {
            const at = changed[i] ? word.lastIndexOf(changed[i]) : -1;
            return el('button', { type: 'button', lang: 'en', onclick: () => say(word) },
                at < 0 ? word : [word.slice(0, at), el('mark', {}, changed[i]), word.slice(at + changed[i].length)], el('i', {}, sounds[i] && `[${sounds[i]}]`));
        };
        return [sideHeading('變音教室'),
            el('p', {}, '有些動詞不加 ed，而是', el('strong', {}, '換掉中間的聲音'), '。變法相同的字住在同一個家族。'),
            el('.chips', { role: 'group', 'aria-label': '家族' }, VERB_FAMILIES.map((item, i) => el('button', { type: 'button', 'aria-pressed': String(i === family), onclick: () => { family = i; delete quizzes.change; render(); } }, item.name))),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, name), el('.triple', {}, [['原形', 'base form'], ['過去式', 'past simple'], ['過去分詞', 'past participle']].map(([zh, en]) => el('span.soft', {}, zh, el('br'), el('span', { lang: 'en' }, en))), verbs.map(forms => forms.map(form))),
                    el('p.soft', {}, '按一下就會唸。黃色是會變的地方。')),
                el('section.card', {}, el('h2', {}, '聲音怎麼變'), el('p', {}, how), tip(el('strong', {}, '記法：'), remember), quiz('change', [question]))),
            sources('change'), speech()];
    }

    const soundsPage = () => [sideHeading('字尾的聲音'),
        el('p', {}, '把手放在喉嚨上。會震動的是', el('strong', {}, '有聲'), '，例如 [v]。不震動的是', el('strong', {}, '無聲'), '，例如 [f]。'),
        el('.grid.cols', {}, ENDING_SOUNDS.map(([ending, rows]) => el('section.card', {}, el('h2', {}, `${ending} 的三種唸法`), rows.map(([sound, when, words]) => [
            el('.rule-row', {}, el('span', {}, when), el('strong', {}, `[${sound}]`)), el('.chips', { lang: 'en' }, words.map(word => button(word, () => say(word))))])))),
        quiz('sounds', ENDING_QUIZ), sources('sounds'), speech()];

    // Why one kind of mistake keeps coming back, always in the same five steps.
    function whyPage(group) {
        const why = VERB_WHY[group];
        const items = listVerbMistakes().filter(item => item.group === group);
        const misses = sumMisses(items);
        return [sideHeading(misses > 1 ? '為什麼我一直錯這個' : '這種錯是怎麼來的'), el('p.strong', {}, why.title),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '1. 找出共同點'),
                    items.length > 0 ? [el('p', {}, items.length > 1 ? `你錯了 ${misses} 次，把它們排在一起看：` : misses > 1 ? `這個字你錯了 ${misses} 次。` : '只錯 1 次，可能只是一時沒注意。'), mistakeList(items.slice(0, 6))] : el('p', {}, '你沒有這種錯。先看看它長什麼樣子。'),
                    el('p', {}, el('strong', {}, why.same))),
                el('section.card', {}, el('h2', {}, '2. 找出原因'), el('p.soft', {}, '你可能在想'), el('p.strong', {}, `「${why.thought}」`), el('p', {}, why.why)),
                el('section.card', {}, el('h2', {}, '3. 學會分辨'), el('.halves', {}, why.tell.map(([title, lines]) => el('div', {}, el('strong', {}, title), lines.map(line => el('span', {}, line))))),
                    why.room && button('去小教室看規則', () => openSide(why.room))),
                el('section.card', {}, el('h2', {}, '4. 記住它'), el('p.tip.strong', {}, why.remember), el('p', {}, '寫之前先說一次，再動筆。'))),
            el('section.card', {}, el('h2', {}, '5. 檢查真的會分辨'), quiz(`why${group}`, why.quiz)),
            !game && getVerbsData().check && button(`針對這個錯練 ${VERB_ROUND_SIZE} 題`, () => startRound(group), 'primary'),
            sources('why')];
    }

    function storiesPage() {
        const data = getVerbsData();
        const plan = planStories();
        return [sideHeading('生活短文'),
            el('p', {}, '先讀故事，找出是什麼時候的事，再把動詞寫對。'),
            button(`開始今天的短文：${plan.map(({ zh }) => zh).join('、')}`, () => startStories(), 'primary'),
            Object.entries(STORY_TOPICS).map(([topic, name]) => el('section.card', {}, el('h2', {}, name), VERB_STORIES.filter(story => story.topic === topic).map(({ id, zh }) => {
                const date = getStoryDate(id, data);
                return menuButton(zh, date ? `${shortDate(date)} 練過` : '還沒練', () => startStories(id));
            }))), el('p.soft', {}, '一天練一篇，每篇 8 個空格。也可以自己選。')];
    }

    const PAGES = { stories: storiesPage, rooms: roomsPage, vowels: vowelsPage, change: changePage, sounds: soundsPage, why: whyPage };
    // The fixed texts of the pages that show verbs with their endings.
    const PAGE_TEXTS = {
        vowels: () => [VOWEL_PAIRS, ENDING_SAMPLES, ENDING_SAMPLES.map(base => inflect(base, 'past')), 'hopped hoped visited'],
        change: () => VERB_FAMILIES[family],
        sounds: () => [ENDING_SOUNDS, ENDING_QUIZ],
        why: group => VERB_WHY[group]
    };

    function sideView() {
        if (!side.length) return roomsPage();
        const { page, arg } = side.at(-1);
        markVerbsSeen({ forms: page === 'why' ? listVerbMistakes().filter(item => item.group === arg).slice(0, 6) : [], text: JSON.stringify(PAGE_TEXTS[page]?.(arg) || '') });
        return PAGES[page](arg);
    }

    /* ---------- 筆記 and 紀錄 ---------- */

    function notes() {
        const all = listVerbMistakes();
        const isOpen = ({ base, rule }) => all.some(item => !item.corrected && item.base === base && item.rule === rule);
        const corrected = all.filter((item, i) => item.corrected && !isOpen(item) && all.findIndex(({ base, rule }) => base === item.base && rule === item.rule) === i);
        const groups = groupVerbMistakes();
        return [
            all.length === 0 && el('.card', {}, el('p', {}, '還沒有動詞的錯誤。練習時答錯的動詞，會自動記到這裡。')),
            groups.length > 0 && el('p', {}, '同一種錯放在一起，先弄懂原因，再練。'),
            el('.grid.cols', {}, groups.map(({ group, items, misses }) => el('article.card', {},
                el('.row', {}, el('h2', {}, VERB_WHY[group].title), el('strong', {}, `${misses} 次`)),
                mistakeList(items.slice(0, 6)), items.length > 6 && el('p.soft', {}, `還有 ${items.length - 6} 個。`),
                el('p', {}, VERB_WHY[group].same), tip(el('strong', {}, '記法：'), VERB_WHY[group].remember),
                button('為什麼會錯，怎麼分辨', () => openSide('why', group), 'primary'),
                button(`馬上練 ${items[0].base}`, () => startOne(items[0]))))),
            corrected.length > 0 && el('section.card', {}, el('h2', {}, `已經改好的 ${corrected.length} 個`), el('p', { lang: 'en' }, corrected.map((item, i) => [i > 0 && '、', el('span', { style: 'white-space: nowrap' }, `${item.base} → ${item.answer}`)]))),
            all.length > 0 && el('p.soft', {}, '隔天以後，當天還沒看過答案就第一次答對，就會移到「已經改好的」。')
        ];
    }

    const notesSwitch = (kind, choose) => (listVerbMistakes().length > 0 || kind === 'verb') && choices('.two', '筆記的種類', [['word', '單字'], ['verb', '動詞']], kind, choose);

    const describeRule = ({ count, isHabit, isLearned }) => (!count ? '還沒開始' : isHabit ? '常犯的錯' : isLearned ? '學會了' : '練習中');

    function progressView() {
        const data = getVerbsData();
        const thisWeek = getWeekStart(getLocalDateKey());
        const weeks = [21, 14, 7, 0].map(days => addDays(thisWeek, -days)).map(start => ({ start, ...getVerbWeekScore(start, data) }));
        const groups = groupVerbMistakes();
        const irregular = listIrregularLearned(data);
        const irregularTotal = listVerbsOfRule('irr').length;
        return [
            el('.row', {}, el('h1', {}, '動詞變化紀錄'), button('回紀錄', () => openTab('progress'), 'plain')),
            el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '規則地圖'), VERB_STAGES.map(({ stage, name, rules }) => [
                    el('p', {}, el('strong', {}, `第 ${stage} 關：${name}`), isStageSkipped(stage, data) && '（小檢查全對，跳過）'),
                    rules.map(rule => getRuleState(rule, data)).map(state => el('.rule-row', {}, el('span', {}, VERB_RULES[state.rule].name),
                        el('strong', {}, state.score === null ? describeRule(state) : `${state.score}%，${describeRule(state)}`),
                        state.score !== null && el(`.meter${state.score < 60 ? '.low' : ''}`, { 'aria-hidden': 'true' }, el('i', { style: `width: ${state.score}%` }))))]),
                    el('p.soft', {}, `百分比是最近 ${VERB_RECENT} 題第一次就答對的比率，滿 ${VERB_SCORED_FROM} 題才顯示。${VERB_LEARNED.verbs} 個不同的動詞、分 ${VERB_LEARNED.days} 天都答對，就算學會。不規則動詞要每一個都分 ${VERB_LEARNED.days} 天答對。`)),
                el('.grid', {}, el('section.card', {}, el('h2', {}, '每週第一次就答對'),
                    weeks.some(week => week.total)
                        ? el('.chart', {}, weeks.map(({ start, total, correct }) => el('.week', {}, el('strong', {}, total ? `${Math.round(correct / total * 100)}%` : '–'),
                            el('span.plot', { 'aria-hidden': 'true' }, total > 0 && el('i', { style: `height: ${correct / total * 100}%` })),
                            el('span', {}, start === thisWeek ? '本週' : `${shortDate(start)} 起`), el('span.soft', {}, total ? `${correct} / ${total} 題` : '沒有資料'))))
                        : el('p', {}, '練完動詞，這裡就會有資料。')),
                el('section.card', {}, el('h2', {}, '常用不規則動詞'), row('分 3 天都答對', `${irregular.length} / ${irregularTotal}`),
                    el('.meter', { 'aria-hidden': 'true' }, el('i', { style: `width: ${irregular.length / irregularTotal * 100}%` })), irregular.length > 0 && el('p', { lang: 'en' }, irregular.map(base => `${base} → ${IRREGULAR_PAST[base]}`).join('、'))),
                groups.length > 0 && el('section.card', {}, el('h2', {}, '常犯的錯'), causeButtons(groups.slice(0, 3)))))
        ];
    }

    const progressCard = () => el('section.card', {}, el('h2', {}, '動詞變化'), menuButton('看規則地圖和常犯的錯', '›', () => openTab('verbprogress')));

    return {
        views: { verbs: gameView, verbinfo: sideView, verbprogress: progressView },
        isPlaying: () => !!game, isTyping: () => !!game && !side.length && game.step === 'ask' && !(game.phase === 'main' && game.question.pick),
        canBeSlip, todayCard, startToday, progressCard, notes, notesSwitch,
        // today.js calls this when a page opens from the menu.
        tabOpened: (next, previous) => { if (next !== 'verbinfo') side = []; else if (previous !== 'verbinfo') sideFrom = previous; }
    };
}
