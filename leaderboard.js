// Ranking of the registered users, kept by the server. Scores are sent after every
// finished round, see updateLeaderboardsOnFinish() in app.js, and the holiday score after
// every sync, because the other device's words and rounds count too.
const LEADERBOARD_TYPES = {
    WORDS_LEARNED: 'wordsLearned',
    PERFECT_SCORES: 'perfectScores',
    EVENT_POINTS: 'eventPoints'
};

const LEADERBOARD_TITLES = {
    [LEADERBOARD_TYPES.WORDS_LEARNED]: '答對的總次數',
    [LEADERBOARD_TYPES.PERFECT_SCORES]: '整回全對的次數',
    [LEADERBOARD_TYPES.EVENT_POINTS]: '節日冠軍'
};

// Resolves to { wordsLearned: [...], perfectScores: [...], eventPoints: [...] }, or null when the server did not answer.
async function fetchLeaderboard() {
    const result = await fetchBackendJson('/api/leaderboard/list?boardType=all&limit=20');
    return result.ok ? result.data.types || {} : null;
}

function submitLeaderboardScore(boardType, score) {
    return fetchBackendJson('/api/leaderboard/submit', { method: 'POST', body: { boardType, score } });
}

let sentHolidayScore = 0;

async function sendHolidayScore() {
    const score = getHolidayScore();
    if (!isRegisteredSession() || score <= sentHolidayScore) return;
    const { ok } = await submitLeaderboardScore(LEADERBOARD_TYPES.EVENT_POINTS, score);
    if (ok) sentHolidayScore = score;
}
