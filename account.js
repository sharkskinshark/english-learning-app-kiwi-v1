// One Google account, one set of records. When someone signs in, the records in this
// browser are merged with the account's cloud copy, and they are sent back after
// every round. app.js has the merge rules, today.js draws the account screens.

// Turn this on only after sign-in has been confirmed on the live site on the
// learner's own devices. If sign-in fails there, nobody could practise.
const SIGN_IN_REQUIRED = false;

const DATA_OWNER_KEY = 'englishAppDataOwner'; // id of the account the records in this browser belong to
const PARKED_KEY_PREFIX = 'englishAppParked:'; // records set aside, because they belong to someone else
const GUEST_OWNER = 'guest';
const JOINING_KEY = 'englishAppJoining'; // set until records made without an account have met the cloud copy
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

// For the reloads that the app does itself, such as signing out: nobody has just opened
// it, so goal-intro.js leaves the opening screen out. The reload matters more than that.
function reloadWithoutIntro() {
    try {
        sessionStorage.setItem('englishAppSkipIntro', '1');
    } catch (error) {
        console.warn('The opening screen will show again:', error);
    }
    location.reload();
}

// null: nothing to ask, the learner can practise. Otherwise what today.js shows instead:
// { kind: 'sign-in', message, trial, optional }, { kind: 'first', profile, records }
// { kind: 'sign-out' } or { kind: 'loading', message }
let accountScreen = null;
let accountStatus = { text: '', failed: false }; // the line in 設定 that says how the account is doing
let signingOut = false;
let isSignedOut = false; // known, not only still being looked up
let isDemo = false; // on a preview, which cannot sign in: shows how the app looks with an account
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

function setAccountStatus(text, failed = false) {
    accountStatus = { text, failed };
    window.dispatchEvent(new CustomEvent('account:status'));
}

const getActiveProfile = () => loadIdentityStore()[localStorage.getItem(ACTIVE_IDENTITY_KEY) || ''];

// What 設定 shows about the account.
function getAccountInfo() {
    if (isDemo) return { text: '這是示範，沒有真的登入，也不會上傳。', failed: false, signedIn: true, signingOut: false, nickname: '示範帳號', email: 'example@gmail.com' };
    const { backendEnabled, signedIn } = backendAuthState;
    const profile = isRegisteredSession() ? getActiveProfile() : null;
    return {
        ...accountStatus, signedIn, signingOut,
        canSignIn: backendEnabled && !signedIn,
        isSignedOut,
        nickname: profile?.nickname || '',
        email: profile?.googleEmail || '',
        hasGuestRecords: signedIn && hasParkedRecords(GUEST_OWNER)
    };
}

// For someone who practises without an account.
function askToSignIn() {
    const trial = !backendAuthState.backendEnabled;
    setAccountScreen({ kind: 'sign-in', message: '', trial, optional: !trial && !SIGN_IN_REQUIRED });
}

// A child can touch the button by accident, so it asks first.
const askToSignOut = () => setAccountScreen({ kind: 'sign-out' });

function startDemo() {
    isDemo = true;
    startTrial();
}

/* ---------- Whose records are in this browser ---------- */

const getDataOwner = () => localStorage.getItem(DATA_OWNER_KEY) || '';

function clearAccountRecords() {
    [...CLOUD_SYNC_KEYS, 'englishAppWeekGoalCelebrated', DATA_OWNER_KEY, JOINING_KEY].forEach(key => localStorage.removeItem(key));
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
    const records = buildCloudPayload();
    applyCloudPayload(mergeCloudPayload(records, owner === GUEST_OWNER ? leaveOutGuestRules(parked, records) : parked));
    localStorage.removeItem(key);
}

// The older version left days, points or totals behind without a list of rounds. Spelling
// Buds, verbs and 日常生活 keep their days in their own records.
function hasPracticeRecords() {
    return sumPractice().days > 0 || Object.keys(getRewardData().rewards).length > 0
        || [getReviewWords(), getProgress(), getPointsEntries(), getBudsData().days, getVerbsData().days, getRoutineData().days].some(records => Object.keys(records).length > 0);
}

function describeRecords() {
    const { days, minutes } = sumPractice();
    return {
        days, minutes,
        waiting: getNotebookEntries().filter(entry => !entry.mastered).length,
        points: getPointsBalance().available
    };
}

