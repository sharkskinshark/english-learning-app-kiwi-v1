// 日常生活: the records of the stories in routinestories.js. What was practised, which words
// went wrong and which steps of the real day were ticked off. routineviews.js draws the screens.
const ROUTINES_KEY = 'englishAppRoutines'; // { days: { date: { parts: ['morning:order'], seen: [word], ticks: { 'morning:teeth': [1, ts] } } }, answers: { word: [answer] } }
// answer: { ts, part: 'gaps' | 'spelling', right }. Only the first try of a question is kept.
const ROUTINE_ANSWER_LIMIT = 60; // per word
const ROUTINE_PARTS = ['order', 'gaps', 'spelling'];
const ROUTINE_GAPS = 8;
const ROUTINE_SPELLINGS = 6;

function getRoutineData() {
    const { days = {}, answers = {} } = readStoredObject(ROUTINES_KEY);
    return { days, answers };
}

function mergeRoutineData(localValue, remoteValue) {
    const merged = { days: {}, answers: {} };
    [remoteValue, localValue].forEach((data) => {
        Object.entries(data?.days || {}).forEach(([date, { parts = [], seen = [], ticks = {} }]) => {
            const day = merged.days[date] ||= { parts: [], seen: [], ticks: {} };
            day.seen = [...new Set([...day.seen, ...seen])].sort();
            day.parts = [...new Set([...day.parts, ...parts])].sort();
            // A tick can be taken off again, so the later change wins.
            Object.entries(ticks).forEach(([step, tick]) => {
                if (!day.ticks[step] || tick[1] > day.ticks[step][1]) day.ticks[step] = tick;
            });
        });
        Object.entries(data?.answers || {}).forEach(([word, answers]) => {
            const byTime = new Map([...(merged.answers[word] || []), ...answers].map(answer => [`${answer.ts}:${answer.part}`, answer]));
            merged.answers[word] = [...byTime.values()].sort((a, b) => a.ts - b.ts).slice(-ROUTINE_ANSWER_LIMIT);
        });
    });
    addUnsavedParts(merged);
    return merged;
}

// Until this fix a practice was saved only by the button after its last question. Whoever left
// there lost it. The answers were kept, so a finished practice of those days can be added.
const PARTS_SAVED_LATE_UNTIL = new Date(2026, 11, 30).getTime();

function addUnsavedParts({ days, answers }) {
    const listAnswered = (part, date) => Object.keys(answers).filter(word => answers[word].some(answer => answer.part === part
        && answer.ts < PARTS_SAVED_LATE_UNTIL && getLocalDateKey(new Date(answer.ts)) === date));
    Object.entries(days).filter(([date]) => new Date(`${date}T00:00`).getTime() < PARTS_SAVED_LATE_UNTIL).forEach(([date, day]) => {
        ROUTINE_STORIES.forEach((story) => {
            const has = part => day.parts.includes(`${story.id}:${part}`);
            const isAnswered = (part, count) => listAnswered(part, date).filter(word => listRoutineWordsOf(story).includes(word)).length >= count;
            if (has('order') && !has('gaps') && isAnswered('gaps', ROUTINE_GAPS)) day.parts = [...day.parts, `${story.id}:gaps`].sort();
            if (has('order') && has('gaps') && !has('spelling') && isAnswered('spelling', ROUTINE_SPELLINGS)) day.parts = [...day.parts, `${story.id}:spelling`].sort();
        });
    });
}

const saveRoutines = changes => writeStoredObject(ROUTINES_KEY, mergeRoutineData(changes, getRoutineData()));

/* ---------- Words ---------- */

const listPanelWords = panel => panel.lines.flatMap(([line]) => splitRoutineLine(line)).map(part => part.word).filter(Boolean);
const listRoutineWordsOf = story => [...new Set(story.panels.flatMap(listPanelWords))];

