// Review mode functionality
const REVIEW_KEY = 'englishAppReview';
const REVIEW_HISTORY_LIMIT = 300;
const REVIEW_EVENT_DEDUP_WINDOW_MS = 1500;

function toSafeNumber(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function normalizeReviewEntry(raw, wordKey) {
    const now = Date.now();
    const entry = (raw && typeof raw === 'object') ? raw : {};

    const history = Array.isArray(entry.history)
        ? entry.history
            .filter(evt => evt && typeof evt === 'object')
            .map((evt) => ({
                ts: toSafeNumber(evt.ts, now),
                correct: !!evt.correct,
                phase: evt.phase === 'review' ? 'review' : 'learn',
                mode: evt.mode === 'meaning' ? 'meaning' : 'spelling',
                // Optional fields are left out when empty to keep the cloud copy small.
                ...(typeof evt.selectedAnswer === 'string' && evt.selectedAnswer ? { selectedAnswer: evt.selectedAnswer } : {}),
                ...(typeof evt.correctAnswer === 'string' && evt.correctAnswer ? { correctAnswer: evt.correctAnswer } : {}),
                ...(typeof evt.typedAnswer === 'string' && evt.typedAnswer ? { typedAnswer: evt.typedAnswer } : {}),
                ...(evt.hinted === true ? { hinted: true } : {}),
                ...(evt.fromBuds === true ? { fromBuds: true } : {}), // missed in Spelling Buds, not typed
                ...(evt.fromRoutine === true ? { fromRoutine: true } : {}) // misspelled in 日常生活
            }))
        : [];

    const learnFromHistory = history.filter(evt => evt.phase === 'learn').length;
    const reviewFromHistory = history.filter(evt => evt.phase === 'review').length;
    const correctFromHistory = history.filter(evt => evt.correct).length;

    const attempts = Math.max(
        toSafeNumber(entry.attempts, 0),
        history.length
    );
    const correct = Math.min(
        attempts,
        Math.max(toSafeNumber(entry.correct, correctFromHistory), correctFromHistory)
    );
    const learnAttempts = Math.max(toSafeNumber(entry.learnAttempts, learnFromHistory), learnFromHistory);
    const reviewAttempts = Math.max(toSafeNumber(entry.reviewAttempts, reviewFromHistory), reviewFromHistory);
    const cycleCompleted = learnAttempts > 0 && reviewAttempts > 0;

    return {
        word: entry.word || wordKey,
        meaning: entry.meaning || '',
        emoji: entry.emoji || '',
        attempts,
        correct,
        lastSeen: toSafeNumber(entry.lastSeen, now),
        firstSeen: toSafeNumber(entry.firstSeen, toSafeNumber(entry.lastSeen, now)),
        needsReview: typeof entry.needsReview === 'boolean'
            ? entry.needsReview
            : !attempts || (correct / attempts) < 0.7,
        learnAttempts,
        reviewAttempts,
        cycleCompleted,
        lastMode: entry.lastMode === 'meaning' ? 'meaning' : 'spelling',
        history: history.slice(-REVIEW_HISTORY_LIMIT),
        lastQuestionKey: typeof entry.lastQuestionKey === 'string' ? entry.lastQuestionKey : ''
    };
}

function normalizeReviewStore(store) {
    if (!store || typeof store !== 'object') return {};

    const normalized = {};
    Object.entries(store).forEach(([word, entry]) => {
        if (!word) return;
        normalized[word] = normalizeReviewEntry(entry, word);
    });
    return normalized;
}

function loadReviewStore() {
    try {
        const raw = localStorage.getItem(REVIEW_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return normalizeReviewStore(parsed);
    } catch {
        return {};
    }
}

function saveReviewStore(store) {
    try {
        localStorage.setItem(REVIEW_KEY, JSON.stringify(store));
    } catch {
        // Ignore storage failures (private mode / quota), app should still run.
    }
}

function saveForReview(word, correct, meta = {}) {
    if (!word || !word.word) return;

    const reviews = getReviewWords();
    const ts = Date.now();
    const phase = meta.phase === 'review' ? 'review' : 'learn';
    const mode = meta.mode === 'meaning' ? 'meaning' : 'spelling';

    if (!reviews[word.word]) reviews[word.word] = normalizeReviewEntry({}, word.word);

    const entry = normalizeReviewEntry(reviews[word.word], word.word);
    const questionKey = typeof meta.questionKey === 'string' ? meta.questionKey : '';

    // Ignore duplicate saves for the same question (e.g., touch + click double fire).
    if (questionKey && entry.lastQuestionKey === questionKey) return;

    const lastEvt = Array.isArray(entry.history) && entry.history.length > 0
        ? entry.history[entry.history.length - 1]
        : null;
    if (
        !questionKey &&
        lastEvt &&
        lastEvt.phase === phase &&
        lastEvt.mode === mode &&
        lastEvt.correct === !!correct &&
        (ts - toSafeNumber(lastEvt.ts, 0)) <= REVIEW_EVENT_DEDUP_WINDOW_MS
    ) {
        return;
    }

    entry.meaning = word.meaning || entry.meaning;
    entry.emoji = word.emoji || entry.emoji;
    entry.attempts++;
    if (correct) entry.correct++;

    if (phase === 'review') entry.reviewAttempts++;
    else entry.learnAttempts++;

    entry.lastSeen = ts;
    entry.lastMode = mode;
    entry.needsReview = !correct || (entry.correct / entry.attempts) < 0.7;
    entry.cycleCompleted = entry.learnAttempts > 0 && entry.reviewAttempts > 0;

    const historyEvent = { ts, correct: !!correct, phase, mode };
    if (mode === 'meaning') {
        historyEvent.selectedAnswer = typeof meta.selectedAnswer === 'string' ? meta.selectedAnswer : '';
        historyEvent.correctAnswer = typeof meta.correctAnswer === 'string' ? meta.correctAnswer : (word.meaning || '');
    }

    // What was typed is only worth keeping when it shows a mistake.
    if (mode === 'spelling' && !correct && typeof meta.typedAnswer === 'string') {
        historyEvent.typedAnswer = Array.from(meta.typedAnswer).slice(0, 60).join('');
    }
    if (meta.hinted === true) historyEvent.hinted = true;
    if (meta.fromBuds === true) historyEvent.fromBuds = true;
    if (meta.fromRoutine === true) historyEvent.fromRoutine = true;

    entry.history.push(historyEvent);
    if (entry.history.length > REVIEW_HISTORY_LIMIT) {
        entry.history = entry.history.slice(entry.history.length - REVIEW_HISTORY_LIMIT);
    }

    if (questionKey) entry.lastQuestionKey = questionKey;

    reviews[word.word] = normalizeReviewEntry(entry, word.word);
    saveReviewStore(reviews);
}

// While a mistake can still be taken back as a slip, it must not reach the cloud: a
// later sync would bring it back. account.js waits for answerSettled() before it reads.
let settleAnswer = null;
let answerOpen = null;
const answerSettled = () => answerOpen || Promise.resolve();

function holdSyncForAnswer(isOpen) {
    if (isOpen && !answerOpen) answerOpen = new Promise((resolve) => { settleAnswer = resolve; });
    if (isOpen || !answerOpen) return;
    answerOpen = null;
    settleAnswer();
}

// Puts a word back as it was before an answer. `previous` is its earlier entry, if any.
function restoreReviewEntry(word, previous) {
    const reviews = getReviewWords();
    if (previous) reviews[word] = previous;
    else delete reviews[word];
    saveReviewStore(reviews);
}

function getReviewWords() {
    return loadReviewStore();
}
