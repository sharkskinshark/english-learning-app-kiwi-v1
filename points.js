// Encouragement points for the daily practice, and the rewards they can be traded for.
// Each round is kept as one short entry and all totals are worked out from the
// entries, so merging two devices can never count a round twice.
const POINTS_KEY = 'englishAppPoints'; // { sessionId: { date, start, done, first, corrected, fixed, mastered: [] } }
const REWARDS_KEY = 'englishAppRewards'; // { rewards: { id: {...} }, requests: { id: {...} }, settings: { redeemMax, pin, pinReset } }
const PARENT_PIN_KEY = 'englishAppParentPin'; // wrong tries on this device, never synced

// Doing all four parts of a day once gives POINTS_FULL_DAY, right or wrong. What was right,
// or better than before, gives a bonus on top. The parts in MUST_DO are asked for every
// day, 日常生活 on school days too.
const POINTS_FULL_DAY = 50;
const BONUS_DAILY_MAX = 30;
const MUST_DO = ['today', 'buds', 'verbs'];
const getMustDo = (date = getLocalDateKey()) => (isSchoolDay(date) ? [...MUST_DO, 'routine'] : MUST_DO);
const POINT_RULES = {
    rounds: 20, // the first finished round of a day
    again: 5, // the second one, later ones earn nothing
    first: { each: 1, dailyMax: 10 }, // spelled right the first time
    corrected: { each: 1, dailyMax: 5 },
    fixed: { each: 3, dailyMax: 15 },
    mastered: { each: 5, dailyMax: 15 },
    week: { days: 4, points: 20 }, // days with every must-do part
    buds: 10, // the daily Spelling Buds, once a day
    budsClean: { each: 1, dailyMax: 5 }, // words without a wrong guess
    cards: 5, // all flashcards of a week, once a week
    routine: 10, // all practice of a 日常生活 story, once a day; ticks earn nothing
    verbs: 10, // the daily 動詞變化 round or the first check, once a day
    verbsClean: { each: 1, dailyMax: 5 }, // both questions right after a lesson
    verbsFixed: { each: 5, dailyMax: 10 }, // an often-made mistake that is gone
    verbsLearned: 10 // a rule that is learned, once per rule
};
// All totals are worked out again from the records each time, so a day keeps the rules of its
// time. Before this day there was no full day, no limit for all bonuses together, a week
// ran from Monday and counted the days with a finished round, and these parts gave less.
// Set it to the day the rules go live, and add another step like this for the next change.
const POINT_RULES_SINCE = '2026-12-27';
const OLD_POINT_RULES = { ...POINT_RULES, rounds: 10, buds: 5, routine: 5, verbs: 5 };
const hasNewPointRules = date => date >= POINT_RULES_SINCE;
const getPointRules = date => (hasNewPointRules(date) ? POINT_RULES : OLD_POINT_RULES);

// The parts of the practice, and the reasons for points in each. "done" is the one for doing it.
const POINT_AREAS = [
    { id: 'today', name: '今天的練習', done: 'rounds', reasons: ['rounds', 'again', 'first', 'corrected', 'fixed', 'mastered'] },
    { id: 'buds', name: 'Spelling Buds', done: 'buds', reasons: ['buds', 'budsClean'] },
    { id: 'verbs', name: '動詞變化', done: 'verbs', reasons: ['verbs', 'verbsClean', 'verbsFixed', 'verbsLearned'] },
    { id: 'routine', name: '日常生活', done: 'routine', reasons: ['routine'] },
    { id: 'week', name: '每週獎勵', reasons: ['week', 'cards'] }
];
const DAILY_AREAS = POINT_AREAS.filter(area => area.done);
const POINT_LABELS = {
    rounds: '練完第一回', again: '練完第二回', first: '第一次就拼對', corrected: '當場訂正', fixed: '克服以前的錯誤', mastered: '把字記牢',
    buds: '完成每日 Spelling Buds', budsClean: '沒有猜錯的字',
    verbs: '練完一回動詞變化', verbsClean: '看完動詞教學，再練都答對', verbsFixed: '改掉常犯的動詞錯誤', verbsLearned: '學會一條動詞規則',
    routine: '完成日常生活的練習', week: `一週有 ${POINT_RULES.week.days} 天做完必練`, cards: '背完一輪本週字卡'
};
const BONUS_REASONS = ['again', 'first', 'corrected', 'fixed', 'mastered', 'budsClean', 'verbsClean', 'verbsFixed'];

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

