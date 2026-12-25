// Ranking of the registered users, kept by the server. Scores are sent after every
// finished round, see updateLeaderboardsOnFinish() in app.js.
const LEADERBOARD_TYPES = {
    WORDS_LEARNED: 'wordsLearned',
    PERFECT_SCORES: 'perfectScores'
};

const LEADERBOARD_TITLES = {
    [LEADERBOARD_TYPES.WORDS_LEARNED]: '答對的總次數',
    [LEADERBOARD_TYPES.PERFECT_SCORES]: '整回全對的次數'
};

// Resolves to { wordsLearned: [...], perfectScores: [...] }, or null when the server did not answer.
async function fetchLeaderboard() {
    const result = await fetchBackendJson('/api/leaderboard/list?boardType=all&limit=20');
    return result.ok ? result.data.types || {} : null;
}

function submitLeaderboardScore(boardType, score) {
    return fetchBackendJson('/api/leaderboard/submit', { method: 'POST', body: { boardType, score } });
}
