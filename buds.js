// 每日 Spelling Buds: a word with some letters missing, filled in one letter at a time.
// This file keeps the records and works out how well each word is known, the Saturday
// report and the flashcards. budsviews.js draws the screens.
const BUDS_KEY = 'englishAppBuds'; // { plays: { word: [play] }, days: { date: { done, clean: [word] } }, cardWeeks: { saturday: date }, seenWeek }
// play: { ts, stage, blanks: how many, wrong: { position: 'letters tried' }, area?, open? }
// open: { places, keys, found } while the word is not finished. It is saved from the moment the
// word is on screen, so its guesses are synced and count in the reports even if it never is.
const BUDS_PLAY_LIMIT = 100; // per word, and a word comes at most once a day
const BUDS_ROUND_SIZE = 8;
const BUDS_WEAK_WORDS = 5;
const BUDS_NOTEBOOK_WORDS = 3;
const BUDS_MIN_LETTERS = 4;
const BUDS_KEYS = 12;
const BUDS_RECENT_PLAYS = 3;
const BUDS_KNOWN_SCORE = 80;
const BUDS_WEAK_SCORE = 50;
const BUDS_LAST_STAGE = 3;
const CARD_LIMIT = 15;
// Words of the learner's cram school have an area of their own. It opens once vocab.json
// has a "winwin" level in the usual form: { topic: [{ word, meaning, emoji }] }.
const WIN_WIN_LEVEL = 'winwin';

const isLetter = char => /[a-z]/i.test(char);
const dayOf = ts => getLocalDateKey(new Date(ts));

function getBudsData() {
    const { plays = {}, days = {}, cardWeeks = {}, seenWeek = '' } = readStoredObject(BUDS_KEY);
    return { plays, days, cardWeeks, seenWeek };
}

// One word on one day: a finished play replaces the open one that it grew from, and of
// two open ones the one that got further stays. So no guess is counted twice.
function mergePlays(plays) {
    const size = play => countWrong(play) + (play.open?.found.length || 0);
    const open = {};
    const finished = new Map(plays.filter(play => !play.open).map(play => [play.ts, play]));
    const finishedDays = new Set([...finished.keys()].map(dayOf));
    plays.filter(play => play.open && !finishedDays.has(dayOf(play.ts))).forEach((play) => {
        const day = dayOf(play.ts);
        const other = open[day];
        if (!other || size(play) > size(other) || (size(play) === size(other) && play.ts < other.ts)) open[day] = play;
    });
    return [...finished.values(), ...Object.values(open)].sort((a, b) => a.ts - b.ts).slice(-BUDS_PLAY_LIMIT);
}

function mergeBudsData(localValue, remoteValue) {
    const merged = { plays: {}, days: {}, cardWeeks: {}, seenWeek: '' };
    [remoteValue, localValue].forEach((data) => {
        Object.entries(data?.plays || {}).forEach(([word, plays]) => {
            merged.plays[word] = mergePlays([...(merged.plays[word] || []), ...plays]);
        });
        Object.entries(data?.days || {}).forEach(([date, day]) => {
            const other = merged.days[date];
            merged.days[date] = {
                done: !!(day.done || other?.done),
                clean: [...new Set([...(day.clean || []), ...(other?.clean || [])])].sort()
            };
        });
        Object.entries(data?.cardWeeks || {}).forEach(([week, date]) => {
            const other = merged.cardWeeks[week];
            merged.cardWeeks[week] = other && other < date ? other : date;
        });
        if ((data?.seenWeek || '') > merged.seenWeek) merged.seenWeek = data.seenWeek;
    });
    return merged;
}

const saveBuds = changes => writeStoredObject(BUDS_KEY, mergeBudsData(changes, getBudsData()));

/* ---------- How well a word is known ---------- */

const countWrong = play => Object.values(play.wrong || {}).join('').length;
const scoreOf = (blanks, wrong) => Math.round(100 * blanks / (blanks + wrong));
const getPlayScore = play => scoreOf(play.blanks, countWrong(play));

const isFinished = play => !play.open;