// Points by day and reason: { date: { reason: points } }, without zeros.
function getPointsByDay(entries = getPointsEntries()) {
    const byDay = {};
    const add = (date, reason, points) => {
        if (points > 0) (byDay[date] ||= {})[reason] = (byDay[date][reason] || 0) + points;
    };
    const addCounted = (date, reason, count) => {
        const rule = getPointRules(date)[reason];
        add(date, reason, Math.min(rule.each * count, rule.dailyMax));
    };

    const days = {};
    const masteredBefore = new Set();
    Object.values(entries).sort((a, b) => a.start - b.start).forEach((entry) => {
        const day = days[entry.date] ||= { rounds: 0, first: 0, corrected: 0, fixed: 0, mastered: 0 };
        if (entry.done) day.rounds++;
        day.first += entry.first || 0; // entries from before this rule have none
        day.corrected += entry.corrected;
        day.fixed += entry.fixed;
        entry.mastered.forEach((word) => {
            if (masteredBefore.has(word)) return; // once per word
            masteredBefore.add(word);
            day.mastered++;
        });
    });
    Object.entries(days).forEach(([date, day]) => {
        if (day.rounds > 0) add(date, 'rounds', getPointRules(date).rounds);
        if (day.rounds > 1) add(date, 'again', getPointRules(date).again);
        ['first', 'corrected', 'fixed', 'mastered'].forEach(reason => addCounted(date, reason, day[reason]));
    });

    const buds = getBudsData();
    Object.entries(buds.days).forEach(([date, day]) => {
        if (day.done) add(date, 'buds', getPointRules(date).buds);
        addCounted(date, 'budsClean', day.clean.length);
    });
    Object.entries(getRoutineData().days).forEach(([date, day]) => {
        const stories = hasNewPointRules(date) ? ROUTINE_STORIES.filter(story => isStoryOfDay(story, date)) : ROUTINE_STORIES;
        if (isRoutineDay(day, stories)) add(date, 'routine', getPointRules(date).routine);
    });
    const verbs = getVerbsData();
    Object.entries(verbs.days).forEach(([date, day]) => {
        if (day.done) add(date, 'verbs', getPointRules(date).verbs);
        addCounted(date, 'verbsClean', (day.clean || []).length);
        addCounted(date, 'verbsFixed', (day.fixed || []).length);
    });

    Object.entries(byDay).filter(([date]) => hasNewPointRules(date)).forEach(([, day]) => {
        let left = BONUS_DAILY_MAX;
        BONUS_REASONS.filter(reason => day[reason]).forEach((reason) => {
            day[reason] = Math.min(day[reason], left);
            left -= day[reason];
            if (!day[reason]) delete day[reason];
        });
    });

    // These come on top of the daily limit.
    Object.values(verbs.learned).forEach(date => add(date, 'verbsLearned', getPointRules(date).verbsLearned));
    Object.values(buds.cardWeeks).forEach(date => add(date, 'cards', getPointRules(date).cards));
    const { oldWeeks, weeks } = getGoalWeeks(byDay);
    const reachedOn = [
        ...Object.values(oldWeeks).map(dates => dates[POINT_RULES.week.days - 1]),
        ...Object.values(weeks).map(dates => dates.find((date, i) => i >= POINT_RULES.week.days - 1 && hasNewPointRules(date)))
    ];
    reachedOn.filter(Boolean).forEach(date => add(date, 'week', getPointRules(date).week.points));
    return byDay;
}