// A word that is also in vocab.json keeps the meaning and the picture that it has there.
function findRoutineWord(word, vocabWord) {
    const entry = Object.hasOwn(ROUTINE_WORDS, word) ? ROUTINE_WORDS[word] : null;
    if (!entry) return vocabWord;
    const { zh, syllables, not, meaning, emoji, picture, isEveryday, note } = entry;
    return { word, meaning, emoji, picture, ...vocabWord, zh, syllables, not, isEveryday, note };
}

// Words that a story has shown today: spelling them in 今天 right after would prove nothing.
const getRoutineWordsOn = date => getRoutineData().days[date]?.seen || [];

function markRoutineWordsSeen(words, date = getLocalDateKey()) {
    const seen = getRoutineWordsOn(date);
    if (words.some(word => !seen.includes(word))) saveRoutines({ days: { [date]: { seen: words } } });
}

/* ---------- Today's practice ---------- */

const hasRoutinePart = (storyId, part, date = getLocalDateKey()) => !!getRoutineData().days[date]?.parts.includes(`${storyId}:${part}`);
const getNextRoutinePart = (storyId, date = getLocalDateKey()) => ROUTINE_PARTS.find(part => !hasRoutinePart(storyId, part, date)) || '';
const finishRoutinePart = (storyId, part, date) => saveRoutines({ days: { [date]: { parts: [`${storyId}:${part}`] } } });

// The must-do stories of Monday to Friday, in this order. Any of them counts on any school day,
// so a new order changes no points of the past. The other stories count at weekends.
const SCHOOL_DAY_STORIES = ['morning', 'class', 'pack', 'home', 'bed'];

function getDayOfWeek(date) {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year, month - 1, day).getDay();
}

// Monday to Friday. Holidays are not known here.
const isSchoolDay = (date = getLocalDateKey()) => getDayOfWeek(date) % 6 !== 0;
const isStoryOfDay = ({ id }, date = getLocalDateKey()) => !isSchoolDay(date) || SCHOOL_DAY_STORIES.includes(id);

// One story a day: the one that is under way today, or else the one of the weekday. At weekends
// it is the one that was not finished for the longest time.
function getRoutineStoryOfDay(date = getLocalDateKey()) {
    const { days } = getRoutineData();
    const stories = ROUTINE_STORIES.filter(story => isStoryOfDay(story, date));
    const isDone = (story, day) => ROUTINE_PARTS.every(part => days[day].parts.includes(`${story.id}:${part}`));
    const started = stories.filter(({ id }) => days[date]?.parts.some(part => part.startsWith(`${id}:`)));
    if (started.length) return started.find(story => !isDone(story, date)) || started[0];
    if (isSchoolDay(date)) return stories.find(({ id }) => id === SCHOOL_DAY_STORIES[getDayOfWeek(date) - 1]);
    const lastDone = story => Object.keys(days).filter(day => isDone(story, day)).sort().at(-1) || '';
    return [...stories].sort((a, b) => (lastDone(a) < lastDone(b) ? -1 : lastDone(a) > lastDone(b) ? 1 : 0))[0];
}

const isRoutineDay = ({ parts = [] }, stories = ROUTINE_STORIES) => stories.some(({ id }) => ROUTINE_PARTS.every(part => parts.includes(`${id}:${part}`)));

// The story that was begun today and is not finished, while no other one is: { story, left }.
function getRoutineUnderWay(date = getLocalDateKey()) {
    const day = getRoutineData().days[date];
    const stories = ROUTINE_STORIES.filter(story => isStoryOfDay(story, date));
    if (!day || isRoutineDay(day, stories)) return null;
    const listLeft = ({ id }) => ROUTINE_PARTS.filter(part => !day.parts.includes(`${id}:${part}`));
    const [story] = stories.filter(each => listLeft(each).length < ROUTINE_PARTS.length).sort((a, b) => listLeft(a).length - listLeft(b).length);
    return story ? { story, left: listLeft(story) } : null;
}
const ROUTINE_PART_LABELS = { order: '排順序', gaps: '填單字', spelling: '拼單字' };
const describeRoutineLeft = ({ story, left }) => `${story.zh}還差：${left.map(part => ROUTINE_PART_LABELS[part]).join('、')}`;

