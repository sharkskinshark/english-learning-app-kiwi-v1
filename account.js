// One Google account, one set of records. When someone signs in, the records in this
// browser are merged with the account's cloud copy, and they are sent back after
// every round. app.js has the merge rules, today.js draws the account screens.

// Turn this on only after sign-in has been confirmed on the live site on the
// learner's own devices. If sign-in fails there, nobody could practise.
const SIGN_IN_REQUIRED = false;

const DATA_OWNER_KEY = 'englishAppDataOwner'; // id of the account the records in this browser belong to
const PARKED_KEY_PREFIX = 'englishAppParked:'; // records set aside, because they belong to someone else
const GUEST_OWNER = 'guest';
const TRIAL_KEY = 'englishAppTrial'; // sessionStorage: this visit tries a preview without an account
const RESYNC_AFTER_MS = 30 * 1000;
const RETRY_DELAYS_MS = [30, 60, 300, 900].map(seconds => seconds * 1000);

const ACCOUNT_OFFLINE_TEXT = '現在連不上帳號，可以繼續練習。連上網路後會自動上傳。';
const NICKNAME_ERRORS = {
    'missing-nickname': '請先輸入暱稱。',
    'nickname-taken': '這個暱稱已經有人用了，請換一個。',
    'email-taken': '這個 Gmail 已經綁定其他帳號。',
    'nickname-mismatch': '這個 Gmail 已經有另一個暱稱，不能更換。',
    'email-mismatch': '這個暱稱已經綁定另一個 Gmail。'
};

// null: nothing to ask, the learner can practise. Otherwise what today.js shows instead:
// { kind: 'sign-in', message, trial, optional }, { kind: 'first', profile, records }
// or { kind: 'loading', message }
let accountScreen = null;
let signingOut = false;
let lastSyncedAt = 0;
let failedTries = 0;
let retryTimer = 0;
let syncTimer = 0;
let runningSync = null;
let queuedSync = null;

const getAccountScreen = () => accountScreen;

function setAccountScreen(screen) {
    accountScreen = screen;
    window.dispatchEvent(new CustomEvent('account:changed'));
}

/* ---------- Whose records are in this browser ---------- */

const getDataOwner = () => localStorage.getItem(DATA_OWNER_KEY) || '';

function clearAccountRecords() {
    [...CLOUD_SYNC_KEYS, 'englishAppWeekGoalCelebrated', DATA_OWNER_KEY].forEach(key => localStorage.removeItem(key));
}

// Moves the records out of the way without losing them. Throws when the browser is
// out of space, and then nothing has been removed.
function parkRecords(owner) {
    closeSessionLog();
    const key = PARKED_KEY_PREFIX + owner;
    const records = buildCloudPayload();
    const parked = readStorageValue(key);
    localStorage.setItem(key, JSON.stringify(parked ? mergeCloudPayload(records, parked) : records));
    clearAccountRecords();
}

const hasParkedRecords = owner => localStorage.getItem(PARKED_KEY_PREFIX + owner) !== null;

function addParkedRecords(owner) {
    const key = PARKED_KEY_PREFIX + owner;
    const parked = readStorageValue(key);
    if (!parked) return;
    applyCloudPayload(mergeCloudPayload(buildCloudPayload(), parked));
    localStorage.removeItem(key);
}

function hasPracticeRecords() {
    return getPracticeSessions().length > 0 || Object.keys(getReviewWords()).length > 0 || listRewards().length > 0;
}

function describeRecords() {
    const { days, minutes } = getPracticeTotals();
    return {
        days, minutes,
        waiting: getNotebookEntries().filter(entry => !entry.mastered).length,
        points: getPointsBalance().available
    };
}

// Records from before the owner was stored: they are this account's if it was
// the one signed in here last. Signing out has always removed that mark.
function wasSignedInHere(email) {
    const profile = loadIdentityStore()[localStorage.getItem(ACTIVE_IDENTITY_KEY) || ''];
    return normalizeEmail(profile?.googleEmail) === email;
}

// Records made without an account can lie next to the nickname and calendar of
// someone who used this browser earlier. Those must not go to this account.
function dropOtherAccounts(email) {
    const profiles = Object.entries(loadIdentityStore()).filter(([, profile]) => normalizeEmail(profile?.googleEmail) === email);
    saveIdentityStore(Object.fromEntries(profiles));
    const calendar = readCalendarStore();
    Object.keys(calendar.users).forEach((key) => { if (key.includes('@') && key !== email) delete calendar.users[key]; });
    saveCalendarStore(calendar);
}

/* ---------- Signing in ---------- */

function showSignedOut(message = '') {
    backendAuthState.signedIn = false;
    backendAuthState.user = null;
    setRegisteredSession(false);
    updateAccountControls();
    const trial = !backendAuthState.backendEnabled;
    setAuthStatusHint(message || (trial
        ? '這個網址不能用 Google 登入，紀錄只留在這個瀏覽器。'
        : '用 Gmail 登入後，紀錄會自動存到帳號，換 iPhone 或 iPad 都能接著練。'), !!message);
    const needed = trial ? !sessionStorage.getItem(TRIAL_KEY) : SIGN_IN_REQUIRED;
    setAccountScreen(needed || message ? { kind: 'sign-in', message, trial, optional: !trial && !SIGN_IN_REQUIRED } : null);
}

