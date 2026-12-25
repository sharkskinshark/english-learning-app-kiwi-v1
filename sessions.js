// Practice session log: one record per practice round, saved after every answer
// so that a round the learner leaves early is kept too.
const SESSION_LOG_KEY = 'englishAppSessions';
const SESSION_LOG_LIMIT = 500;
const PRACTICE_TIME_KEY = 'englishAppPracticeTime'; // { sessionId: [date, activeMs] }, never trimmed
const SESSION_IDLE_LIMIT_MS = 60 * 1000;

let activeSessionLog = null;
let logBeforeLastAnswer = null;
let lastSessionActivityAt = 0;

function getLocalDateKey(date = new Date()) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function getPracticeSessions() {
    try {
        const parsed = JSON.parse(localStorage.getItem(SESSION_LOG_KEY) || '[]');
        return Array.isArray(parsed) ? parsed.filter(entry => entry && entry.id) : [];
    } catch {
        return [];
    }
}

function mergePracticeSessions(localValue, remoteValue) {
    const byId = new Map();
    [localValue, remoteValue].forEach((list) => {
        (Array.isArray(list) ? list : []).forEach((entry) => {
            if (!entry || !entry.id) return;
            const prev = byId.get(entry.id);
            // The copy with the later activity is the more complete one.
            if (!prev || (Number(entry.endedAt) || 0) > (Number(prev.endedAt) || 0)) byId.set(entry.id, entry);
        });
    });
    const sessions = Array.from(byId.values())
        // The same order on every device, or each would see the other's copy as a change.
        .sort((a, b) => (Number(a.startedAt) || 0) - (Number(b.startedAt) || 0) || (a.id < b.id ? -1 : 1))
        .slice(-SESSION_LOG_LIMIT);
    return removeDuplicateFixes(sessions);
}

// Two devices can each record the same fix before they sync. Only the first one
// counts until the word is missed again.
function removeDuplicateFixes(sessions) {
    const fixed = new Set();
    return sessions.map((entry) => {
        const isNew = word => !fixed.has(`${entry.mode}|${word}`);
        const fixedWords = (entry.fixedWords || []).filter(isNew);
        fixedWords.forEach(word => fixed.add(`${entry.mode}|${word}`));
        (entry.wrongWords || []).forEach((word) => {
            const modes = entry.mode === 'mixed' ? ['spelling', 'meaning', 'mixed'] : [entry.mode, 'mixed'];
            modes.forEach(mode => fixed.delete(`${mode}|${word}`));
        });
        return { ...entry, fixedWords };
    });
}

// The session log drops its oldest rounds, the totals must not. So the time of
// each round is also kept by id, and merging two devices never counts it twice.
function mergePracticeTime(localValue, remoteValue) {
    const merged = { ...(remoteValue || {}) };
    Object.entries(localValue || {}).forEach(([id, [date, ms]]) => {
        // The same round can only have grown since the other copy was made.
        if (!merged[id] || ms > merged[id][1]) merged[id] = [date, ms];
    });
    return merged;
}

function getPracticeTime(sessions = getPracticeSessions()) {
    const logged = sessions.filter(entry => entry.seen > 0).map(entry => [entry.id, [entry.date, Number(entry.activeMs) || 0]]);
    return mergePracticeTime(Object.fromEntries(logged), readStoredObject(PRACTICE_TIME_KEY));
}

// Minutes by day. 0: practised in the older version, which did not record the time.
// Every screen counts days and minutes from this, so their numbers agree.
function getPracticeDays() {
    const ms = {};
    Object.values(getPracticeTime()).forEach(([date, roundMs]) => { ms[date] = (ms[date] || 0) + roundMs; });
    const minutes = Object.fromEntries(getOldPracticeDays().map(date => [date, 0]));
    Object.entries(ms).forEach(([date, total]) => { minutes[date] = Math.max(1, Math.round(total / 60000)); });
    return minutes;
}

function sumPractice(isIncluded = () => true) {
    const days = Object.entries(getPracticeDays()).filter(([date]) => isIncluded(date));
    return {
        days: days.length,
        minutes: days.reduce((sum, [, minutes]) => sum + minutes, 0),
        untimedDays: days.filter(([, minutes]) => minutes === 0).length,
        since: days.map(([date]) => date).sort()[0] || ''
    };
}

function saveActiveSessionLog() {
    try {
        const sessions = mergePracticeSessions([activeSessionLog], getPracticeSessions());
        localStorage.setItem(PRACTICE_TIME_KEY, JSON.stringify(getPracticeTime([activeSessionLog, ...getPracticeSessions()])));
        localStorage.setItem(SESSION_LOG_KEY, JSON.stringify(sessions));
    } catch {
        // Ignore storage failures (private mode / quota), practice should still run.
    }
}