const isPartDone = (id, day = {}) => !!day[POINT_AREAS.find(area => area.id === id).done];

// A day that counts for the goal of the week.
const isGoalDay = (date, byDay) => (hasNewPointRules(date) ? getMustDo(date) : ['today']).every(id => isPartDone(id, byDay[date]));

// The days that count for the goal, by the first day of their week. Weeks run from Saturday to
// Friday, like the counting of the points. In the week in which the rules change, days from
// before still count, unless they already gave the reward of an old week.
function getGoalWeeks(byDay) {
    const group = (dates, getStart) => dates.reduce((found, date) => {
        (found[getStart(date)] ||= []).push(date);
        return found;
    }, {});
    const dates = Object.keys(byDay).filter(date => isGoalDay(date, byDay)).sort();
    const oldWeeks = group(dates.filter(date => !hasNewPointRules(date)), getWeekStart);
    const rewarded = Object.values(oldWeeks).filter(({ length }) => length >= POINT_RULES.week.days).flat();
    const since = getReportSaturday(POINT_RULES_SINCE);
    return { oldWeeks, weeks: group(dates.filter(date => date >= since && !rewarded.includes(date)), getReportSaturday) };
}
const countGoalDays = (byDay = getPointsByDay()) => (getGoalWeeks(byDay).weeks[getReportSaturday()] || []).length;

// Points for doing the parts of a day, out of POINTS_FULL_DAY.
const getDonePoints = (day = {}) => DAILY_AREAS.reduce((sum, { done }) => sum + (day[done] || 0), 0);
const getAreaPoints = (day = {}, id = '') => POINT_AREAS.filter(area => !id || area.id === id).flatMap(area => area.reasons)
    .reduce((sum, reason) => sum + (day[reason] || 0), 0);

const getBonusPoints = (day = {}) => BONUS_REASONS.reduce((sum, reason) => sum + (day[reason] || 0), 0);

function getPointsSummary() {
    const days = getPointsByDay();
    const byReason = Object.fromEntries(Object.keys(POINT_LABELS).map(reason => [reason, 0]));
    Object.values(days).forEach(day => Object.entries(day).forEach(([reason, points]) => { byReason[reason] += points; }));
    const byDay = Object.fromEntries(Object.entries(days).map(([date, day]) => [date, getAreaPoints(day)]));
    return { byReason, byDay, earned: Object.values(byReason).reduce((sum, value) => sum + value, 0) };
}

// What to practise next: a must-do part that is missing today, else the part that was
// practised least this week. Points do not show what is weak, so the reason comes from the records.
function suggestPractice(today = getLocalDateKey(), byDay = getPointsByDay()) {
    const saturday = getReportSaturday(today);
    const missing = DAILY_AREAS.filter(({ id }) => !isPartDone(id, byDay[today]));
    const daysThisWeek = id => Object.keys(byDay).filter(date => date >= saturday && date <= today && isPartDone(id, byDay[date])).length;
    const mustDo = missing.filter(({ id }) => getMustDo(today).includes(id)).sort((a, b) => daysThisWeek(a.id) - daysThisWeek(b.id));
    const area = mustDo[0] || missing[0];
    return area ? { area, isMustDo: getMustDo(today).includes(area.id), points: getPointRules(today)[area.done], days: daysThisWeek(area.id) } : null;
}

/* ---------- Rewards ---------- */

// The four prizes every account starts with, as examples. The parent of each account fills in
// their own in 家長設定. A prize by the hour (maxHours) gives one hour for a trade, and another
// hour costs the same points again.
const PRIZE_HOURS = 2;
const DEFAULT_REWARDS = {
    'default-1': { rank: '首獎', title: '玩遊戲', cost: 300, maxHours: PRIZE_HOURS },
    'default-2': { rank: '二獎', title: '出去吃一餐', cost: 200 },
    'default-3': { rank: '三獎', title: '看卡通', cost: 120 },
    'default-4': { rank: '四獎', title: '一起去運動', cost: 80 }
};