// null for a word that was never finished.
function getFamiliarity(allPlays = []) {
    const plays = allPlays.filter(isFinished);
    const recent = plays.slice(-BUDS_RECENT_PLAYS);
    if (!recent.length) return null;
    return {
        score: Math.round(recent.reduce((sum, play) => sum + getPlayScore(play), 0) / recent.length),
        oftenWrong: recent.filter(play => countWrong(play) > 0).length >= 2,
        wrong: plays.reduce((sum, play) => sum + countWrong(play), 0),
        times: plays.length
    };
}

const describeScore = score => (score >= BUDS_KNOWN_SCORE ? '熟悉' : score >= BUDS_WEAK_SCORE ? '有點熟' : '不熟');
const needsPractice = known => !!known && (known.score < BUDS_KNOWN_SCORE || known.oftenWrong);

const listFamiliarity = () => Object.entries(getBudsData().plays).map(([word, plays]) => ({ word, ...getFamiliarity(plays) })).filter(item => item.times)
    .sort((a, b) => a.score - b.score || b.wrong - a.wrong || a.word.localeCompare(b.word));

/* ---------- Today's words ---------- */

// Also the ones that were left unfinished: their letters have been on screen.
const getBudsWordsOn = (date, { plays } = getBudsData()) => Object.keys(plays).filter(word => plays[word].some(play => dayOf(play.ts) === date));
const countBudsPlayed = (area = '', date = getLocalDateKey()) => Object.values(getBudsData().plays)
    .filter(plays => plays.some(play => isFinished(play) && dayOf(play.ts) === date && (play.area || '') === area)).length;

const getOpenPlay = (plays = [], date) => plays.find(play => play.open && dayOf(play.ts) === date);

// area: '' for the Cambridge levels, or WIN_WIN_LEVEL.
function planBudsWords(vocabulary, area = '', today = getLocalDateKey()) {
    const { plays } = getBudsData();
    const playedToday = getBudsWordsOn(today);
    const started = playedToday.filter(word => getOpenPlay(plays[word], today));
    // What 今天 is about to ask must not be shown here first. 今天 leaves out what was shown here.
    const hidden = new Set([...playedToday.filter(word => !started.includes(word)), ...planTodayRound(vocabulary, today).words.map(item => item.word)]);
    const isUsable = item => [...item.word].filter(isLetter).length >= BUDS_MIN_LETTERS && !hidden.has(item.word);
    const byWord = new Map(listVocabWords(area ? { [area]: vocabulary[area] || {} } : { ...vocabulary, [WIN_WIN_LEVEL]: {} }).filter(isUsable).map(item => [item.word, item]));
    const reviews = getReviewWords();

    const weak = listFamiliarity().filter(needsPractice).map(({ word }) => byWord.get(word)).filter(Boolean);
    const notebook = getNotebookEntries().filter(entry => !entry.mastered).map(({ word }) => byWord.get(word)).filter(Boolean);
    const lastPlayed = ({ word }) => plays[word]?.at(-1).ts || 0;
    const others = shuffled([...byWord.values()].filter(item => item.level !== HOLIDAY_LEVEL || reviews[item.word] || plays[item.word]))
        .sort((a, b) => lastPlayed(a) - lastPlayed(b));

    const picked = new Set([...started.map(word => byWord.get(word)), ...weak.slice(0, BUDS_WEAK_WORDS), ...notebook.slice(0, BUDS_NOTEBOOK_WORDS), ...weak, ...notebook, ...others].filter(Boolean));
    return [...picked].slice(0, Math.max(0, BUDS_ROUND_SIZE - countBudsPlayed(area, today)));
}

/* ---------- One word ---------- */

const EASILY_MIXED_UP = { a: 'eu', e: 'ia', i: 'ey', o: 'ua', u: 'oa', y: 'ie', b: 'dp', d: 'bt', p: 'bq', c: 'ks', k: 'cg', s: 'cz', z: 's', f: 'vp', v: 'fw', g: 'jk', j: 'g', m: 'n', n: 'm', l: 'r', r: 'l', t: 'd', w: 'v', q: 'k', x: 's', h: 'n' };

// Stage 1 leaves out about 40% of the letters, stage 2 about 70%, stage 3 all but the first.
function getNextStage(plays = []) {
    const last = plays.filter(isFinished).at(-1);
    if (!last) return 1;
    const score = getPlayScore(last);
    const change = score >= BUDS_KNOWN_SCORE ? 1 : score < BUDS_WEAK_SCORE ? -1 : 0;
    return Math.min(BUDS_LAST_STAGE, Math.max(1, last.stage + change));
}

