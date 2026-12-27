// Learning notebook: why a word was missed, when it comes back, and which words
// make up today's round. The schedule is worked out from the review history, so
// two devices that share the history also share the schedule.
const NOTEBOOK_KEY = 'englishAppNotebook'; // { word: [{ ts, chosen, suggested }] }
const NOTEBOOK_CAUSE_LIMIT = 20;
const REVIEW_GAP_DAYS = [1, 3, 7]; // after a miss, after the 1st and after the 2nd recall
const RECALLS_TO_MASTER = 3;
const ROUND_SIZE = 9;
const ROUND_PAST_MISTAKES = 4;
const ROUND_NEW_WORDS = 3;
const NEW_WORD_LEVEL = 'flyers';
const WARM_UP_LEVEL = 'movers';
const HOLIDAY_LEVEL = 'holidays'; // words of events.js that are in no Cambridge level
const EXTRA_ROUND_SIZE = 10;
const SKIPPED_CATEGORIES = ['names', 'numbers'];

const MISTAKE_CAUSES = {
    meaning: { label: '意思', choice: '我看不懂解釋，或想不到是哪個字' },
    sound: { label: '發音', choice: '有一個音我聽不出來' },
    spelling: { label: '拼法', choice: '我會唸，但忘了怎麼拼' },
    order: { label: '順序', choice: '字母順序寫反了' },
    slip: { label: '按錯', choice: '我按錯了' }
};

function getNotebook() {
    try {
        const parsed = JSON.parse(localStorage.getItem(NOTEBOOK_KEY) || '{}');
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function mergeNotebookData(localValue, remoteValue) {
    const merged = {};
    [remoteValue, localValue].forEach((book) => {
        Object.entries(book && typeof book === 'object' ? book : {}).forEach(([word, causes]) => {
            if (!Array.isArray(causes)) return;
            const byTime = new Map((merged[word] || []).map(cause => [cause.ts, cause]));
            causes.forEach(cause => { if (cause && cause.ts) byTime.set(cause.ts, cause); });
            merged[word] = Array.from(byTime.values()).sort((a, b) => a.ts - b.ts).slice(-NOTEBOOK_CAUSE_LIMIT);
        });
    });
    return merged;
}

function saveMistakeCause(word, chosen, suggested) {
    try {
        const cause = { ts: Date.now(), chosen, ...(suggested ? { suggested } : {}) };
        localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(mergeNotebookData(getNotebook(), { [word]: [cause] })));
    } catch {
        // Ignore storage failures (private mode / quota), practice should still run.
    }
}

/* ---------- Schedule ---------- */

function addDays(dateKey, days) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return getLocalDateKey(new Date(year, month - 1, day + days));
}

// A recall counts only when the word is due, was spelled without a hint, and
// the last one was on an earlier day. A miss starts the count again.
function getWordSchedule(history) {
    const state = { misses: 0, recalls: 0, due: '', mastered: false };
    (Array.isArray(history) ? history : []).slice().sort((a, b) => a.ts - b.ts).forEach((evt) => {
        const day = getLocalDateKey(new Date(evt.ts));
        if (!evt.correct) {
            Object.assign(state, { misses: state.misses + 1, recalls: 0, due: addDays(day, REVIEW_GAP_DAYS[0]), mastered: false });
            return;
        }
        if (evt.mode !== 'spelling' || state.mastered) return;
        if (evt.hinted) {
            if (!state.due) state.due = addDays(day, REVIEW_GAP_DAYS[0]);
            return;
        }
        if (state.due && day < state.due) return;
        state.recalls++;
        state.mastered = state.recalls >= RECALLS_TO_MASTER;
        state.due = state.mastered ? '' : addDays(day, REVIEW_GAP_DAYS[state.recalls]);
    });
    return state;
}

/* ---------- Pronunciation ---------- */

function getWordPhonetics(word) {
    const entry = (typeof WORD_PHONETICS !== 'undefined' && Object.hasOwn(WORD_PHONETICS, word)) ? WORD_PHONETICS[word] : null;
    if (!entry) return null;
    let start = 0;
    const chunks = entry[1].split(' ').map((item) => {
        if (item === '_') return { letters: ' ', sound: '', start: start++, space: true };
        const at = item.indexOf(':');
        const chunk = { letters: item.slice(0, at), sound: item.slice(at + 1), start };
        chunk.letters = word.slice(start, start + chunk.letters.length); // keep capitals
        start += chunk.letters.length;
        return chunk;
    });
    return { kk: entry[0], chunks };
}