function startTrial() {
    sessionStorage.setItem(TRIAL_KEY, '1');
    setAccountScreen(null);
}

// Without an answer from the server, whoever signed in here before can go on.
function showUnreachable(status) {
    const profile = loadIdentityStore()[localStorage.getItem(ACTIVE_IDENTITY_KEY) || ''];
    if (getDataOwner() && profile) setRegisteredSession(true, profile, normalizeEmail(profile.googleEmail));
    updateAccountControls();
    setAuthStatusHint(getDataOwner() ? ACCOUNT_OFFLINE_TEXT : '現在連不上登入服務。', true);
    if (!status || status >= 500) retryLater();
}

function retryLater() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(reconnectAccount, RETRY_DELAYS_MS[Math.min(failedTries, RETRY_DELAYS_MS.length - 1)]);
    failedTries++;
}

const reconnectAccount = () => (backendAuthState.signedIn ? syncAccount() : connectAccount());

async function connectAccount({ justSignedIn = false } = {}) {
    const unreachable = status => (justSignedIn ? showSignedOut('現在連不上登入服務，請再試一次。') : showUnreachable(status));
    const config = await fetchBackendJson('/api/auth/config');
    if (!config.ok) return unreachable(config.status);
    backendAuthState.googleClientId = (config.data.googleClientId || '').trim();
    backendAuthState.backendEnabled = !!config.data.backendEnabled && !!backendAuthState.googleClientId;
    if (!backendAuthState.backendEnabled) return showSignedOut();

    tryInitGoogleSignIn();
    const session = await fetchBackendJson('/api/auth/session');
    if (!session.ok) return unreachable(session.status);
    if (session.data.authenticated) return openAccount(session.data.user, session.data.identityProfile);
    return showSignedOut(justSignedIn ? '登入成功，但瀏覽器沒有記住。請關掉無痕模式，或允許這個網站使用 Cookie，再試一次。' : '');
}

async function handleGoogleCredentialResponse(response) {
    setAccountScreen({ kind: 'loading', message: '正在登入。' });
    const result = await fetchBackendJson('/api/auth/google-login', { method: 'POST', body: { idToken: response?.credential || '' } });
    if (!result.ok) {
        const detail = result.data.error ? `（${result.data.error}）` : '';
        return showSignedOut(`Gmail 登入沒有成功，請再試一次。${detail}`);
    }
    return connectAccount({ justSignedIn: true });
}

async function openAccount(user, profile) {
    const id = String(user.id);
    const email = normalizeEmail(user.email);
    Object.assign(backendAuthState, { signedIn: true, user });

    const owner = getDataOwner();
    if (owner && owner !== id) return switchRecords(owner, id);

    const records = !owner && hasPracticeRecords() && !wasSignedInHere(email) ? describeRecords() : null;
    if (!profile || records) {
        updateAccountControls();
        return setAccountScreen({ kind: 'first', profile, records });
    }
    return enterAccount(id, email, profile);
}

// Another account's records, or ones the person did not want to add. The page starts
// again, so that nothing of them is left on screen or in memory.
function switchRecords(from, to) {
    try {
        parkRecords(from);
    } catch {
        return showSignedOut('這台裝置的儲存空間不夠，沒辦法換帳號。');
    }
    localStorage.setItem(DATA_OWNER_KEY, to);
    return location.reload();
}

// The answers on the first sign-in screen.
async function submitFirstSignIn({ nickname, addRecords }) {
    const { user } = backendAuthState;
    const { records } = accountScreen;
    let { profile } = accountScreen;
    if (!profile) {
        const result = await fetchBackendJson('/api/auth/session', { method: 'POST', body: { action: 'register', nickname } });
        if (!result.ok) return { error: NICKNAME_ERRORS[result.data.reason] || '沒有存成功，請再試一次。' };
        profile = result.data.profile;
    }
    if (records && !addRecords) return switchRecords(GUEST_OWNER, String(user.id));
    return enterAccount(String(user.id), normalizeEmail(user.email), profile);
}

async function enterAccount(id, email, profile) {
    const isNewHere = getDataOwner() !== id;
    if (isNewHere) {
        dropOtherAccounts(email);
        localStorage.setItem(DATA_OWNER_KEY, id);
    }
    addParkedRecords(id);
    useProfile(profile, email);
    // On a new device there is nothing to show until the first download.
    const waits = isNewHere || !!accountScreen || !hasPracticeRecords();
    if (waits) setAccountScreen({ kind: 'loading', message: '正在讀取你的紀錄。' });
    await syncAccount();
    if (waits && accountScreen?.kind === 'loading') setAccountScreen(null);
}

