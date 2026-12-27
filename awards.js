// Badges and holiday challenges. Both are worked out from the practice records, which are
// synced anyway, so two devices agree. What was reached is saved by its id and stays,
// also when a word is missed again later.
const BADGES_KEY = 'achievements'; // [badgeId]
const HOLIDAY_PROGRESS_KEY = 'englishAppEventProgress'; // { holidayId: { wordsLearned: [], challengesCompleted: [] } }
const HOLIDAY_SCORE = { word: 10, challenge: 50 };
const PRACTICE_LEVELS = ['starters', 'movers', 'flyers'];

// measure() returns how far the learner is and how far to go.
const BADGES = [
    { id: 'first_perfect', emoji: '🌟', name: '完美開始', title: 'Perfect Start!', rule: '有一回全部答對', measure: records => [records.perfectRounds().length, 1] },
    { id: 'starters_10', emoji: '🌱', name: '踏出第一步', title: 'Taking First Steps', rule: '答對過 10 個不同的 Starters 單字', measure: records => [records.levelWords('starters').filter(records.wasRight).length, 10] },
    { id: 'family_expert', emoji: '👨‍👩‍👧‍👦', name: '家人圈', title: 'Family Circle', rule: '「家人和朋友」每個字都答對過', measure: records => records.countTopic('family_and_friends', records.wasRight) },
    { id: 'place_explorer', emoji: '🗺️', name: '地點探險家', title: 'Place Explorer', rule: '「地點和方向」每個字都練過', measure: records => records.countTopic('places_and_directions', records.wasPractised) },
    { id: 'school_ready', emoji: '📚', name: '準備上學', title: 'School Ready', rule: '「學校」每個字都答對過', measure: records => records.countTopic('school', records.wasRight) },
    { id: 'categories_3', emoji: '🧭', name: '探險家', title: 'Explorer', rule: '自己選主題，練完 3 個不同的主題', measure: records => [new Set(records.rounds.map(round => round.category).filter(category => TOPIC_LABELS[category])).size, 3] },
    { id: 'streak_3', emoji: '🎯', name: '越答越順', title: 'On a Roll!', rule: '連續答對 3 題', measure: records => [records.longestRightRun(), 3] },
    { id: 'daily_3', emoji: '📅', name: '每日英雄', title: 'Daily Hero', rule: '有 3 天練完「今天的練習」', measure: records => [records.finishedDays.length, 3] },
    { id: 'review_master', emoji: '🎓', name: '複習大師', title: 'Review Master', rule: '記牢 10 個字（在三個不同的日子拼對）', measure: records => [records.countMastered(), 10] },
    { id: 'streak_week', emoji: '🏆', name: '一週不間斷', title: 'Weekly Wonder', rule: '連續 7 天練完「今天的練習」', measure: records => [getLongestDayRun(records.finishedDays), 7] },
    { id: 'all_categories', emoji: '👑', name: '單字大師', title: 'Word Master', rule: '同一個級別的每個主題都練過', measure: records => records.countBestLevel() },
    { id: 'perfect_session', emoji: '💯', name: '滿分達人', title: 'Perfect Score!', rule: '一回「今天的練習」全部答對', measure: records => [records.perfectRounds().filter(round => round.category === 'today').length, 1] }
];

function getLongestDayRun(days) {
    let longest = 0;
    let run = 0;
    let previous = '';
    [...new Set(days)].sort().forEach((day) => {
        run = previous && addDays(previous, 1) === day ? run + 1 : 1;
        longest = Math.max(longest, run);
        previous = day;
    });
    return longest;
}

function readAwardRecords(vocabulary) {
    const reviews = getReviewWords();
    // The badges are about whole words. In Spelling Buds part of the word is on screen, in 日常生活
    // the story was just read, and 動詞變化 has records of its own.
    const rounds = getPracticeSessions().filter(round => round.completed && !['buds', 'routines', 'verbs'].includes(round.category));
    const progress = getProgress();
    const wasRight = word => reviews[word]?.correct > 0;
    const wordsOf = items => [...new Set(items.map(item => item.word))];
    return {
        rounds,
        finishedDays: [...new Set(Object.values(getPointsEntries()).filter(entry => entry.done).map(entry => entry.date))],
        wasRight,
        wasPractised: word => !!reviews[word],
        levelWords: level => wordsOf(Object.values(vocabulary[level] || {}).flat()),
        countTopic: (topic, isDone) => {
            const words = wordsOf(PRACTICE_LEVELS.flatMap(level => vocabulary[level]?.[topic] || []));
            return [words.filter(isDone).length, words.length];
        },
        countMastered: () => Object.values(reviews).filter(entry => getWordSchedule(entry.history).mastered).length,
        perfectRounds: () => rounds.filter(round => round.total > 0 && round.correct === round.total),
        longestRightRun: () => {
            let longest = 0;
            let run = 0;
            Object.values(reviews).flatMap(entry => entry.history).filter(evt => !evt.fromBuds && !evt.fromRoutine).sort((a, b) => a.ts - b.ts).forEach((evt) => {
                run = evt.correct ? run + 1 : 0;
                longest = Math.max(longest, run);
            });
            return longest;
        },
        // The level that is nearest to having all its topics practised.
        countBestLevel: () => PRACTICE_LEVELS.map((level) => {
            const topics = Object.keys(vocabulary[level] || {});
            return [topics.filter(topic => progress[level]?.[topic]?.total > 0).length, topics.length];
        }).sort((a, b) => b[0] / (b[1] || 1) - a[0] / (a[1] || 1))[0]
    };
}

