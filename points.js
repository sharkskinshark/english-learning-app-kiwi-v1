// Encouragement points for 今天 rounds, and the rewards they can be traded for.
// Each round is kept as one short entry and all totals are worked out from the
// entries, so merging two devices can never count a round twice.
const POINTS_KEY = 'englishAppPoints'; // { sessionId: { date, start, done, first, corrected, fixed, mastered: [] } }
const REWARDS_KEY = 'englishAppRewards'; // { rewards: { id: {...} }, requests: { id: {...} } }
const PARENT_PIN_KEY = 'englishAppParentPin'; // stays on this device, never synced

const POINT_RULES = {
    rounds: [10, 5], // first and second finished round of a day, later ones earn nothing
    first: { each: 1, dailyMax: 10 }, // spelled right the first time, so that a round without mistakes earns the most
    corrected: { each: 1, dailyMax: 5 },
    fixed: { each: 3, dailyMax: 15 },
    mastered: { each: 5, dailyMax: 15 },
    week: { days: 4, points: 20 },
    buds: 5, // the daily Spelling Buds, once a day
    budsClean: { each: 1, dailyMax: 5 }, // words without a wrong guess
    cards: 5, // all flashcards of a week, once a week
    routine: 5, // all practice of a 日常生活 story, once a day; ticks earn nothing
    verbs: 5, // the daily 動詞變化 round, once a day
    verbsClean: { each: 1, dailyMax: 5 }, // both questions right after a lesson
    verbsFixed: { each: 5, dailyMax: 10 }, // an often-made mistake that is gone
    verbsLearned: 10 // a rule that is learned, once per rule
};

function readStoredObject(key) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '{}');
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        return {};
    }
}

function writeStoredObject(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        return false; // private mode / quota
    }
}

/* ---------- Earning ---------- */

function toPointsEntry(session) {
    return {
        date: session.date,
        start: Number(session.startedAt) || 0,
        done: !!session.completed,
        first: Math.max(0, (Number(session.correct) || 0) - (Number(session.retyped) || 0)),
        corrected: (session.correctedWords || []).length,
        fixed: (session.fixedWords || []).length,
        mastered: session.masteredWords || []
    };
}

function mergePointsData(localValue, remoteValue) {
    const merged = { ...(remoteValue || {}) };
    Object.entries(localValue || {}).forEach(([id, entry]) => {
        const other = merged[id];
        // The same round can only have grown since the other copy was made.
        const size = item => (item.first || 0) + item.corrected + item.fixed + item.mastered.length;
        const isOlder = other && ((other.done && !entry.done) || (other.done === entry.done && size(other) > size(entry)));
        if (!isOlder) merged[id] = entry;
    });
    return merged;
}

// The session log drops its oldest rounds, the points must not. So each 今天
// round is copied here while it is still in the log. Until then the log is right:
// after a sync it drops a fix that two devices both recorded.
function getPointsEntries() {
    const stored = readStoredObject(POINTS_KEY);
    const fromSessions = {};
    getPracticeSessions().filter(session => session.category === 'today' && session.seen > 0).forEach((session) => {
        fromSessions[session.id] = toPointsEntry(session);
    });
    const entries = { ...stored, ...fromSessions };
    if (JSON.stringify(entries) !== JSON.stringify(stored)) writeStoredObject(POINTS_KEY, entries);
    return entries;
}

function getWeekStart(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return addDays(dateKey, -((new Date(year, month - 1, day).getDay() + 6) % 7));
}