// Points are counted every Friday evening for the week from Saturday to Friday. From then
// until the end of Sunday they can be traded, up to a limit, and each reward once. Only a
// further hour of the same reward may go over the limit.
const REDEEM_FROM_HOUR = 18;
const DEFAULT_REDEEM_MAX = 300;

// Made-up points and trades for a look at the rewards on a preview address. They stay in
// memory: nothing is stored or synced, and the real records are not touched.
let rewardDemo = null; // { data, earned, weekPoints, start, startedAt }
const isRewardDemo = () => !!rewardDemo;
const getRewardTime = () => (rewardDemo ? rewardDemo.start + Date.now() - rewardDemo.startedAt : Date.now());

function startRewardDemo() {
    const friday = new Date();
    friday.setDate(friday.getDate() + (5 - friday.getDay() + 7) % 7);
    friday.setHours(REDEEM_FROM_HOUR + 1, 0, 0, 0);
    const start = friday.getTime();
    const weeksAgo = weeks => new Date(start).setDate(friday.getDate() - 7 * weeks);
    const [, second, third, fourth] = Object.entries(DEFAULT_REWARDS).map(([rewardId, { title, cost }]) => ({ rewardId, title, cost, maxHours: 1 }));
    const past = (reward, weeks, status, left) => ({ ...reward, askedAt: weeksAgo(weeks), status, decidedAt: weeksAgo(weeks) + 600000, left, updatedAt: weeksAgo(weeks) });
    rewardDemo = {
        start, startedAt: Date.now(), earned: 1000, weekPoints: 340,
        data: {
            rewards: getRewardData().rewards, settings: { redeemMax: { points: getRedeemMax() } }, // asks for a PIN of its own
            requests: { 'demo-1': past(third, 3, 'approved', 90), 'demo-2': past(second, 2, 'declined'), 'demo-3': past(second, 1, 'approved', 340), 'demo-4': past(fourth, 1, 'declined') }
        }
    };
}

const stopRewardDemo = () => { rewardDemo = null; };

function getRewardData() {
    if (rewardDemo) return structuredClone(rewardDemo.data);
    const data = readStoredObject(REWARDS_KEY);
    return { rewards: data.rewards || {}, requests: data.requests || {}, settings: data.settings || {} };
}

function mergeRewardData(localValue, remoteValue) {
    const newest = (a = {}, b = {}) => {
        const merged = { ...a };
        Object.entries(b).forEach(([id, item]) => {
            if (!merged[id] || item.updatedAt > merged[id].updatedAt) merged[id] = item;
        });
        return merged;
    };
    const pin = mergePin(remoteValue?.settings?.pin, localValue?.settings?.pin);
    return {
        rewards: newest(remoteValue?.rewards, localValue?.rewards),
        requests: newest(remoteValue?.requests, localValue?.requests),
        settings: { ...newest(remoteValue?.settings, localValue?.settings), ...(pin && { pin }) }
    };
}

function saveRewardItem(kind, id, changes) {
    const data = getRewardData();
    data[kind][id] = { ...data[kind][id], ...changes, updatedAt: Date.now() };
    if (rewardDemo) {
        rewardDemo.data = data;
        return true;
    }
    const saved = writeStoredObject(REWARDS_KEY, data);
    if (saved) scheduleAccountSync();
    return saved;
}

const newItemId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const saveReward = (title, cost, id = newItemId()) => saveRewardItem('rewards', id, { title, cost, removed: false });
// Kept as a marker, so that another device does not bring the reward back.
const removeReward = id => saveRewardItem('rewards', id, { removed: true });

// The four prizes as the parent set them. One without a title is not offered.
function listPrizes() {
    const { rewards } = getRewardData();
    return Object.entries(DEFAULT_REWARDS).map(([id, prize]) => {
        const { removed, ...reward } = { id, ...prize, ...rewards[id] };
        return removed ? { ...reward, title: '' } : reward;
    });
}