const toAward = ({ measure, ...award }, [count, goal], isSaved) => {
    const earned = isSaved || (goal > 0 && count >= goal);
    return { ...award, goal, count: Math.min(count, goal), earned };
};

/* ---------- Badges ---------- */

function getSavedBadges() {
    try {
        const saved = JSON.parse(localStorage.getItem(BADGES_KEY) || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function listBadges(vocabulary, records = readAwardRecords(vocabulary)) {
    const saved = getSavedBadges();
    return BADGES.map(badge => toAward(badge, badge.measure(records), saved.includes(badge.id)));
}

/* ---------- Holiday challenges ---------- */

function getHolidayProgress(id) {
    const { wordsLearned, challengesCompleted } = readStoredObject(HOLIDAY_PROGRESS_KEY)[id] || {};
    return { wordsLearned: wordsLearned || [], challengesCompleted: challengesCompleted || [] };
}

const CHALLENGE_KINDS = {
    words: { rule: (name, goal) => `${name}的 ${goal} 個單字都答對過`, count: ({ words }) => words.length },
    days: { rule: (name, goal) => `有 ${goal} 天練完一回${name}單字`, count: ({ rounds }) => new Set(rounds.map(round => round.date)).size },
    streak: { rule: (name, goal) => `連續 ${goal} 天練完一回${name}單字`, count: ({ rounds }) => getLongestDayRun(rounds.map(round => round.date)) },
    rounds: { rule: (name, goal) => `練完 ${goal} 回${name}單字`, count: ({ rounds }) => rounds.length }
};

function getLearnedHolidayWords(id, reviews = getReviewWords()) {
    const { wordsLearned } = getHolidayProgress(id);
    return EVENTS[id].words.filter(word => wordsLearned.includes(word) || reviews[word]?.correct > 0);
}

function listHolidayChallenges(id, reviews = getReviewWords()) {
    const { name, words, challenges } = EVENTS[id];
    const { challengesCompleted } = getHolidayProgress(id);
    const done = {
        words: getLearnedHolidayWords(id, reviews),
        rounds: getPracticeSessions().filter(round => round.completed && round.category === id)
    };
    return challenges.map(({ kind, goal = words.length, ...challenge }) => toAward(
        { ...challenge, rule: CHALLENGE_KINDS[kind].rule(name, goal) }, [CHALLENGE_KINDS[kind].count(done), goal], challengesCompleted.includes(challenge.id)
    ));
}

// For the 節日冠軍 board: over all holidays that are celebrated.
function getHolidayScore() {
    const reviews = getReviewWords();
    return Object.keys(EVENTS).filter(id => !EVENTS[id].solemn).reduce((sum, id) => sum + getLearnedHolidayWords(id, reviews).length * HOLIDAY_SCORE.word
        + listHolidayChallenges(id, reviews).filter(item => item.earned).length * HOLIDAY_SCORE.challenge, 0);
}

/* ---------- Saving ---------- */

// Saves what the records show as reached and returns only what was not saved before.
function collectAwards(vocabulary) {
    const saved = getSavedBadges();
    const badges = listBadges(vocabulary).filter(badge => badge.earned && !saved.includes(badge.id));
    if (badges.length) writeStoredObject(BADGES_KEY, [...saved, ...badges.map(badge => badge.id)]);

    const reviews = getReviewWords();
    const progress = readStoredObject(HOLIDAY_PROGRESS_KEY);
    const before = JSON.stringify(progress);
    const challenges = Object.keys(EVENTS).filter(id => !EVENTS[id].solemn).flatMap((id) => {
        const { wordsLearned, challengesCompleted } = getHolidayProgress(id);
        const words = getLearnedHolidayWords(id, reviews).filter(word => !wordsLearned.includes(word));
        const reached = listHolidayChallenges(id, reviews).filter(item => item.earned && !challengesCompleted.includes(item.id));
        if (words.length || reached.length) {
            progress[id] = {
                ...progress[id],
                wordsLearned: [...wordsLearned, ...words],
                challengesCompleted: [...challengesCompleted, ...reached.map(item => item.id)]
            };
        }
        return reached;
    });
    if (JSON.stringify(progress) !== before) writeStoredObject(HOLIDAY_PROGRESS_KEY, progress);
    return { badges, challenges };
}