const plainSound = sound => sound.replace(/ḷ/g, 'əl').replace(/ṇ/g, 'ən');
const plainSpelling = text => text.toLowerCase().replace(/[^a-z]/g, '');

let soundsByLetters = null;
function getSoundsByLetters() {
    if (soundsByLetters) return soundsByLetters;
    soundsByLetters = new Map();
    Object.values(WORD_PHONETICS).forEach(([, chunks]) => chunks.split(' ').forEach((item) => {
        const [letters, sound] = item.split(':');
        // Only a silent e is common enough to explain an extra letter.
        if (item === '_' || (!sound && letters !== 'e')) return;
        if (!soundsByLetters.has(letters)) soundsByLetters.set(letters, new Set());
        soundsByLetters.get(letters).add(plainSound(sound));
    }));
    return soundsByLetters;
}

// Could the typed letters be read aloud as this word? Uses only letter-to-sound
// pairs that occur in the word list.
function readsLikeWord(typed, phonetics) {
    const letters = plainSpelling(typed);
    const sounds = plainSound(phonetics.chunks.map(chunk => chunk.sound).join(''));
    const table = getSoundsByLetters();
    const failed = new Set();
    const walk = (i, j) => {
        if (i === letters.length) return j === sounds.length;
        const key = `${i},${j}`;
        if (failed.has(key)) return false;
        for (let len = 1; len <= 4 && i + len <= letters.length; len++) {
            for (const sound of table.get(letters.slice(i, i + len)) || []) {
                if (sounds.startsWith(sound, j) && walk(i + len, j + sound.length)) return true;
            }
        }
        failed.add(key);
        return false;
    };
    return walk(0, 0);
}

function suggestMistakeCause(word, typed) {
    const written = plainSpelling(typed);
    const target = plainSpelling(word);
    if (!written || written === target) return '';
    if ([...written].sort().join('') === [...target].sort().join('')) return 'order';
    const phonetics = getWordPhonetics(word);
    if (!phonetics) return '';
    return readsLikeWord(typed, phonetics) ? 'spelling' : 'sound';
}

// Marks the letters that the two spellings do not share (longest common subsequence).
function compareSpelling(typed, word) {
    const a = [...typed];
    const b = [...word];
    const same = (i, j) => a[i].toLowerCase() === b[j].toLowerCase();
    const length = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
            length[i][j] = same(i, j) ? length[i + 1][j + 1] + 1 : Math.max(length[i + 1][j], length[i][j + 1]);
        }
    }
    const typedMarks = a.map(() => true);
    const wordMarks = b.map(() => true);
    for (let i = 0, j = 0; i < a.length && j < b.length;) {
        if (same(i, j)) { typedMarks[i++] = false; wordMarks[j++] = false; }
        else if (length[i + 1][j] >= length[i][j + 1]) i++;
        else j++;
    }
    return {
        typed: a.map((letter, i) => ({ letter, differs: typedMarks[i] })),
        word: b.map((letter, j) => ({ letter, differs: wordMarks[j] }))
    };
}

function getMissedChunks(word, typed) {
    const phonetics = getWordPhonetics(word);
    if (!phonetics || !typed) return [];
    const marks = compareSpelling(typed, word).word;
    return phonetics.chunks.filter(chunk => !chunk.space &&
        marks.slice(chunk.start, chunk.start + chunk.letters.length).some(mark => mark.differs));
}

// For counting letters that go wrong: an answer with nothing right says nothing about any of them.
function getTellingChunks(word, typed) {
    const missed = getMissedChunks(word, typed);
    return missed.length < getWordPhonetics(word)?.chunks.filter(chunk => !chunk.space).length ? missed : [];
}