// Changes what the prizes are, not their points. Only a changed prize is written, so that an
// untouched one does not replace a newer one from another device.
function savePrizes(prizes) {
    const before = Object.fromEntries(listPrizes().map(prize => [prize.id, prize]));
    return prizes.every(({ id, title, byHour }) => {
        const { title: oldTitle, maxHours = 1 } = before[id];
        const hours = byHour ? PRIZE_HOURS : 1;
        if (title === oldTitle && hours === maxHours) return true;
        return saveRewardItem('rewards', id, title ? { title, maxHours: hours, removed: false } : { removed: true });
    });
}

const hasOwnPrizes = () => Object.keys(DEFAULT_REWARDS).some(id => getRewardData().rewards[id]);
const nameReward = ({ title, maxHours }) => (maxHours > 1 ? `${title}，1 小時` : title);
const describeExtraHour = () => (listRewards().some(({ maxHours }) => maxHours > 1)
    ? `按小時算的獎項可以再換 1 小時，最多 ${PRIZE_HOURS} 小時，加的那 1 小時不受上限限制。` : '');

const getRedeemMax = () => getRewardData().settings.redeemMax?.points || DEFAULT_REDEEM_MAX;
const setRedeemMax = points => saveRewardItem('settings', 'redeemMax', { points });

// The one that needs the most points comes first.
function listRewards() {
    return Object.entries({ ...DEFAULT_REWARDS, ...getRewardData().rewards }).map(([id, reward]) => ({ id, ...DEFAULT_REWARDS[id], ...reward }))
        .filter(reward => !reward.removed).sort((a, b) => b.cost - a.cost);
}

function listRewardRequests() {
    return Object.entries(getRewardData().requests).map(([id, request]) => ({ id, ...request }))
        .sort((a, b) => b.askedAt - a.askedAt);
}

// The Friday of the weekend in which points can be traded at this time, or '' on other days.
function getRedeemFriday(time = getRewardTime()) {
    const date = new Date(time);
    const daysSinceFriday = (date.getDay() + 2) % 7;
    if (daysSinceFriday > 2 || (daysSinceFriday === 0 && date.getHours() < REDEEM_FROM_HOUR)) return '';
    return addDays(getLocalDateKey(date), -daysSinceFriday);
}

// The week that is counted: the finished one while points can be traded, else the running one.
function getSettledWeek(byDay = getPointsByDay()) {
    const friday = getRedeemFriday();
    const start = getReportSaturday(friday || getLocalDateKey(new Date(getRewardTime())));
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    return { isOpen: !!friday, start, end: days[6], points: rewardDemo ? rewardDemo.weekPoints : days.reduce((sum, date) => sum + getAreaPoints(byDay[date]), 0) };
}

// Points of an open request are set aside, and come back if the parent says no.
// Two devices can ask for the same points before they sync, so the requests can
// add up to more than there is. Then nothing is left, and not all can be approved.
function getPointsBalance() {
    const { earned } = rewardDemo || getPointsSummary();
    const sum = status => listRewardRequests().filter(request => request.status === status).reduce((total, request) => total + request.cost, 0);
    const spent = sum('approved');
    const held = sum('pending');
    return { earned, spent, held, available: Math.max(0, earned - spent - held) };
}

// What was traded, or asked for, on the weekend of this Friday.
const listTraded = (friday, statuses = ['approved', 'pending']) => listRewardRequests()
    .filter(request => statuses.includes(request.status) && friday && getRedeemFriday(request.askedAt) === friday);
const getRedeemUsed = (friday, statuses) => listTraded(friday, statuses).reduce((sum, { cost }) => sum + cost, 0);
const getRedeemLeft = (friday, statuses) => Math.max(0, getRedeemMax() - getRedeemUsed(friday, statuses));

const countTraded = (rewardId, friday, statuses) => listTraded(friday, statuses).filter(request => request.rewardId === rewardId).length;