// Places that went wrong before are left out first, here or when the whole word was typed.
function pickBlanks(word, stage, plays = [], typedAnswers = []) {
    const places = [...word].flatMap((char, i) => (isLetter(char) ? [i] : []));
    if (stage === BUDS_LAST_STAGE) return places.slice(1);
    const missed = typedAnswers.flatMap(typed => getMissedChunks(word, typed)).flatMap(({ start, letters }) => [...letters].map((_, i) => start + i));
    const hard = [...plays.slice(-BUDS_RECENT_PLAYS).flatMap(play => Object.keys(play.wrong || {}).map(Number)), ...missed];
    const count = Math.max(2, Math.round(places.length * (stage === 1 ? 0.4 : 0.7)));
    const order = [...new Set([...shuffled(hard), ...shuffled(places.slice(1))])].filter(place => place !== places[0] && places.includes(place));
    return order.slice(0, count).sort((a, b) => a - b);
}

function pickLetterKeys(word, blanks) {
    const needed = [...new Set(blanks.map(place => word[place].toLowerCase()))];
    const size = Math.max(BUDS_KEYS, Math.ceil(needed.length / 6) * 6);
    const similar = shuffled(needed.flatMap(letter => [...(EASILY_MIXED_UP[letter] || '')]));
    return [...new Set([...needed, ...similar, ...shuffled([...'aeioubcdfghklmnprstwy'])])].slice(0, size).sort();
}

// Goes on with a word that was left half-way, so that its wrong guesses still count.
function openBudsWord(item, date, area = '') {
    const plays = getBudsData().plays[item.word];
    const started = getOpenPlay(plays, date);
    if (started) return started;
    const stage = getNextStage(plays);
    const typedAnswers = getNotebookEntries().find(entry => entry.word === item.word)?.typedAnswers;
    const places = pickBlanks(item.word, stage, plays, typedAnswers);
    const play = { ts: Date.now(), stage, blanks: places.length, wrong: {}, open: { places, keys: pickLetterKeys(item.word, places), found: [] }, ...(area ? { area } : {}) };
    saveBudsPlay(item.word, play);
    return play;
}

const saveBudsPlay = (word, play) => saveBuds({ plays: { [word]: [play] } });

// Call once a word is complete. A word that took very many guesses goes into the
// notebook as a miss. A right one is no recall: some letters were on screen.
function recordBudsPlay(item, { open, ...play }, date, isLast) {
    // Finished after midnight, it still belongs to the day it was opened.
    if (dayOf(Date.now()) === dayOf(play.ts)) play.ts = Date.now();
    const isClean = countWrong(play) === 0;
    logSessionAnswer(item.word, { mode: 'buds', correct: isClean });
    saveBuds({ plays: { [item.word]: [play] }, days: { [date]: { done: isLast, clean: isClean ? [item.word] : [] } } });
    if (getPlayScore(play) < BUDS_WEAK_SCORE) {
        saveForReview(item, false, { mode: 'spelling', phase: 'review', fromBuds: true, questionKey: `buds-${date}-${item.word}` });
    }
    return play;
}

/* ---------- The Saturday report ---------- */

// A report is named by its Saturday and covers the seven days before it.
function getReportSaturday(today = getLocalDateKey()) {
    const [year, month, day] = today.split('-').map(Number);
    return addDays(today, -((new Date(year, month - 1, day).getDay() + 1) % 7));
}

function countBudsWeek(saturday) {
    const start = addDays(saturday, -7);
    const isInside = date => date >= start && date < saturday;
    const inWeek = list => list.filter(item => isInside(dayOf(item.ts)));
    const words = new Set();
    let wrong = 0;
    let misspelled = 0;
    Object.entries(getBudsData().plays).forEach(([word, plays]) => inWeek(plays).forEach((play) => {
        if (isFinished(play) || countWrong(play)) words.add(word);
        wrong += countWrong(play);
    }));
    Object.values(getReviewWords()).forEach(entry => inWeek(entry.history).forEach((evt) => {
        words.add(entry.word);
        if (!evt.correct && !evt.fromBuds && evt.mode === 'spelling') misspelled++;
    }));
    const { days, minutes } = sumPractice(isInside);
    return { start, end: addDays(saturday, -1), days, minutes, words: words.size, wrong, misspelled };
}