// Records from before the owner was stored: they are this account's if it was
// the one signed in here last. Signing out has always removed that mark.
function wasSignedInHere(email) {
    return normalizeEmail(getActiveProfile()?.googleEmail) === email;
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
    const trial = !backendAuthState.backendEnabled;
    isSignedOut = true;
    setAccountStatus(message || (trial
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
    if (getDataOwner() && getActiveProfile()) setRegisteredSession(true);
    setAccountStatus(getDataOwner() ? ACCOUNT_OFFLINE_TEXT : '現在連不上登入服務。', true);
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
    isSignedOut = false;

    const owner = getDataOwner();
    if (owner && owner !== id) return switchRecords(owner, id);

    const records = !owner && hasPracticeRecords() && !wasSignedInHere(email) ? describeRecords() : null;
    if (!profile || records) {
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
    return reloadWithoutIntro();
}

// The answers on the first sign-in screen.
async function submitFirstSignIn({ nickname, addRecords }) {
    const { user } = backendAuthState;
    const { records } = accountScreen;
    let { profile } = accountScreen;
    if (!profile) {
        const result = await fetchBackendJson('/api/auth/session', { method: 'POST', body: { action: 'register', nickname } });
        if (!result.ok) return { error: NICKNAME_ERRORS[result.data.reason] || '沒有存成功，請再試一次。' };
        // Another tab signed out in the meantime.
        if (!result.data.profile) return showSignedOut('登入已經結束，請重新登入。');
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
        localStorage.setItem(JOINING_KEY, '1');
    }
    addParkedRecords(id);
    useProfile(profile);
    // On a new device there is nothing to show until the first download.
    const waits = isNewHere || !!accountScreen || !hasPracticeRecords();
    if (waits) setAccountScreen({ kind: 'loading', message: '正在讀取你的紀錄。' });
    await syncAccount();
    if (waits && accountScreen?.kind === 'loading') setAccountScreen(null);
}

function useProfile(profile) {
    const local = upsertLocalIdentityProfile(profile);
    rememberNickname(local.profile.nickname);
    setRegisteredSession(true);
    setAccountStatus('');
}

function addGuestRecords() {
    const email = normalizeEmail(backendAuthState.user?.email);
    const profile = getActiveProfile();
    if (!email || !profile) return;
    // The PIN of the account may not have reached this device yet.
    if (!hasRulesOfParent(buildCloudPayload())) localStorage.setItem(JOINING_KEY, '1');
    addParkedRecords(GUEST_OWNER);
    dropOtherAccounts(email);
    useProfile(profile);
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
        runningSync = runSync().catch((error) => {
            console.error('Sync failed:', error);
            setAccountStatus('同步沒有成功。這台裝置的儲存空間可能不夠。', true);
            retryLater();
            return false;
        }).finally(() => { runningSync = null; });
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
    setAccountStatus('正在同步。');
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
            reloadWithoutIntro();
            return false;
        }

        await answerSettled();
        const local = buildCloudPayload();
        const remote = pulled.data.payload;
        const isJoining = localStorage.getItem(JOINING_KEY) !== null;
        const merged = remote ? mergeCloudPayload(isJoining ? leaveOutGuestRules(local, remote) : local, remote) : local;
        if (!sameData(merged.data, local.data)) applyCloudPayload(merged);
        // Without a PIN there, another device can still upload one before this upload arrives.
        if (hasRulesOfParent(remote)) localStorage.removeItem(JOINING_KEY);
        const payload = fitCloudPayload(merged);
        if (remote && sameData(payload.data, remote.data)) return syncDone();

        const pushed = await fetchBackendJson('/api/sync/push', {
            method: 'POST',
            body: { payload, baseUpdatedAt: pulled.data.updatedAt || null }
        });
        if (pushed.ok) return syncDone();
        if (pushed.status !== 409) break;
    }
    setAccountStatus('還沒上傳成功。紀錄在這台裝置，稍後會自動再試。', true);
    retryLater();
    return false;
}

function syncDone() {
    failedTries = 0;
    lastSyncedAt = Date.now();
    localStorage.removeItem(JOINING_KEY);
    const time = new Date(lastSyncedAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    setAccountStatus(`已同步，${time}。每練完一回會自動上傳。`);
    sendHolidayScore();
    return true;
}

// The records leave this browser only after they have reached the cloud. Until then
// nothing can be practised, because a new answer would miss the upload.
async function signOutAccount() {
    if (isDemo) {
        isDemo = false;
        return setAccountScreen(null);
    }
    if (signingOut) return;
    signingOut = true;
    closeSessionLog();
    clearTimeout(syncTimer);
    const screenBefore = accountScreen;
    setAccountScreen({ kind: 'loading', message: '正在上傳最後的紀錄，然後登出。' });
    const uploaded = !getDataOwner() || await syncAccount();
    const hasLeft = uploaded && (await fetchBackendJson('/api/auth/logout', { method: 'POST' })).ok;
    signingOut = false;
    if (!hasLeft) {
        if (!backendAuthState.signedIn) return; // expired: the sign-in screen is already there
        setAccountStatus(uploaded
            ? '現在連不上，還沒有登出。請檢查網路，再試一次。'
            : '紀錄還沒上傳成功，所以還沒有登出。請檢查網路，再試一次。', true);
        // Back on the page, where the account line says what went wrong.
        setAccountScreen(screenBefore?.kind === 'sign-out' ? null : screenBefore);
        return;
    }
    window.google?.accounts?.id?.disableAutoSelect();
    if (getDataOwner()) clearAccountRecords();
    reloadWithoutIntro();
}

/* ---------- Page events ---------- */

window.addEventListener('online', () => { reconnectAccount(); });
document.addEventListener('visibilitychange', () => {
    // Picks up what was practised on the other device in the meantime.
    if (document.visibilityState === 'visible' && Date.now() - lastSyncedAt > RESYNC_AFTER_MS) syncAccount();
});
// Another tab signed out or in: this one must not go on with the old records.
window.addEventListener('storage', (event) => { if (event.key === DATA_OWNER_KEY) reloadWithoutIntro(); });