// Why a reward cannot be asked for now, or '' when it can.
function getRewardBlock({ id, cost, maxHours = 1 }, available = getPointsBalance().available) {
    const friday = getRedeemFriday();
    if (cost > getRedeemMax()) return '超過每週上限';
    const times = countTraded(id, friday);
    if (times >= maxHours) return maxHours > 1 ? `這週換滿 ${maxHours} 小時了` : '這週換過了';
    if (cost > available) return `還差 ${cost - available} 點`;
    if (!friday) return '點數夠了，週五晚上可以換';
    if (!times && cost > getRedeemLeft(friday)) return `這週只能再換 ${getRedeemLeft(friday)} 點`;
    return '';
}

// The title and cost are copied, so a later change of the reward does not alter it.
function requestReward(rewardId) {
    const reward = listRewards().find(item => item.id === rewardId);
    if (!reward || getRewardBlock(reward)) return false;
    return saveRewardItem('requests', newItemId(), {
        rewardId, title: nameReward(reward), cost: reward.cost, maxHours: reward.maxHours || 1, askedAt: getRewardTime(), status: 'pending'
    });
}

// Why a request cannot be approved, or ''. The limits are checked again here, because two
// devices can both ask before they sync. Requests from before the limits have no Friday.
function getApprovalBlock(request) {
    const { earned, spent } = getPointsBalance();
    if (request.cost > earned - spent) return '點數不夠，現在不能同意。';
    const friday = getRedeemFriday(request.askedAt);
    if (!friday || !hasNewPointRules(friday)) return '';
    const times = countTraded(request.rewardId, friday, ['approved']);
    if (times >= (request.maxHours || 1)) return times > 1 ? `那一週已經換滿 ${times} 小時。` : '那一週已經換過這一項。';
    return !times && request.cost > getRedeemLeft(friday, ['approved']) ? '超過那一週的兌換上限。' : '';
}

function decideRewardRequest(id, approved) {
    const request = getRewardData().requests[id];
    if (request?.status !== 'pending' || (approved && getApprovalBlock(request))) return false;
    const { earned, spent } = getPointsBalance();
    // What was left after this trade is kept, for the list of trades.
    return saveRewardItem('requests', id, { status: approved ? 'approved' : 'declined', decidedAt: getRewardTime(), ...(approved && { left: earned - spent - request.cost }) });
}

/* ---------- Parent PIN ---------- */

// It keeps a child from saying yes to their own request. Only a salted hash is kept, with the
// rewards of the account, so that every device asks for the same PIN. Four digits can still be
// guessed by someone who reads the browser storage: it is a lock for a child, not for a thief.
const PIN_TRIES = 5;
const PIN_PAUSE_MS = 5 * 60 * 1000;
const PIN_RESET_WAIT_MS = 24 * 60 * 60 * 1000;

const getPinTries = () => (rewardDemo ? rewardDemo.pinTries || {} : readStoredObject(PARENT_PIN_KEY));
const setPinTries = (tries) => {
    if (rewardDemo) rewardDemo.pinTries = tries;
    else writeStoredObject(PARENT_PIN_KEY, tries);
};
// Until December 2026 the PIN was kept as typed, on one device. It is replaced once it is entered.
const getOldPin = () => getPinTries().pin || '';
const hasParentPin = () => !!(getRewardData().settings.pin || getOldPin());
const getPinPause = () => Math.max(0, (getPinTries().until || 0) - Date.now());