// Words that went wrong last time come first, then those that were not asked for the longest time.
function sortByNeed(words, part) {
    const { answers } = getRoutineData();
    const last = word => (answers[word] || []).filter(answer => answer.part === part).at(-1);
    const wasWrong = word => (last(word)?.right === false ? 1 : 0);
    return shuffled(words).sort((a, b) => wasWrong(b) - wasWrong(a) || (last(a)?.ts || 0) - (last(b)?.ts || 0));
}

// One gap in a sentence, in the order of the story.
function planRoutineGaps(story) {
    const lines = story.panels.flatMap(panel => panel.lines.map(line => ({ panel, line, words: splitRoutineLine(line[0]).filter(part => part.word) })));
    const gaps = [];
    sortByNeed(listRoutineWordsOf(story), 'gaps').forEach((word) => {
        if (gaps.length === ROUTINE_GAPS) return;
        const at = lines.findIndex(({ words }, i) => words.some(part => part.word === word) && !gaps.some(gap => gap.at === i));
        if (at < 0) return;
        const { text } = lines[at].words.find(part => part.word === word);
        gaps.push({ at, word, text, panel: lines[at].panel, line: lines[at].line, choices: shuffled([text, ...ROUTINE_WORDS[word].not]) });
    });
    return gaps.sort((a, b) => a.at - b.at);
}

const planRoutineSpelling = story => sortByNeed(listRoutineWordsOf(story), 'spelling').slice(0, ROUTINE_SPELLINGS);

function recordRoutineAnswer(word, part, right) {
    logSessionAnswer(word, { mode: 'routine', correct: right });
    saveRoutines({ answers: { [word]: [{ ts: Date.now(), part, right }] } });
}

// The word was in the story a moment ago, so a right answer proves no recall and stays out of the
// reviews. A wrong one puts the word into 筆記 and brings it back tomorrow.
function recordRoutineSpelling(item, typed, right, questionKey) {
    recordRoutineAnswer(item.word, 'spelling', right);
    if (right) return;
    saveForReview(item, false, { mode: 'spelling', phase: 'review', fromRoutine: true, typedAnswer: typed, questionKey });
    if (typed) {
        const cause = suggestMistakeCause(item.word, typed);
        if (cause) saveMistakeCause(item.word, cause, cause);
    }
}

// The must-do story of a school day: the one that was finished, or else the one that is planned.
function getSchoolDayStory(date) {
    const day = getRoutineData().days[date] || {};
    const stories = SCHOOL_DAY_STORIES.map(id => ROUTINE_STORIES.find(story => story.id === id));
    return stories.find(story => isRoutineDay(day, [story])) || stories[getDayOfWeek(date) - 1];
}

/* ---------- Steps of the real day ---------- */

const isTicked = (storyId, step, date = getLocalDateKey()) => !!getRoutineData().days[date]?.ticks[`${storyId}:${step}`]?.[0];

function tickRoutineStep(storyId, step, isDone, date) {
    if (saveRoutines({ days: { [date]: { ticks: { [`${storyId}:${step}`]: [isDone ? 1 : 0, Date.now()] } } } })) scheduleAccountSync();
}

const countTicks = (story, date = getLocalDateKey()) => story.steps.filter(([step]) => isTicked(story.id, step, date)).length;

// Monday to Friday of this week. On a weekend, of the week that has just ended.
function getRoutineWeek(today = getLocalDateKey()) {
    const [year, month, day] = today.split('-').map(Number);
    const monday = addDays(today, -((new Date(year, month - 1, day).getDay() + 6) % 7));
    return ['一', '二', '三', '四', '五'].map((name, i) => ({ name, date: addDays(monday, i) }));
}