function getMemoryTip(word, typed, cause) {
    if (cause === 'meaning') return '把英文解釋看一次，再把這個字唸一次。';
    if (cause === 'order') {
        const at = [...word].findIndex((letter, i) => letter.toLowerCase() !== (typed[i] || '').toLowerCase());
        if (at >= 0 && at + 1 < word.length) return `這裡先寫 ${word[at]}，再寫 ${word[at + 1]}。`;
    }
    const missed = getMissedChunks(word, typed || '');
    const tips = missed.slice(0, 2).map(({ letters, sound }) => (sound
        ? `${letters} 在這個字裡唸 [${sound}]。`
        : `${letters} 要寫出來，但是不發音。`));
    if (cause === 'sound') tips.unshift('按「慢慢聽」，邊聽邊指著上面的字母。');
    if (!tips.length && typed) {
        const extra = compareSpelling(typed, word).typed.filter(mark => mark.differs).map(mark => mark.letter).join('、').trim();
        if (extra) tips.push(`這個字沒有多出來的 ${extra}。`);
    }
    return tips.join('');
}

/* ---------- Notebook entries ---------- */

function getNotebookEntries() {
    const book = getNotebook();
    return Object.values(getReviewWords()).map((entry) => {
        const schedule = getWordSchedule(entry.history);
        const missed = entry.history.filter(evt => !evt.correct);
        const typedAnswers = missed.map(evt => evt.typedAnswer).filter(Boolean).reverse();
        const saved = book[entry.word] || [];
        const known = saved.filter(cause => cause.chosen !== 'slip');
        const causes = known.length ? known : saved;
        const lastMiss = missed[missed.length - 1];
        const cause = causes.length ? causes[causes.length - 1].chosen : (lastMiss?.mode === 'meaning' ? 'meaning' : '');
        return {
            word: entry.word,
            meaning: entry.meaning,
            emoji: entry.emoji,
            cause,
            lastSeen: entry.lastSeen,
            typedAnswers: Array.from(new Set(typedAnswers.map(text => text.toLowerCase()))).slice(0, 3),
            ...schedule
        };
    }).filter(entry => entry.misses > 0)
        .sort((a, b) => (a.mastered - b.mastered) || a.due.localeCompare(b.due) || b.misses - a.misses);
}

/* ---------- Today's round ---------- */

function listVocabWords(vocabulary) {
    return Object.entries(vocabulary || {}).flatMap(([level, categories]) =>
        Object.entries(categories).filter(([category]) => !SKIPPED_CATEGORIES.includes(category))
            .flatMap(([category, items]) => items.map(item => ({ ...item, level, category }))));
}

