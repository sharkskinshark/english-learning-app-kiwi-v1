// Compares the learner with their own past: weekly recall and a ranking of rounds.

// The first spelling of a word on a day counts when the word was practised on an
// earlier day and no hint was shown. That tells what was still known a day later.
function getWeeklyRecall(reviews = getReviewWords()) {
    const weeks = {};
    Object.values(reviews).forEach((entry) => {
        let firstDay = '';
        const spelledDays = new Set();
        entry.history.slice().sort((a, b) => a.ts - b.ts).forEach((evt) => {
            const day = getLocalDateKey(new Date(evt.ts));
            firstDay ||= day;
            if (evt.mode !== 'spelling' || spelledDays.has(day)) return;
            spelledDays.add(day);
            if (day === firstDay || evt.hinted) return;
            const week = weeks[getWeekStart(day)] ||= { total: 0, correct: 0 };
            week.total++;
            if (evt.correct) week.correct++;
        });
    });
    return weeks;
}

function getWeekReport(weekStart, sessions = getPracticeSessions(), recall = getWeeklyRecall()) {
    const inWeek = sessions.filter(entry => entry.seen > 0 && getWeekStart(entry.date) === weekStart);
    const sum = pick => inWeek.reduce((total, entry) => total + (Number(pick(entry)) || 0), 0);
    return {
        weekStart,
        days: new Set(inWeek.map(entry => entry.date)).size,
        minutes: Math.round(sum(entry => entry.activeMs) / 60000),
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
        isToday: entry.category === 'today'
    })).sort(ROUND_ORDERS[order].compare);
}