function startSessionLog({ mode, isReview, level, category, total }) {
    flushSessionLog();
    const now = Date.now();
    lastSessionActivityAt = now;
    activeSessionLog = {
        id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
        date: getLocalDateKey(new Date(now)),
        startedAt: now,
        endedAt: now,
        activeMs: 0,
        mode,
        phase: isReview ? 'review' : 'learn',
        level: level || '',
        category: category || '',
        total,
        seen: 0,
        correct: 0,
        hinted: 0,
        retyped: 0,
        wrongWords: [],
        fixedWords: [],
        repeatedWords: [],
        correctedWords: [],
        masteredWords: [],
        completed: false
    };
}

// Active time is the sum of the gaps between actions, each counted up to one minute.
function touchSessionLog() {
    if (!activeSessionLog || activeSessionLog.completed) return;
    const now = Date.now();
    activeSessionLog.activeMs += Math.min(Math.max(now - lastSessionActivityAt, 0), SESSION_IDLE_LIMIT_MS);
    activeSessionLog.endedAt = now;
    lastSessionActivityAt = now;
}

// Compares an answer with the word's earlier history in the same mode.
// 'repeated': missed before and missed again.
// 'fixed': the last miss was on an earlier day, and this is the first answer
// without a hint since then that is right.
function classifyPastMistake(history, { mode, correct, hinted, now = Date.now() }) {
    const past = (Array.isArray(history) ? history : []).filter(evt => evt.mode === mode);
    const lastMiss = past.map(evt => evt.correct).lastIndexOf(false);
    if (lastMiss === -1) return '';
    if (!correct) return 'repeated';
    if (hinted) return '';

    const missDay = getLocalDateKey(new Date(past[lastMiss].ts));
    if (missDay === getLocalDateKey(new Date(now))) return '';
    const alreadyFixed = past.slice(lastMiss + 1).some(evt =>
        !evt.hinted && getLocalDateKey(new Date(evt.ts)) !== missDay);
    return alreadyFixed ? '' : 'fixed';
}

// Call before the answer is added to the review history.
function logSessionAnswer(word, { mode, correct, hinted = false }) {
    if (!activeSessionLog || activeSessionLog.completed || !word) return;
    touchSessionLog();

    const log = activeSessionLog;
    logBeforeLastAnswer = structuredClone(log);
    if (log.mode !== mode) log.mode = 'mixed';
    log.seen++;
    if (correct) log.correct++;
    if (hinted) log.hinted++;
    if (!correct) log.wrongWords.push(word);

    const history = getReviewWords()[word]?.history;
    const change = classifyPastMistake(history, { mode, correct, hinted });
    if (change === 'fixed') log.fixedWords.push(word);
    if (change === 'repeated') log.repeatedWords.push(word);
    saveActiveSessionLog();
}

// Takes the last answer out again, for a slip of the finger. The time stays.
function undoSessionAnswer() {
    if (!activeSessionLog || activeSessionLog.completed || logBeforeLastAnswer?.id !== activeSessionLog.id) return;
    const { activeMs, endedAt } = activeSessionLog;
    activeSessionLog = { ...logBeforeLastAnswer, activeMs, endedAt };
    logBeforeLastAnswer = null;
    saveActiveSessionLog();
}

// A right answer after a slip. The correct spelling had been on screen by then.
function logSessionRetyped() {
    if (!activeSessionLog || activeSessionLog.completed) return;
    activeSessionLog.retyped++;
    saveActiveSessionLog();
}

// A missed word that was spelled right after looking at it again.
function logSessionCorrection(word) {
    if (!activeSessionLog || activeSessionLog.completed || !word) return;
    touchSessionLog();
    if (!activeSessionLog.correctedWords.includes(word)) activeSessionLog.correctedWords.push(word);
    saveActiveSessionLog();
}

// A word that has now been recalled often enough to count as mastered.
function logSessionMastered(word) {
    if (!activeSessionLog || activeSessionLog.completed || !word) return;
    if (!activeSessionLog.masteredWords.includes(word)) activeSessionLog.masteredWords.push(word);
    saveActiveSessionLog();
}

// Phonics and flashcards have no answers, so moving on counts as having seen the word.
function logSessionWordSeen() {
    if (!activeSessionLog || activeSessionLog.completed) return;
    touchSessionLog();
    if (!['phonics', 'cards'].includes(activeSessionLog.mode)) activeSessionLog.mode = 'mixed';
    activeSessionLog.seen++;
    saveActiveSessionLog();
}

// Keeps the time spent since the last answer when a round is left early.
// A round without any answer is not kept: nothing was practised.
function flushSessionLog() {
    if (!activeSessionLog || activeSessionLog.completed || !activeSessionLog.seen) return;
    touchSessionLog();
    saveActiveSessionLog();
}

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSessionLog();
    else lastSessionActivityAt = Date.now(); // time away is not practice time
});

// Keeps an unfinished round as it is and stops counting time for it.
function closeSessionLog() {
    flushSessionLog();
    if (activeSessionLog?.seen) scheduleAccountSync();
    activeSessionLog = null;
}

// Returns the finished record, also when it could not be saved.
function finishSessionLog() {
    if (!activeSessionLog || activeSessionLog.completed) return activeSessionLog;
    touchSessionLog();
    activeSessionLog.completed = true;
    saveActiveSessionLog();
    return activeSessionLog;
}
