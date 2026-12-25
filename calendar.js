// Practice days from before the session log (sessions.js) existed. Nothing is added here
// any more: 紀錄 shows these days in its calendar, and the cloud copy keeps them.
const CALENDAR_KEY = 'englishAppCalendar';
const CALENDAR_VERSION = 2;
const CALENDAR_GUEST_KEY = 'guest';

function readCalendarStore() {
    try {
        const saved = localStorage.getItem(CALENDAR_KEY);
        if (!saved) {
            return { version: CALENDAR_VERSION, users: {} };
        }

        const parsed = JSON.parse(saved);
        if (parsed && parsed.version === CALENDAR_VERSION && parsed.users && typeof parsed.users === 'object') {
            return parsed;
        }

        // Legacy migration: old schema was direct date map for one local user.
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            return {
                version: CALENDAR_VERSION,
                users: {
                    local_default: {
                        profile: { username: localStorage.getItem('englishAppUsername') || 'Anonymous', email: '' },
                        dates: parsed
                    }
                }
            };
        }
    } catch {
        // Ignore malformed storage and reset below.
    }

    return { version: CALENDAR_VERSION, users: {} };
}

function saveCalendarStore(store) {
    localStorage.setItem(CALENDAR_KEY, JSON.stringify(store));
}

function getCalendarUserContext() {
    if (typeof isRegisteredSession === 'function' && !isRegisteredSession()) {
        return { key: CALENDAR_GUEST_KEY, username: 'Guest', email: '' };
    }

    const activeKey = localStorage.getItem('englishAppActiveIdentity') || '';
    let profile = null;

    try {
        const identityStore = JSON.parse(localStorage.getItem('englishAppIdentityProfiles') || '{}');
        if (activeKey && identityStore && typeof identityStore === 'object') {
            profile = identityStore[activeKey] || null;
        }
    } catch {
        profile = null;
    }

    const username = profile?.nickname || localStorage.getItem('englishAppUsername') || 'Anonymous';
    const email = (profile?.googleEmail || '').trim().toLowerCase();
    const key = email || activeKey || `name:${String(username).trim().toLowerCase() || 'anonymous'}`;

    return { key, username, email };
}

// Signing in alone also made an entry, so only days with answered words count.
function getOldPracticeDays() {
    const dates = readCalendarStore().users[getCalendarUserContext().key]?.dates || {};
    return Object.keys(dates).filter(day => dates[day]?.wordsLearned > 0 || dates[day]?.reviewsDone > 0);
}

function combineCalendarDays(a = {}, b = {}, combineCount) {
    const day = {};
    ['wordsLearned', 'reviewsDone', 'score', 'loginCount'].forEach((field) => {
        day[field] = combineCount(Number(a?.[field]) || 0, Number(b?.[field]) || 0);
    });
    ['dailyCompleted', 'used', 'loginMarked'].forEach((field) => {
        day[field] = !!a?.[field] || !!b?.[field];
    });
    return day;
}

// Guest days are separate sessions, so they are added to the account's own days.
function moveGuestCalendarToCurrentUser() {
    const store = readCalendarStore();
    const guest = store.users[CALENDAR_GUEST_KEY];
    const user = getCalendarUserContext();
    if (!guest || user.key === CALENDAR_GUEST_KEY) return;

    const dates = { ...(store.users[user.key]?.dates || {}) };
    Object.entries(guest.dates || {}).forEach(([day, data]) => {
        dates[day] = combineCalendarDays(dates[day], data, (x, y) => x + y);
    });

    store.users[user.key] = { profile: { username: user.username, email: user.email }, dates };
    delete store.users[CALENDAR_GUEST_KEY];
    saveCalendarStore(store);
}
