// The learner's statistics: recall, a ranking of own rounds, the practice calendar,
// and where words go wrong. 紀錄 and the pages for the parent both use these.

// The first spelling of a word on a day counts when the word was practised on an
// earlier day and no hint was shown. That tells what was still known a day later.
// toPeriod turns a day into the week or month it is counted for.
function getRecall(toPeriod, reviews = getReviewWords()) {
    const periods = {};
    Object.values(reviews).forEach((entry) => {
        let firstDay = '';
        const spelledDays = new Set();
        entry.history.slice().sort((a, b) => a.ts - b.ts).forEach((evt) => {
            const day = getLocalDateKey(new Date(evt.ts));
            firstDay ||= day;
            if (evt.mode !== 'spelling' || evt.fromBuds || spelledDays.has(day)) return;
            spelledDays.add(day);
            if (day === firstDay || evt.hinted) return;
            const period = periods[toPeriod(day)] ||= { total: 0, correct: 0 };
            period.total++;
            if (evt.correct) period.correct++;
        });
    });
    return periods;
}

function getWeekReport(weekStart, sessions = getPracticeSessions(), recall = getRecall(getWeekStart)) {
    const inWeek = sessions.filter(entry => entry.seen > 0 && getWeekStart(entry.date) === weekStart);
    const sum = pick => inWeek.reduce((total, entry) => total + (Number(pick(entry)) || 0), 0);
    const { days, minutes } = sumPractice(date => getWeekStart(date) === weekStart);
    return {
        weekStart, days, minutes,
        fixed: sum(entry => entry.fixedWords?.length),
        repeated: sum(entry => entry.repeatedWords?.length),
        recall: recall[weekStart] || { total: 0, correct: 0 }
    };
}

const countAnswers = entry => entry.correct + (entry.wrongWords || []).length;

const ROUND_ORDERS = {
    recent: { label: '最近', compare: (a, b) => b.startedAt - a.startedAt },
    fixed: { label: '克服最多', compare: (a, b) => b.fixed - a.fixed || a.repeated - b.repeated || b.startedAt - a.startedAt },
    accurate: { label: '最準', compare: (a, b) => b.accuracy - a.accuracy || b.total - a.total || b.startedAt - a.startedAt },
    longest: { label: '練最久', compare: (a, b) => b.activeMs - a.activeMs || b.startedAt - a.startedAt }
};

// What was practised in a round. Rounds of the older practice page are named the same way.
function describeRoundSource({ category, level, phase }) {
    if (category === 'today') return '今天的練習';
    if (category === 'buds') return '每日 Spelling Buds';
    if (category === 'routines') return '日常生活';
    if (category === 'verbs') return '動詞變化';
    if (phase === 'review') return '還沒記牢的字';
    return [LEVEL_LABELS[level], category && getTopicLabel(category)].filter(Boolean).join(' ') || '自己選主題';
}

// Finished rounds only: a round left after one right answer would rank as 100%.
// Phonics words have no answers, so they count neither as right nor as wrong.
function rankRounds(order, sessions = getPracticeSessions()) {
    return sessions.filter(entry => entry.completed && countAnswers(entry) > 0).map(entry => ({
        id: entry.id,
        date: entry.date,
        startedAt: Number(entry.startedAt) || 0,
        activeMs: Number(entry.activeMs) || 0,
        total: countAnswers(entry),
        correct: entry.correct,
        accuracy: entry.correct / countAnswers(entry),
        fixed: (entry.fixedWords || []).length,
        repeated: (entry.repeatedWords || []).length,
        repeatedWords: entry.repeatedWords || [],
        source: describeRoundSource(entry)
    })).sort(ROUND_ORDERS[order].compare);
}

/* ---------- Calendar and levels ---------- */

const formatMonth = month => `${Number(month.slice(0, 4))} 年 ${Number(month.slice(5))} 月`;

function addMonths(month, count) {
    const [year, number] = month.split('-').map(Number);
    return getLocalDateKey(new Date(year, number - 1 + count, 1)).slice(0, 7);
}

function getLevelProgress(vocabulary) {
    const reviews = getReviewWords();
    return Object.entries(vocabulary).map(([level, categories]) => {
        const words = [...new Set(Object.values(categories).flat().map(item => item.word))];
        const practised = words.filter(word => reviews[word]);
        return {
            level, total: words.length, practised: practised.length,
            mastered: practised.filter(word => getWordSchedule(reviews[word].history).mastered).length
        };
    });
}

/* ---------- Where words go wrong ---------- */

function getSpellingAnalysis() {
    const entries = getNotebookEntries();
    const causes = {};
    const chunks = {};
    entries.forEach((entry) => {
        causes[entry.cause] = (causes[entry.cause] || 0) + 1;
        if (entry.cause === 'meaning') return;
        entry.typedAnswers.forEach(typed => getTellingChunks(entry.word, typed).forEach(({ letters, sound }) => {
            const chunk = chunks[`${letters}:${sound}`.toLowerCase()] ||= { letters: letters.toLowerCase(), sound, count: 0, words: [] };
            chunk.count++;
            if (!chunk.words.includes(entry.word)) chunk.words.push(entry.word);
        }));
    });
    return {
        causes,
        chunks: Object.values(chunks).sort((a, b) => b.words.length - a.words.length || b.count - a.count),
        words: entries.slice().sort((a, b) => b.misses - a.misses)
    };
}