// Points of every day and week, by reason.
function getPointsSummary(entries = getPointsEntries()) {
    const days = {};
    const weekDays = {};
    const masteredBefore = new Set();
    Object.values(entries).sort((a, b) => a.start - b.start).forEach((entry) => {
        const day = days[entry.date] ||= { rounds: 0, first: 0, corrected: 0, fixed: 0, mastered: 0 };
        if (entry.done) {
            day.rounds++;
            (weekDays[getWeekStart(entry.date)] ||= new Set()).add(entry.date);
        }
        day.first += entry.first || 0; // entries from before this rule have none
        day.corrected += entry.corrected;
        day.fixed += entry.fixed;
        entry.mastered.forEach((word) => {
            if (masteredBefore.has(word)) return; // once per word
            masteredBefore.add(word);
            day.mastered++;
        });
    });

    const capped = (rule, count) => Math.min(rule.each * count, rule.dailyMax);
    const byReason = { rounds: 0, first: 0, corrected: 0, fixed: 0, mastered: 0, week: 0, buds: 0, budsClean: 0, cards: 0, routine: 0, verbs: 0, verbsClean: 0, verbsFixed: 0, verbsLearned: 0 };
    const byDay = {};
    Object.entries(days).forEach(([date, day]) => {
        const points = {
            rounds: POINT_RULES.rounds.slice(0, day.rounds).reduce((sum, value) => sum + value, 0),
            first: capped(POINT_RULES.first, day.first),
            corrected: capped(POINT_RULES.corrected, day.corrected),
            fixed: capped(POINT_RULES.fixed, day.fixed),
            mastered: capped(POINT_RULES.mastered, day.mastered)
        };
        byDay[date] = Object.values(points).reduce((sum, value) => sum + value, 0);
        Object.keys(points).forEach((reason) => { byReason[reason] += points[reason]; });
    });
    Object.entries(weekDays).forEach(([, dates]) => {
        if (dates.size < POINT_RULES.week.days) return;
        byReason.week += POINT_RULES.week.points;
        const reachedOn = [...dates].sort()[POINT_RULES.week.days - 1];
        byDay[reachedOn] += POINT_RULES.week.points;
    });
    const add = (reason, date, points) => {
        byReason[reason] += points;
        if (points) byDay[date] = (byDay[date] || 0) + points;
    };
    const buds = getBudsData();
    Object.entries(buds.days).forEach(([date, day]) => {
        add('buds', date, day.done ? POINT_RULES.buds : 0);
        add('budsClean', date, capped(POINT_RULES.budsClean, day.clean.length));
    });
    Object.values(buds.cardWeeks).forEach(date => add('cards', date, POINT_RULES.cards));
    Object.entries(getRoutineData().days).forEach(([date, day]) => add('routine', date, isRoutineDay(day) ? POINT_RULES.routine : 0));
    const verbs = getVerbsData();
    Object.entries(verbs.days).forEach(([date, day]) => {
        add('verbs', date, day.done ? POINT_RULES.verbs : 0);
        add('verbsClean', date, capped(POINT_RULES.verbsClean, (day.clean || []).length));
        add('verbsFixed', date, capped(POINT_RULES.verbsFixed, (day.fixed || []).length));
    });
    Object.values(verbs.learned).forEach(date => add('verbsLearned', date, POINT_RULES.verbsLearned));
    return { byReason, byDay, earned: Object.values(byReason).reduce((sum, value) => sum + value, 0) };
}

/* ---------- Rewards ---------- */

function getRewardData() {
    const data = readStoredObject(REWARDS_KEY);
    return { rewards: data.rewards || {}, requests: data.requests || {} };
}

function mergeRewardData(localValue, remoteValue) {
    const newest = (a = {}, b = {}) => {
        const merged = { ...a };
        Object.entries(b).forEach(([id, item]) => {
            if (!merged[id] || item.updatedAt > merged[id].updatedAt) merged[id] = item;
        });
        return merged;
    };
    return {
        rewards: newest(remoteValue?.rewards, localValue?.rewards),
        requests: newest(remoteValue?.requests, localValue?.requests)
    };
}

function saveRewardItem(kind, id, changes) {
    const data = getRewardData();
    data[kind][id] = { ...data[kind][id], ...changes, updatedAt: Date.now() };
    const saved = writeStoredObject(REWARDS_KEY, data);
    if (saved) scheduleAccountSync();
    return saved;
}

const newItemId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const addReward = (title, cost) => saveRewardItem('rewards', newItemId(), { title, cost });
// Kept as a marker, so that another device does not bring the reward back.
const removeReward = id => saveRewardItem('rewards', id, { removed: true });

function listRewards() {
    return Object.entries(getRewardData().rewards).map(([id, reward]) => ({ id, ...reward }))
        .filter(reward => !reward.removed).sort((a, b) => a.cost - b.cost);
}

function listRewardRequests() {
    return Object.entries(getRewardData().requests).map(([id, request]) => ({ id, ...request }))
        .sort((a, b) => b.askedAt - a.askedAt);
}

// Points of an open request are set aside, and come back if the parent says no.
// Two devices can ask for the same points before they sync, so the requests can
// add up to more than there is. Then nothing is left, and not all can be approved.
function getPointsBalance() {
    const { earned } = getPointsSummary();
    const sum = status => listRewardRequests().filter(request => request.status === status).reduce((total, request) => total + request.cost, 0);
    const spent = sum('approved');
    const held = sum('pending');
    return { earned, spent, held, available: Math.max(0, earned - spent - held) };
}

// The title and cost are copied, so a later change of the reward does not alter it.
function requestReward(rewardId) {
    const reward = listRewards().find(item => item.id === rewardId);
    if (!reward || reward.cost > getPointsBalance().available) return false;
    return saveRewardItem('requests', newItemId(), {
        rewardId, title: reward.title, cost: reward.cost, askedAt: Date.now(), status: 'pending'
    });
}

function canApproveRequest(request) {
    const { earned, spent } = getPointsBalance();
    return request.cost <= earned - spent;
}

function decideRewardRequest(id, approved) {
    const request = getRewardData().requests[id];
    if (request?.status !== 'pending' || (approved && !canApproveRequest(request))) return false;
    return saveRewardItem('requests', id, { status: approved ? 'approved' : 'declined', decidedAt: Date.now() });
}

/* ---------- Parent PIN ---------- */

// A light lock against taps by the child, not real security.
const getParentPin = () => readStoredObject(PARENT_PIN_KEY);
const setParentPin = pin => writeStoredObject(PARENT_PIN_KEY, { ...getParentPin(), pin });
const resetParentPin = () => writeStoredObject(PARENT_PIN_KEY, { resetAt: Date.now() });