async function hashPin(pin, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 200000 }, key, 256);
    return [...new Uint8Array(bits)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

// The email of the parent is saved with the PIN: a forgotten PIN is replaced with a code mailed there.
const getParentEmail = () => getRewardData().settings.pin?.email || '';
const isEmail = email => email.length <= 254 && /^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(email);

async function setParentPin(pin, email = getParentEmail()) {
    const demo = rewardDemo;
    try {
        const salt = crypto.randomUUID();
        const hash = await hashPin(pin, salt);
        if (demo !== rewardDemo) return false;
        const change = (getRewardData().settings.pin?.change || 0) + 1;
        if (!saveRewardItem('settings', 'pin', { salt, hash, change, email })) return false;
    } catch {
        return false; // no Web Crypto on this address
    }
    if (getPinReset()) saveRewardItem('settings', 'pinReset', { askedAt: 0 });
    setPinTries({});
    return true;
}

// The right PIN also calls off a reset that someone asked for.
async function checkParentPin(pin) {
    if (getPinPause()) return false;
    const { pin: saved } = getRewardData().settings;
    const isRight = saved ? await hashPin(pin, saved.salt) === saved.hash : pin === getOldPin();
    if (!isRight) {
        const tries = getPinTries();
        const count = (tries.count || 0) + 1;
        setPinTries({ ...tries, count: count % PIN_TRIES, until: count >= PIN_TRIES ? Date.now() + PIN_PAUSE_MS : 0 });
        return false;
    }
    if (!saved) await setParentPin(pin);
    else {
        if (getPinReset()) saveRewardItem('settings', 'pinReset', { askedAt: 0 });
        setPinTries({});
    }
    return true;
}

// Without an email, a forgotten PIN can be replaced a day after it was asked for. Until then every
// device of the account says so, so that the parent notices when it was the child.
const getPinReset = () => (getParentEmail() ? 0 : getRewardData().settings.pinReset?.askedAt || 0);
const askPinReset = () => saveRewardItem('settings', 'pinReset', { askedAt: getRewardTime() });
const isPinResetReady = () => getPinReset() > 0 && getRewardTime() - getPinReset() >= PIN_RESET_WAIT_MS;

// Records made without an account join one that has a PIN. They bring their requests, but the PIN,
// the prizes and the limit stay as the parent set them there, or a child could make their own.
const hasRulesOfParent = payload => !!payload?.data?.[REWARDS_KEY]?.settings?.pin;

function leaveOutGuestRules(payload, accountPayload) {
    const guest = payload.data?.[REWARDS_KEY];
    if (!guest || !hasRulesOfParent(accountPayload)) return payload;
    return { ...payload, data: { ...payload.data, [REWARDS_KEY]: { requests: guest.requests } } };
}

/* ---------- A code by email for a forgotten PIN ---------- */

const PIN_MAIL_ERRORS = {
    email: '請輸入完整的 email。',
    code: '重設碼不對，或已經過期。請檢查信件，或重新寄一次。',
    limit: '今天寄太多次了，請明天再試。',
    mail: '信沒有寄出去，請稍後再試。',
    'not-ready': '現在還不能寄信，請稍後再試。',
    'signed-out': '登入已經過期，請重新登入。'
};
const DEMO_RESET_CODE = '123456';
const isPinMailDemo = () => isRewardDemo() || isDemo;

// Both resolve to an error text, or '' when it went well.
async function askPinServer(body) {
    const { ok, data } = await fetchBackendJson('/api/parent/pin-reset', { method: 'POST', body });
    return ok ? '' : PIN_MAIL_ERRORS[data.reason] || '現在連不上，請檢查網路，再試一次。';
}

async function mailResetCode(email) {
    if (!isEmail(email)) return PIN_MAIL_ERRORS.email;
    if (isPinMailDemo()) return '';
    await syncAccount(); // the server reads the email from the cloud copy
    return askPinServer({ action: 'mail', email });
}

async function useResetCode(code) {
    if (isPinMailDemo()) return code === DEMO_RESET_CODE ? '' : PIN_MAIL_ERRORS.code;
    return askPinServer({ action: 'use', code });
}

// A later change of the PIN wins. Between two first ones the older wins, or a device that has
// not synced yet could replace the PIN of the parent.
function mergePin(a, b) {
    if (!a || !b) return a || b;
    if (a.change !== b.change) return a.change > b.change ? a : b;
    return a.updatedAt <= b.updatedAt ? a : b;
}