// The letters that got the most wrong guesses in that week, by word and sound.
function listWrongSpots(saturday) {
    const start = addDays(saturday, -7);
    const spots = {};
    Object.entries(getBudsData().plays).forEach(([word, plays]) => {
        const chunks = getWordPhonetics(word)?.chunks || [];
        plays.filter(play => dayOf(play.ts) >= start && dayOf(play.ts) < saturday).forEach(play => Object.entries(play.wrong || {}).forEach(([key, tried]) => {
            const place = Number(key);
            const chunk = chunks.find(item => place >= item.start && place < item.start + item.letters.length) || { start: place, letters: word[place] };
            const spot = spots[`${word}:${chunk.start}`] ||= { word, start: chunk.start, letters: chunk.letters, count: 0, tried: [] };
            spot.count += tried.length;
            spot.tried = [...new Set([...spot.tried, ...tried])];
        }));
    });
    return Object.values(spots).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

// Words for the flashcards of a week, the least known first. They come from the state at
// that Saturday, so both devices make the same cards and a word stays until it is known.
function listCardWords(saturday) {
    const start = addDays(saturday, -7);
    const before = list => list.filter(item => dayOf(item.ts) < saturday);
    const inWeek = list => list.filter(item => dayOf(item.ts) >= start);
    const cards = {};
    Object.entries(getBudsData().plays).forEach(([word, all]) => {
        const plays = before(all);
        const known = getFamiliarity(plays);
        if (needsPractice(known)) cards[word] = { word, order: known.score, score: known.score, wrong: inWeek(plays).reduce((sum, play) => sum + countWrong(play), 0), misspelled: 0 };
    });
    Object.values(getReviewWords()).forEach((entry) => {
        const history = before(entry.history);
        const { misses, recalls, mastered } = getWordSchedule(history);
        if (!misses || mastered) return;
        const typedWrong = inWeek(history).filter(evt => !evt.correct && !evt.fromBuds && evt.mode === 'spelling').length;
        if (!typedWrong && recalls > 0) return;
        const card = cards[entry.word] ||= { word: entry.word, order: 100, score: getFamiliarity(before(getBudsData().plays[entry.word] || []))?.score ?? null, wrong: 0, misspelled: 0 };
        card.misspelled = typedWrong;
        // A whole word typed wrong counts like one blank with that many wrong guesses.
        card.order = Math.min(card.order, scoreOf(1, misses));
    });
    return Object.values(cards)
        .sort((a, b) => a.order - b.order || b.wrong - a.wrong || a.word.localeCompare(b.word)).slice(0, CARD_LIMIT);
}

function getSaturdayReport(saturday) {
    const start = addDays(saturday, -7);
    const scoreBefore = (plays, date) => getFamiliarity(plays.filter(play => dayOf(play.ts) < date))?.score ?? null;
    return {
        saturday,
        ...countBudsWeek(saturday),
        previous: countBudsWeek(start),
        cards: listCardWords(saturday),
        spots: listWrongSpots(saturday),
        improved: Object.entries(getBudsData().plays).filter(([, plays]) => {
            const first = scoreBefore(plays, start);
            return first !== null && first < BUDS_KNOWN_SCORE && scoreBefore(plays, saturday) >= BUDS_KNOWN_SCORE;
        }).map(([word]) => word).sort()
    };
}

// Going through flashcards counts as practice too, without any answers.
const isEmptyWeek = ({ days, words }) => days === 0 && words === 0;

function hasUnseenReport() {
    const saturday = getReportSaturday();
    return getBudsData().seenWeek < saturday && !isEmptyWeek(countBudsWeek(saturday));
}

function markReportSeen(saturday) {
    if (getBudsData().seenWeek >= saturday) return;
    if (saveBuds({ seenWeek: saturday })) scheduleAccountSync();
}

function finishCards(saturday) {
    if (saveBuds({ cardWeeks: { [saturday]: getLocalDateKey() } })) scheduleAccountSync();
}