function shuffled(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

// Mixes the topics evenly, so that a long topic does not fill weeks of new words.
function spreadTopics(items) {
    const topics = new Map();
    items.forEach(item => topics.set(item.category, [...(topics.get(item.category) || []), item]));
    return [...topics.values()].flatMap(list => list.map((item, i) => ({ item, place: (i + 0.5) / list.length })))
        .sort((a, b) => a.place - b.place).map(({ item }) => item);
}

// Once a Flyers word was spelled from its sound, the next question gives only the meaning.
const asksFromMeaning = (item, kind) => item.level === NEW_WORD_LEVEL && kind !== 'new' && item.recalls > 0;

// Seen in Spelling Buds, 動詞變化 or 日常生活 a moment ago, so spelling them today would prove nothing.
const getWordsShownOn = date => [...getBudsWordsOn(date), ...getVerbWordsOn(date), ...getRoutineWordsOn(date)];

function planTodayRound(vocabulary, today = getLocalDateKey()) {
    const all = listVocabWords(vocabulary);
    const byWord = new Map(all.map(item => [item.word, item]));
    const reviews = getReviewWords();
    const seenToday = new Set(getWordsShownOn(today));
    const scheduled = Object.values(reviews).filter(entry => !seenToday.has(entry.word)).map((entry) => {
        const { word, meaning, emoji } = entry;
        return { ...(findRoutineWord(word, byWord.get(word)) || { word, meaning, emoji }), ...getWordSchedule(entry.history), lastSeen: entry.lastSeen };
    });
    const isDue = item => item.due && item.due <= today;
    const byDue = (a, b) => a.due.localeCompare(b.due) || b.misses - a.misses;

    const mistakes = scheduled.filter(item => item.misses > 0 && isDue(item)).sort(byDue);
    const learned = scheduled.filter(item => item.misses === 0 && item.level === NEW_WORD_LEVEL && isDue(item)).sort(byDue);
    const unseen = spreadTopics(all.filter(item => item.level === NEW_WORD_LEVEL)).filter(item => !reviews[item.word] && !seenToday.has(item.word));
    const isUnresolved = (word) => {
        const { misses, mastered } = getWordSchedule(reviews[word]?.history);
        return misses > 0 && !mastered;
    };
    // Movers words not practised for the longest time come first; unseen ones count as oldest.
    const warmUps = shuffled(all.filter(item => item.level === WARM_UP_LEVEL && !seenToday.has(item.word) && !isUnresolved(item.word)))
        .sort((a, b) => (reviews[a.word]?.lastSeen || 0) - (reviews[b.word]?.lastSeen || 0));

    const pick = (list, kind, count) => list.splice(0, Math.max(count, 0))
        .map(item => ({ ...item, kind, fromMeaning: asksFromMeaning(item, kind) }));
    const past = pick(mistakes, 'mistake', ROUND_PAST_MISTAKES);
    const fresh = pick(unseen, 'new', ROUND_NEW_WORDS);
    let left = ROUND_SIZE - past.length - fresh.length;
    const again = pick(learned, 'learned', Math.ceil(left / 2));
    const warm = pick(warmUps, 'warmup', left - again.length);
    left -= again.length + warm.length;
    again.push(...pick(learned, 'learned', left));
    left = ROUND_SIZE - past.length - fresh.length - again.length - warm.length;
    // More mistakes than usual only when nothing else is left to practise.
    past.push(...pick(mistakes, 'mistake', left));

    return {
        words: [...past, ...again, ...warm, ...fresh],
        waiting: mistakes.length
    };
}

/* ---------- Extra practice ---------- */

const LEVEL_LABELS = { starters: 'Starters', movers: 'Movers', flyers: 'Flyers', holidays: '節日' };
const TOPIC_LABELS = {
    animals: '動物', the_body_and_the_face: '身體和臉', clothes: '衣服', colours: '顏色', family_and_friends: '家人和朋友',
    food_and_drink: '食物和飲料', the_home: '家裡', materials: '材料', names: '人名', numbers: '數字', places_and_directions: '地點和方向',
    school: '學校', sports_and_leisure: '運動和休閒', time: '時間', toys: '玩具', transport: '交通', weather: '天氣', work: '工作',
    the_world_around_us: '我們的世界', health: '健康', actions: '動作', descriptions: '形容人和東西', little_words: '常用小字'
};
const TOPIC_EMOJIS = {
    animals: '🐾', the_body_and_the_face: '👤', clothes: '👕', colours: '🎨', family_and_friends: '👨‍👩‍👧‍👦', food_and_drink: '🍽️', the_home: '🏡',
    materials: '🧱', names: '📛', numbers: '🔢', places_and_directions: '📍', school: '🏫', sports_and_leisure: '⚽', time: '⏰', toys: '🧸',
    transport: '🚗', weather: '⛅', work: '💼', the_world_around_us: '🌍', health: '🏥', actions: '🏃', descriptions: '✨', little_words: '🔤'
};
const getTopicLabel = category => (category === ZODIAC_TOPIC ? '生肖' : '') || EVENTS[category]?.name || TOPIC_LABELS[category] || String(category).replace(/_/g, ' ');

// Words from the notebook that are not mastered: due ones first, then the ones
// that were not practised for the longest time, so that a second round goes on.
function planWeakRound(vocabulary, entries, today = getLocalDateKey()) {
    const byWord = new Map(listVocabWords(vocabulary).map(item => [item.word, item]));
    const isDue = entry => entry.due <= today;
    return entries.filter(entry => !entry.mastered)
        .sort((a, b) => isDue(b) - isDue(a) || a.lastSeen - b.lastSeen)
        .slice(0, EXTRA_ROUND_SIZE)
        .map(({ word, meaning, emoji, recalls }) => {
            const item = { ...(findRoutineWord(word, byWord.get(word)) || { word, meaning, emoji }), recalls };
            return { ...item, kind: 'mistake', fromMeaning: asksFromMeaning(item, 'mistake') };
        });
}

// A holiday also has words of the Cambridge levels, and those keep their own level.
// ZODIAC_TOPIC stands for the words of this year's animal.
function listTopicWords(vocabulary, level, category) {
    if (level !== HOLIDAY_LEVEL) return (vocabulary[level]?.[category] || []).map(item => ({ ...item, level, category }));
    const byWord = new Map(listVocabWords(vocabulary).map(item => [item.word, item]));
    const words = category === ZODIAC_TOPIC ? getShownZodiac()?.words || [] : EVENTS[category].words;
    return words.map(word => byWord.get(word)).filter(Boolean)
        .map(item => (item.level === HOLIDAY_LEVEL ? { ...item, category } : item));
}

function listTopics(vocabulary, level) {
    const reviews = getReviewWords();
    return Object.keys(level === HOLIDAY_LEVEL ? EVENTS : vocabulary[level] || {}).map((category) => {
        const words = listTopicWords(vocabulary, level, category);
        return { category, label: getTopicLabel(category), emoji: EVENTS[category]?.emoji || TOPIC_EMOJIS[category] || '🔖', total: words.length, practised: words.filter(item => reviews[item.word]).length };
    });
}

// Words of one topic, the longest unpractised first. mode is 'spelling' or 'meaning'.
function planTopicRound(vocabulary, level, category, mode) {
    const reviews = getReviewWords();
    return shuffled(listTopicWords(vocabulary, level, category))
        .sort((a, b) => (reviews[a.word]?.lastSeen || 0) - (reviews[b.word]?.lastSeen || 0))
        .slice(0, EXTRA_ROUND_SIZE)
        .map((item) => {
            const { misses, mastered } = getWordSchedule(reviews[item.word]?.history);
            const isNew = mode === 'spelling' && [NEW_WORD_LEVEL, HOLIDAY_LEVEL].includes(item.level) && !reviews[item.word];
            const kind = misses > 0 && !mastered ? 'mistake' : isNew ? 'new' : 'topic';
            return { ...item, kind, fromMeaning: false };
        });
}

// Words whose meanings are so close that both could be the right answer.
const SIMILAR_WORDS = [
    ['gift', 'present'], ['bunny', 'rabbit'], ['cookie', 'biscuit', 'cake'], ['chick', 'chicken'], ['notebook', 'book', 'diary', 'exercise book'],
    ['celebration', 'party', 'festival', 'birthday', 'carnival'], ['firework', 'firecracker', 'sparkler'], ['fortune', 'prosperity', 'lucky', 'rich'],
    ['feast', 'meal', 'dinner'], ['lantern', 'lamp', 'torch', 'candle'], ['basket', 'box', 'bag'], ['stocking', 'sock'], ['goal', 'wish', 'hope', 'resolution'],
    ['sandcastle', 'castle'], ['carols', 'song', 'music'], ['toast', 'celebration', 'celebrate'],
    ['rat', 'mouse'], ['ox', 'cow'], ['rooster', 'chicken', 'chick'], ['lamb', 'sheep', 'goat', 'wool'], ['climb', 'hop'], ['farm', 'field'], ['parade', 'marching band', 'band'],
    ['fighter jet', 'plane', 'helicopter'], ['performance', 'concert', 'ceremony', 'celebration', 'festival'], ['Taiwan', 'island', 'country'], ['National Day', 'holiday', 'festival', 'celebration', 'birthday'],
    ['anthem', 'song', 'music'], ['night market', 'market'], ['culture', 'tradition'], ['president', 'queen', 'king'], ['monument', 'museum'],
    ['democracy', 'vote', 'freedom'], ['tolerance', 'respect', 'peace', 'kind'], ['love', 'like', 'hope']
];

// The right meaning and three others, in random order.
function pickMeanings(vocabulary, item) {
    const similar = new Set(SIMILAR_WORDS.filter(group => group.includes(item.word)).flat());
    const others = listVocabWords(vocabulary)
        .filter(other => other.word !== item.word && other.meaning !== item.meaning && !similar.has(other.word));
    return shuffled([item.meaning, ...new Set(shuffled(others).map(other => other.meaning))].slice(0, 4));
}