function useProfile(profile, email) {
    const local = upsertLocalIdentityProfile(profile);
    syncUsernameAcrossFeatures(local.profile.nickname);
    setRegisteredSession(true, local.profile, email);
    setAuthStatusHint(`${local.profile.nickname}（${email}）`);
    updateAccountControls();
}

function addGuestRecords() {
    const email = normalizeEmail(backendAuthState.user?.email);
    const profile = loadIdentityStore()[localStorage.getItem(ACTIVE_IDENTITY_KEY) || ''];
    if (!email || !profile) return;
    addParkedRecords(GUEST_OWNER);
    dropOtherAccounts(email);
    useProfile(profile, email);
    syncAccount();
}

/* ---------- Keeping the cloud copy up to date ---------- */

// The database returns objects with their keys in another order.
function sameData(a, b) {
    const sorted = (key, value) => (isObjectLike(value)
        ? Object.fromEntries(Object.keys(value).sort().map(name => [name, value[name]]))
        : value);
    return JSON.stringify(a, sorted) === JSON.stringify(b, sorted);
}

// Resolves to true once the records in this browser are in the cloud too. A call
// during a sync waits for one more, which includes what changed in the meantime.
function syncAccount() {
    if (!getDataOwner() || !backendAuthState.signedIn) return Promise.resolve(false);
    if (!runningSync) {
        runningSync = runSync().finally(() => { runningSync = null; });
        return runningSync;
    }
    queuedSync ||= runningSync.then(() => { queuedSync = null; return syncAccount(); });
    return queuedSync;
}

function scheduleAccountSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(syncAccount, 1500);
}

async function runSync() {
    clearTimeout(retryTimer);
    const owner = getDataOwner();
    setCloudSyncHint('正在同步。');
    // 409: another device uploaded in between, so read and merge again.
    for (let attempt = 0; attempt < 3; attempt++) {
        const pulled = await fetchBackendJson('/api/sync/pull');
        if (pulled.status === 401) {
            showSignedOut('登入已經過期，請重新登入。紀錄還在這台裝置。');
            return false;
        }
        if (!pulled.ok) break;
        // Another tab signed out or changed the account.
        if (getDataOwner() !== owner || String(pulled.data.userId) !== owner) {
            location.reload();
            return false;
        }

        const local = buildCloudPayload();
        const remote = pulled.data.payload;
        const merged = remote ? mergeCloudPayload(local, remote) : local;
        if (!sameData(merged.data, local.data)) applyCloudPayload(merged);
        const payload = fitCloudPayload(merged);
        if (remote && sameData(payload.data, remote.data)) return syncDone();

        const pushed = await fetchBackendJson('/api/sync/push', {
            method: 'POST',
            body: { payload, baseUpdatedAt: pulled.data.updatedAt || null }
        });
        if (pushed.ok) return syncDone();
        if (pushed.status !== 409) break;
    }
    setCloudSyncHint('還沒上傳成功。紀錄在這台裝置，稍後會自動再試。', true);
    retryLater();
    return false;
}

function syncDone() {
    failedTries = 0;
    lastSyncedAt = Date.now();
    const time = new Date(lastSyncedAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    setCloudSyncHint(`已同步，${time}。每練完一回會自動上傳。`);
    return true;
}

async function signOutAccount() {
    if (signingOut) return;
    signingOut = true;
    updateAccountControls();
    setCloudSyncHint('正在上傳最後的紀錄。');
    closeSessionLog();
    clearTimeout(syncTimer);
    const uploaded = await syncAccount();
    const result = await fetchBackendJson('/api/auth/logout', { method: 'POST' });
    signingOut = false;
    if (!result.ok) {
        updateAccountControls();
        setCloudSyncHint('現在連不上，還沒有登出。請檢查網路，再試一次。', true);
        return;
    }
    window.google?.accounts?.id?.disableAutoSelect();
    try {
        // Records that did not reach the cloud wait here for the same account.
        if (uploaded) clearAccountRecords();
        else if (getDataOwner()) parkRecords(getDataOwner());
    } catch {
        // Out of space: they stay where they are, still marked with their owner.
    }
    location.reload();
}

/* ---------- Page events ---------- */

function updateAccountControls() {
    const { signedIn } = backendAuthState;
    googleSignInContainer?.classList.toggle('hidden', signedIn);
    document.getElementById('syncNowBtn')?.classList.toggle('hidden', !signedIn);
    document.getElementById('guestRecordsPanel')?.classList.toggle('hidden', !signedIn || !hasParkedRecords(GUEST_OWNER));
    googleSignOutBtn?.classList.toggle('hidden', !signedIn);
    [googleSignOutBtn, topUserLogoutBtn].forEach((control) => { if (control) control.disabled = signingOut; });
}

window.addEventListener('online', () => { reconnectAccount(); });
document.addEventListener('visibilitychange', () => {
    // Picks up what was practised on the other device in the meantime.
    if (document.visibilityState === 'visible' && Date.now() - lastSyncedAt > RESYNC_AFTER_MS) syncAccount();
});
// Another tab signed out or in: this one must not go on with the old records.
window.addEventListener('storage', (event) => { if (event.key === DATA_OWNER_KEY) location.reload(); });
