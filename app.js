// Shared base of the app: the word list, word audio, the totals of finished rounds,
// and the cloud copy with its merge rules. today.js draws the screens.
let vocab = {};
const synth = window.speechSynthesis;
// New key when recordings became the default, so voices picked for the old
// browser-only speech do not keep the recordings from playing.
const SELECTED_VOICE_KEY = 'englishAppSelectedSpeechVoiceV2';

function getVoiceKey(voice) {
  if (!voice) return '';
  return voice.voiceURI || `${voice.name || ''}|${voice.lang || ''}|${voice.localService ? 'local' : 'remote'}`;
}

function getSelectedSpeechVoice(voices = null) {
  const saved = localStorage.getItem(SELECTED_VOICE_KEY) || 'auto';
  if (!saved || saved === 'auto') return null;

  const list = voices || ((typeof synth?.getVoices === 'function') ? synth.getVoices() : []);
  const selected = list.find(v => getVoiceKey(v) === saved) || null;
  const profile = getVoiceBrowserProfile();

  if (selected && (profile === 'ios-chrome' || profile === 'ios-webkit')) {
    const allowedKeys = new Set(getDisplayableEnglishVoices(list).map(getVoiceKey));
    return allowedKeys.has(getVoiceKey(selected)) ? selected : null;
  }

  return selected;
}

function formatVoiceLabel(voice) {
  return `${voice.name || '沒有名稱'}（${voice.lang}${voice.localService === false ? '，要連網路' : ''}）`;
}

function isEnglishVoice(voice) {
  return /^en([-_]|$)/i.test(voice?.lang || '');
}

function isDownloadedVoice(voice) {
  return voice?.localService !== false;
}

function isGbEnglishVoice(voice) {
  return /^en[-_]GB$/i.test(voice?.lang || '');
}

function getVoiceSearchText(voice) {
  return `${voice?.name || ''} ${voice?.voiceURI || ''}`.toLowerCase();
}

function isAppleTouchBrowser() {
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  return /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function getVoiceBrowserProfile() {
  const ua = navigator.userAgent || '';
  if (isAppleTouchBrowser() && /CriOS/i.test(ua)) return 'ios-chrome';
  if (isAppleTouchBrowser()) return 'ios-webkit';
  if (/Edg\//i.test(ua)) return 'edge';
  if (/CriOS|Chrome/i.test(ua) && !/Edg\//i.test(ua)) return 'chrome';
  if (/Safari/i.test(ua) && !/CriOS|Chrome|Edg\//i.test(ua)) return 'safari';
  return 'default';
}

function isHumanPremiumEnglishVoice(voice) {
  if (!isEnglishVoice(voice) || !isDownloadedVoice(voice)) return false;

  const name = String(voice.name || '');
  const searchable = getVoiceSearchText(voice);

  // Browser speech APIs do not expose a reliable "premium" flag, so combine
  // downloaded/local service, English locale, premium-quality labels, and
  // known human Apple/Microsoft English voice names.
  const premiumIndicators = /premium|enhanced|natural|neural|siri|online \(natural\)/i;
  const knownHumanEnglishVoices = /arthur|daniel|fiona|kate|martha|moira|oliver|serena|susan|victoria|samantha|allison|ava|zoe|jamie|sonia|libby|olivia|zira/i;
  const nonHumanIndicators = /compact|novelty|eloquence|bells?|boing|bubbles|cellos?|deranged|fred|good news|bad news|hysterical|organ|princess|superstar|trinoids|whisper|zarvox/i;

  if (nonHumanIndicators.test(searchable)) return false;
  return isGbEnglishVoice(voice) || premiumIndicators.test(searchable) || knownHumanEnglishVoices.test(searchable);
}

function isKnownGoodIpadVoice(voice) {
  if (!isEnglishVoice(voice)) return false;
  const searchable = getVoiceSearchText(voice);
  return /daniel|tessa|samantha|rishi|kathy|karen|moira|moria|serena|kate|fiona|victoria|arthur|oliver|susan|allison|ava|zoe|jamie/.test(searchable);
}

function isKnownWorkingIosChromeVoice(voice) {
  if (!isEnglishVoice(voice)) return false;
  const searchable = getVoiceSearchText(voice);
  return isKnownGoodIpadVoice(voice) || /superstar|superstart|junior|fred/.test(searchable);
}

function getIpadVoiceRank(voice) {
  const searchable = getVoiceSearchText(voice);
  const order = [
    /daniel/,
    /tessa/,
    /moira|moria/,
    /samantha/,
    /serena/,
    /kate/,
    /fiona/,
    /victoria/,
    /rishi/,
    /kathy/,
    /karen/,
    /arthur/,
    /oliver/,
    /susan/,
    /allison/,
    /ava/,
    /zoe/,
    /jamie/,
    /superstar|superstart/,
    /junior/,
    /fred/
  ];
  const index = order.findIndex((pattern) => pattern.test(searchable));
  return index === -1 ? 99 : index;
}

function isBlockedEdgeGbNaturalVoice(voice) {
  const searchable = getVoiceSearchText(voice);
  return /hollie/.test(searchable) || (/ollie/.test(searchable) && /multilingual/.test(searchable));
}

function isEdgeGbNaturalVoice(voice) {
  const searchable = getVoiceSearchText(voice);
  return (
    isGbEnglishVoice(voice) &&
    /microsoft/.test(searchable) &&
    /natural/.test(searchable) &&
    !/abbi/.test(searchable) &&
    !isBlockedEdgeGbNaturalVoice(voice)
  );
}

function isKnownWorkingEdgeGbVoice(voice) {
  const searchable = getVoiceSearchText(voice);
  return (
    isEdgeGbNaturalVoice(voice) &&
    /ryan|sonia|thomas|libby|maisie|ollie|phoebe|george/.test(searchable)
  );
}

function getDisplayableEnglishVoices(voices) {
  const list = voices || [];
  const profile = getVoiceBrowserProfile();

  if (profile === 'chrome') {
    const allowedChromeVoices = new Set([
      'google uk english female|en-gb',
      'google uk english male|en-gb',
      'google us english|en-us'
    ]);
    return list.filter((voice) => {
      const key = `${String(voice.name || '').toLowerCase()}|${String(voice.lang || '').toLowerCase()}`;
      return allowedChromeVoices.has(key);
    });
  }

  if (profile === 'ios-chrome') {
    return list.filter(isKnownWorkingIosChromeVoice);
  }

  if (profile === 'ios-webkit') {
    const knownGoodIpadVoices = list.filter(isKnownGoodIpadVoice);
    if (knownGoodIpadVoices.length) return knownGoodIpadVoices;

    const ipadHumanDownloaded = list.filter((voice) => (
      isDownloadedVoice(voice) &&
      isHumanPremiumEnglishVoice(voice)
    ));
    if (ipadHumanDownloaded.length) return ipadHumanDownloaded;

    return list.filter(isHumanPremiumEnglishVoice);
  }

  if (profile === 'safari') {
    const safariGbDownloadedPremium = list.filter((voice) => (
      isGbEnglishVoice(voice) &&
      isDownloadedVoice(voice) &&
      isHumanPremiumEnglishVoice(voice)
    ));
    if (safariGbDownloadedPremium.length) return safariGbDownloadedPremium;

    const safariGbHuman = list.filter((voice) => (
      isGbEnglishVoice(voice) &&
      isHumanPremiumEnglishVoice(voice)
    ));
    if (safariGbHuman.length) return safariGbHuman;

    return list.filter(isGbEnglishVoice);
  }

  if (profile === 'edge') {
    const workingEdgeVoices = list.filter(isKnownWorkingEdgeGbVoice);
    if (workingEdgeVoices.length) return workingEdgeVoices;

    const edgeGbNatural = list.filter(isEdgeGbNaturalVoice);
    return edgeGbNatural.length ? edgeGbNatural : list.filter(isGbEnglishVoice);
  }

  return list.filter(isHumanPremiumEnglishVoice);
}

function sortVoicesForDisplay(voices) {
  return [...voices].sort((a, b) => {
    const rankDiff = getSpeechVoiceRank(a) - getSpeechVoiceRank(b);
    if (rankDiff !== 0) return rankDiff;
    const aGb = isGbEnglishVoice(a) ? 0 : 1;
    const bGb = isGbEnglishVoice(b) ? 0 : 1;
    if (aGb !== bGb) return aGb - bGb;
    return formatVoiceLabel(a).localeCompare(formatVoiceLabel(b));
  });
}

function getSpeechVoiceRank(voice) {
  if (!voice) return 999;
  const profile = getVoiceBrowserProfile();
  const searchable = getVoiceSearchText(voice);

  if (profile === 'ios-chrome' || profile === 'ios-webkit') {
    return getIpadVoiceRank(voice);
  }

  if (profile === 'edge') {
    if (!isEdgeGbNaturalVoice(voice)) return 90;
    if (/microsoft/.test(searchable) && /thomas/.test(searchable) && isGbEnglishVoice(voice)) return 0;
    if (/microsoft/.test(searchable) && /george|ryan/.test(searchable) && isGbEnglishVoice(voice)) return 1;
    if (/microsoft/.test(searchable) && /libby|sonia|maisie/.test(searchable) && isGbEnglishVoice(voice)) return 2;
    if (/microsoft/.test(searchable) && /ollie|phoebe/.test(searchable) && isGbEnglishVoice(voice)) return 3;
    if (/microsoft/.test(searchable) && /natural/.test(searchable) && isGbEnglishVoice(voice)) return 10;
    if (isGbEnglishVoice(voice) && isDownloadedVoice(voice)) return 20;
    if (isEnglishVoice(voice) && isDownloadedVoice(voice)) return 30;
    if (isGbEnglishVoice(voice)) return 40;
  }

  if (isGbEnglishVoice(voice) && isDownloadedVoice(voice)) return 0;
  if (isGbEnglishVoice(voice)) return 10;
  if (isEnglishVoice(voice) && isDownloadedVoice(voice)) return 20;
  return 30;
}

function sortVoicesForSpeech(voices) {
  return [...voices].sort((a, b) => {
    const rankDiff = getSpeechVoiceRank(a) - getSpeechVoiceRank(b);
    if (rankDiff !== 0) return rankDiff;
    return formatVoiceLabel(a).localeCompare(formatVoiceLabel(b));
  });
}

// The voices offered in 設定, besides the recordings ('auto').
function listVoiceChoices() {
  const voices = (typeof synth?.getVoices === 'function') ? synth.getVoices() : [];
  return sortVoicesForDisplay(getDisplayableEnglishVoices(voices))
    .map(voice => ({ key: getVoiceKey(voice), label: formatVoiceLabel(voice) }));
}

function getSelectedVoiceKey() {
  const voice = getSelectedSpeechVoice();
  return voice ? getVoiceKey(voice) : 'auto';
}

function selectVoice(key) {
  localStorage.setItem(SELECTED_VOICE_KEY, key || 'auto');
  failedSpeechVoiceKeys.clear();
}

const PROGRESS_KEY = 'englishAppProgress';
const IDENTITY_STORE_KEY = 'englishAppIdentityProfiles';
const ACTIVE_IDENTITY_KEY = 'englishAppActiveIdentity';
const USERNAME_KEY_FALLBACK = 'englishAppUsername';
const REPORT_ARCHIVE_KEY = 'englishAppMonthlyHtmlReports';
const MAX_REPORT_ARCHIVE = 80;
const CLOUD_SYNC_KEYS = [
  'englishAppProgress',
  'englishAppReview',
  'englishAppSessions',
  'englishAppPracticeTime',
  'englishAppNotebook',
  'englishAppBuds',
  'englishAppVerbs',
  'englishAppPoints',
  'englishAppRewards',
  'englishAppLeaderboard',
  'englishAppDaily',
  'englishAppDailyStreak',
  'englishAppCalendar',
  'englishAppEventProgress',
  'achievements',
  'perfectScores',
  'englishAppMonthlyHtmlReports',
  'englishAppIdentityProfiles',
  'englishAppActiveIdentity',
  'englishAppUsername'
];

const backendAuthState = {
  backendEnabled: false,
  googleClientId: '',
  signedIn: false,
  user: null
};
// Tells a signed-in, registered user from a guest.
let registeredSessionActive = false;

function getProgress() {
  const saved = localStorage.getItem(PROGRESS_KEY);
  return saved ? JSON.parse(saved) : {};
}

// today.js shows a message when a word could not be played.
function setSpeechFeedback(message, isError = false) {
  window.dispatchEvent(new CustomEvent('speech:feedback', { detail: { message, isError } }));
}

// ---------- Word audio ----------
let speechAttemptId = 0;
let recordedWordAudio = null;
let recordedWordPlayId = 0;
const failedSpeechVoiceKeys = new Map();
const FAILED_VOICE_COOLDOWN_MS = 5 * 60 * 1000;

function markSpeechVoiceFailed(voice, code) {
  const key = getVoiceKey(voice);
  if (!key) return;
  failedSpeechVoiceKeys.set(key, { at: Date.now(), code });
}

function isRecentlyFailedSpeechVoice(voice) {
  const key = getVoiceKey(voice);
  if (!key) return false;
  const failure = failedSpeechVoiceKeys.get(key);
  if (!failure) return false;

  if (Date.now() - failure.at > FAILED_VOICE_COOLDOWN_MS) {
    failedSpeechVoiceKeys.delete(key);
    return false;
  }

  return true;
}

function uniqueSpeechVoices(voices) {
  const seen = new Set();
  const unique = [];
  (voices || []).forEach((voice) => {
    if (!voice) return;
    const key = getVoiceKey(voice);
    if (!key || seen.has(key)) return;
    seen.add(key);
    unique.push(voice);
  });
  return unique;
}

function buildSpeechVoiceQueue(voices = null) {
  const list = voices || ((typeof synth?.getVoices === 'function') ? synth.getVoices() : []);
  const profile = getVoiceBrowserProfile();
  const selectedVoice = getSelectedSpeechVoice(list);
  const displayableVoices = sortVoicesForSpeech(getDisplayableEnglishVoices(list));
  let fallbackVoices;
  if (profile === 'edge') {
    fallbackVoices = sortVoicesForSpeech([
      ...list.filter(isKnownWorkingEdgeGbVoice),
      ...list.filter(isEdgeGbNaturalVoice)
    ]);
  } else if (profile === 'ios-chrome' || profile === 'ios-webkit') {
    fallbackVoices = displayableVoices;
  } else {
    fallbackVoices = sortVoicesForSpeech([
      ...list.filter(isGbEnglishVoice),
      ...list.filter((voice) => isEnglishVoice(voice) && isDownloadedVoice(voice)),
      ...list.filter(isEnglishVoice)
    ]);
  }

  const voicesInOrder = uniqueSpeechVoices([
    selectedVoice,
    ...displayableVoices,
    ...fallbackVoices
  ]);
  const freshVoices = voicesInOrder.filter((voice) => !isRecentlyFailedSpeechVoice(voice));
  const usableVoices = freshVoices.length ? freshVoices : voicesInOrder;
  const defaultFallbacks = profile === 'edge'
    ? [{ voice: null, lang: 'en-US' }, { voice: null, lang: 'en-GB' }]
    : [{ voice: null, lang: 'en-GB' }, { voice: null, lang: 'en-US' }];

  if (profile === 'ios-chrome' && usableVoices.length === 0) {
    return defaultFallbacks;
  }

  return [
    ...usableVoices.map((voice) => ({ voice, lang: voice.lang || 'en-GB' })),
    ...defaultFallbacks
  ];
}

function formatSpeechCandidate(candidate) {
  if (candidate?.voice) return `${candidate.voice.name} (${candidate.voice.lang})`;
  return `browser default (${candidate?.lang || 'en-GB'})`;
}

// "ice cream" -> audio/words/ice-cream.mp3. tools/audio/README.md says how the
// files are made; every word in vocab.json has one.
function getRecordedWordUrl(text) {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug ? `audio/words/${slug}.mp3` : null;
}

// One element plays every recording: Safari allows playback without a tap per
// element, so a word that plays by itself must reuse the tapped one.
function stopRecordedWord() {
  recordedWordPlayId++;
  recordedWordAudio?.pause();
}

// Play the recording of a word. onUnavailable runs once if it cannot be played.
function playRecordedWord(url, { rateScale, onStart, onUnavailable }) {
  recordedWordAudio ||= new Audio();
  const audio = recordedWordAudio;
  const playId = ++recordedWordPlayId;
  const isCurrent = () => recordedWordPlayId === playId;
  const fail = (reason) => {
    if (!isCurrent()) return;
    console.warn('Word recording unavailable, using browser speech:', url, reason);
    recordedWordPlayId++;
    onUnavailable();
  };

  audio.onplaying = () => { if (isCurrent()) onStart(); };
  audio.onerror = () => fail(audio.error?.message || 'load error');

  audio.src = url;
  audio.preservesPitch = true;
  audio.defaultPlaybackRate = rateScale;
  audio.playbackRate = rateScale;
  audio.play().catch(fail);
}

// Recordings are the default. A voice picked in 設定 wins, also while
// the browser is still loading its voice list.
function shouldUseRecordings() {
  if ((localStorage.getItem(SELECTED_VOICE_KEY) || 'auto') === 'auto') return true;
  const voices = (typeof synth?.getVoices === 'function') ? synth.getVoices() : [];
  return voices.length > 0 && !getSelectedSpeechVoice(voices);
}

function speakWord(word, { rateScale = 1 } = {}) {
  const text = String(word || '').trim();
  if (!text) {
    console.warn('No word available to speak');
    setSpeechFeedback('No word is ready to play yet.', true);
    return;
  }

  const attemptId = ++speechAttemptId;
  const handleStart = () => {
    if (speechAttemptId === attemptId) setSpeechFeedback('');
  };
  const speakWithBrowser = () => {
    if (speechAttemptId === attemptId) speakWordWithBrowser(text, { attemptId, rateScale, handleStart });
  };

  stopRecordedWord();
  try { window.speechSynthesis?.cancel(); } catch {}

  const recordingUrl = shouldUseRecordings() ? getRecordedWordUrl(text) : null;
  if (!recordingUrl) {
    speakWithBrowser();
    return;
  }
  playRecordedWord(recordingUrl, {
    rateScale,
    onStart: handleStart,
    onUnavailable: speakWithBrowser
  });
}

function speakWordWithBrowser(text, { attemptId, rateScale, handleStart }) {
  const speech = window.speechSynthesis;
  if (!speech || typeof SpeechSynthesisUtterance !== 'function') {
    console.error('Speech synthesis not supported in this browser');
    setSpeechFeedback('This browser does not support word audio playback.', true);
    return;
  }

  // Enhanced settings for iPad/iPhone with human-like British female voice
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isMobile = /Mobile|Android|iPhone|iPad/.test(navigator.userAgent);
  const ignoredSpeechErrors = new Set(['interrupted', 'canceled']);

  const buildUtterance = (candidate = null) => {
    const voice = candidate?.voice || null;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = candidate?.lang || voice?.lang || 'en-GB';
    if (voice) utterance.voice = voice;

    // Optimized for human-like, steady and gentle speech on mobile devices
    if (isIOS) {
      utterance.rate = 0.75;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
    } else if (isMobile) {
      utterance.rate = 0.8;
      utterance.pitch = 1.05;
      utterance.volume = 1.0;
    } else {
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
    }
    utterance.rate *= rateScale;
    return utterance;
  };

  const voiceCandidates = buildSpeechVoiceQueue();

  const speakUtterance = (candidateIndex = 0) => {
    const candidate = voiceCandidates[candidateIndex] || { voice: null, lang: 'en-GB' };
    const utterance = buildUtterance(candidate);
    let didStart = false;
    let movedToNextCandidate = false;

    const tryNextCandidate = (code) => {
      if (movedToNextCandidate || speechAttemptId !== attemptId) return;
      movedToNextCandidate = true;
      if (candidate.voice) markSpeechVoiceFailed(candidate.voice, code);

      const nextIndex = candidateIndex + 1;
      if (nextIndex < voiceCandidates.length) {
        console.warn(
          'Retrying speech with next English voice after error:',
          code,
          'next:',
          formatSpeechCandidate(voiceCandidates[nextIndex])
        );
        setSpeechFeedback('That voice failed in this browser. Trying another English voice...');
        setTimeout(() => {
          if (speechAttemptId === attemptId) speakUtterance(nextIndex);
        }, 80);
        return;
      }

      setSpeechFeedback(`Audio playback failed (${code}). Please choose another English voice or check browser speech settings.`, true);
    };

    utterance.onstart = () => {
      didStart = true;
      handleStart();
    };
    utterance.onerror = (event) => {
      const code = event?.error || 'unknown';
      if (speechAttemptId !== attemptId || movedToNextCandidate) return;

      if (ignoredSpeechErrors.has(code)) {
        console.warn('Speech synthesis was interrupted by a newer playback request:', code);
        return;
      }

      console.error('Speech synthesis error:', code, formatSpeechCandidate(candidate), event);
      tryNextCandidate(code);
    };

    try {
      if (speech.speaking || speech.pending) speech.cancel();
    } catch {}

    try { speech.resume(); } catch {}

    try {
      speech.speak(utterance);
      setTimeout(() => {
        if (speechAttemptId === attemptId && !didStart && !speech.speaking && !movedToNextCandidate) {
          tryNextCandidate('no-start');
        }
      }, 1200);
    } catch (error) {
      console.error('Speech synthesis failed:', error);
      tryNextCandidate('exception');
    }
  };

  // Keep speech inside the user's click/tap activation. If voices are not ready,
  // speak immediately with the system default voice instead of delaying playback.
  const voicesNow = (typeof synth?.getVoices === 'function') ? synth.getVoices() : [];
  if (!voicesNow || voicesNow.length === 0) console.warn('Voices not loaded yet, using system default voice');
  const voice = voiceCandidates.find(candidate => candidate.voice)?.voice || null;
  if (voice) console.log('Speaking with voice:', formatSpeechCandidate(voiceCandidates[0]));
  else console.warn('No reliable speech voice found, using browser default');

  speakUtterance(0);
}

// ---------- Word list and totals ----------
async function loadVocab() {
  try {
    const response = await fetch('vocab.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    vocab = await response.json();
    window.dispatchEvent(new CustomEvent('vocab:loaded'));
  } catch (error) {
    console.error('Failed to load vocabulary:', error);
  }
}

function updateProgress(level, category, correct, total) {
  const progress = getProgress();
  if (!progress[level]) progress[level] = {};
  if (!progress[level][category]) progress[level][category] = { correct: 0, total: 0 };

  progress[level][category].correct += correct;
  progress[level][category].total += total;

  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

// Adds a finished round to the totals behind the monthly report and the leaderboard.
// Returns the badges and holiday challenges that it completed.
function recordCompletedRound(words) {
  words.filter(item => item.kind !== 'mistake' && item.level).forEach((item) => {
    updateProgress(item.level, item.category, item.correct ? 1 : 0, 1);
  });
  const awards = collectAwards(vocab);
  updateLeaderboardsOnFinish(words);
  syncAccount();
  return awards;
}

function updateLeaderboardsOnFinish(words) {
  let perfectScores = Number(localStorage.getItem('perfectScores')) || 0;
  if (words.length >= 5 && words.every(item => item.correct)) {
    perfectScores++;
    localStorage.setItem('perfectScores', String(perfectScores));
  }
  if (!registeredSessionActive) return;

  const correct = Object.values(getProgress()).flatMap(level => Object.values(level))
    .reduce((sum, category) => sum + category.correct, 0);
  if (correct > 0) submitLeaderboardScore(LEADERBOARD_TYPES.WORDS_LEARNED, correct);
  if (perfectScores > 0) submitLeaderboardScore(LEADERBOARD_TYPES.PERFECT_SCORES, perfectScores);
}

// ---------- Who is signed in ----------
function loadIdentityStore() {
  try {
    const raw = localStorage.getItem(IDENTITY_STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch {
    return {};
  }
}

function saveIdentityStore(store) {
  try {
    localStorage.setItem(IDENTITY_STORE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota/private mode failures.
  }
}

function normalizeEmail(raw) {
  return (raw || '').trim().toLowerCase();
}

function buildDefaultIdentityStats() {
  return {
    totalSessions: 0,
    learnSessions: 0,
    reviewSessions: 0,
    totalQuestions: 0,
    totalScore: 0
  };
}

function upsertLocalIdentityProfile(rawProfile = {}) {
  const nickname = (rawProfile.nickname || '').trim();
  const googleEmail = normalizeEmail(rawProfile.googleEmail || '');

  if (!nickname || !googleEmail) return null;

  const key = nickname.toLowerCase();
  const now = Date.now();
  const store = loadIdentityStore();

  Object.keys(store).forEach((existingKey) => {
    if (existingKey === key) return;
    if (normalizeEmail(store[existingKey]?.googleEmail || '') === googleEmail) {
      delete store[existingKey];
    }
  });

  const existing = store[key];
  store[key] = {
    ...existing,
    nickname,
    googleEmail,
    createdAt: existing?.createdAt || now,
    lastLoginAt: existing?.lastLoginAt || now,
    stats: existing?.stats || buildDefaultIdentityStats()
  };

  saveIdentityStore(store);
  localStorage.setItem(ACTIVE_IDENTITY_KEY, key);
  return { key, profile: store[key] };
}

function isRegisteredSession() {
  return registeredSessionActive;
}

function setRegisteredSession(active) {
  registeredSessionActive = !!active;
  if (registeredSessionActive) moveGuestCalendarToCurrentUser();
}

function rememberNickname(name) {
  if (name) localStorage.setItem(USERNAME_KEY_FALLBACK, name);
}

// ---------- Cloud copy ----------
function readStorageValue(key) {
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function isObjectLike(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function deepClone(value) {
  if (value === null || typeof value === 'undefined') return value;
  if (typeof value !== 'object') return value;
  if (typeof structuredClone === 'function') {
    try { return structuredClone(value); } catch { /* fallback below */ }
  }
  return JSON.parse(JSON.stringify(value));
}

function asNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function uniqStrings(values) {
  return Array.from(new Set((values || []).filter(v => typeof v === 'string')));
}

const BACKEND_TIMEOUT_MS = 20000;
async function fetchBackendJson(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {})
  };

  const init = {
    method: options.method || 'GET',
    credentials: 'include',
    headers
  };

  if (typeof options.body !== 'undefined') {
    init.body = JSON.stringify(options.body);
    headers['Content-Type'] = 'application/json';
  }

  // Status 0 means that the server could not be reached.
  try {
    const response = await fetch(path, { ...init, signal: AbortSignal.timeout?.(BACKEND_TIMEOUT_MS) });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

let googleSignInReady = false;
function renderGoogleSignInButtons() {
  if (googleSignInReady) return;
  googleSignInReady = true;
  window.google.accounts.id.initialize({
    client_id: backendAuthState.googleClientId,
    callback: handleGoogleCredentialResponse
  });
  // Shown on the account screen, see today.js.
  window.google.accounts.id.renderButton(document.getElementById('accountGoogleButton'), {
    theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'zh_TW', width: 260
  });
}

function tryInitGoogleSignIn() {
  if (window.google?.accounts?.id) renderGoogleSignInButtons();
  else window.onGoogleLibraryLoad = renderGoogleSignInButtons;
}

function mergeProgressData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const out = {};

  const levelKeys = new Set([...Object.keys(remote), ...Object.keys(local)]);
  levelKeys.forEach((level) => {
    const localLevel = isObjectLike(local[level]) ? local[level] : {};
    const remoteLevel = isObjectLike(remote[level]) ? remote[level] : {};
    const catOut = {};
    const catKeys = new Set([...Object.keys(remoteLevel), ...Object.keys(localLevel)]);
    catKeys.forEach((cat) => {
      const localStats = isObjectLike(localLevel[cat]) ? localLevel[cat] : {};
      const remoteStats = isObjectLike(remoteLevel[cat]) ? remoteLevel[cat] : {};
      const total = Math.max(asNumber(localStats.total, 0), asNumber(remoteStats.total, 0));
      const correct = Math.min(total, Math.max(asNumber(localStats.correct, 0), asNumber(remoteStats.correct, 0)));
      catOut[cat] = { correct, total };
    });
    out[level] = catOut;
  });

  return out;
}

function mergeReviewData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const out = {};

  const words = new Set([...Object.keys(remote), ...Object.keys(local)]);
  words.forEach((word) => {
    const l = isObjectLike(local[word]) ? local[word] : {};
    const r = isObjectLike(remote[word]) ? remote[word] : {};
    const lSeen = asNumber(l.lastSeen, 0);
    const rSeen = asNumber(r.lastSeen, 0);
    const latest = lSeen >= rSeen ? l : r;

    const lHist = Array.isArray(l.history) ? l.history : [];
    const rHist = Array.isArray(r.history) ? r.history : [];
    const mergedHistoryMap = new Map();
    [...lHist, ...rHist].forEach((evt) => {
      if (!evt || typeof evt !== 'object') return;
      const ts = asNumber(evt.ts, 0);
      const phase = evt.phase === 'review' ? 'review' : 'learn';
      const mode = evt.mode === 'meaning' ? 'meaning' : 'spelling';
      const correct = !!evt.correct;
      const k = `${ts}|${phase}|${mode}|${correct ? 1 : 0}`;
      // Copies saved by an older app version lack typedAnswer and hinted, so combine both.
      const combined = { ...evt, ...mergedHistoryMap.get(k), ts, phase, mode, correct };
      ['selectedAnswer', 'correctAnswer'].forEach((field) => { if (!combined[field]) delete combined[field]; });
      mergedHistoryMap.set(k, combined);
    });

    const history = Array.from(mergedHistoryMap.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-300);

    // History is capped, so the stored totals can be larger than what it holds.
    const mergeCount = (field, matches) =>
      Math.max(asNumber(l[field], 0), asNumber(r[field], 0), history.filter(matches).length);
    const attempts = mergeCount('attempts', () => true);
    const correctCount = mergeCount('correct', evt => evt.correct);
    const learnAttempts = mergeCount('learnAttempts', evt => evt.phase === 'learn');
    const reviewAttempts = mergeCount('reviewAttempts', evt => evt.phase === 'review');
    const cycleCompleted = learnAttempts > 0 && reviewAttempts > 0;
    const lastSeen = Math.max(lSeen, rSeen, history[history.length - 1]?.ts || 0);
    const firstSeen = Math.min(
      asNumber(l.firstSeen, Number.MAX_SAFE_INTEGER),
      asNumber(r.firstSeen, Number.MAX_SAFE_INTEGER),
      history[0]?.ts || Number.MAX_SAFE_INTEGER
    );

    out[word] = {
      word,
      meaning: latest.meaning || l.meaning || r.meaning || '',
      emoji: latest.emoji || l.emoji || r.emoji || '',
      attempts,
      correct: Math.min(attempts, correctCount),
      firstSeen: Number.isFinite(firstSeen) && firstSeen !== Number.MAX_SAFE_INTEGER ? firstSeen : Date.now(),
      lastSeen: lastSeen || Date.now(),
      needsReview: latest.needsReview === true || !attempts || (Math.min(attempts, correctCount) / attempts) < 0.7,
      learnAttempts,
      reviewAttempts,
      cycleCompleted,
      lastMode: latest.lastMode === 'meaning' ? 'meaning' : 'spelling',
      history,
      lastQuestionKey: latest.lastQuestionKey || ''
    };
  });

  return out;
}

function mergeLeaderboardData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const out = {};

  const typeKeys = new Set([...Object.keys(remote), ...Object.keys(local)]);
  typeKeys.forEach((type) => {
    const localArr = Array.isArray(local[type]) ? local[type] : [];
    const remoteArr = Array.isArray(remote[type]) ? remote[type] : [];
    const merged = [...localArr, ...remoteArr]
      .filter(entry => entry && typeof entry === 'object')
      .reduce((map, entry) => {
        const key = `${entry.username || ''}|${entry.score || 0}|${entry.timestamp || ''}|${entry.eventName || ''}`;
        if (!map.has(key)) map.set(key, entry);
        return map;
      }, new Map());
    out[type] = Array.from(merged.values())
      .sort((a, b) => asNumber(b.score, 0) - asNumber(a.score, 0))
      .slice(0, 100);
  });

  return out;
}

function mergeDailyData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const localDate = local.date || '';
  const remoteDate = remote.date || '';

  if (!localDate) return deepClone(remote);
  if (!remoteDate) return deepClone(local);
  if (localDate !== remoteDate) {
    return (new Date(localDate).getTime() >= new Date(remoteDate).getTime()) ? deepClone(local) : deepClone(remote);
  }

  const localChallenges = Array.isArray(local.challenges) ? local.challenges : [];
  const remoteChallenges = Array.isArray(remote.challenges) ? remote.challenges : [];
  const byType = new Map();
  [...remoteChallenges, ...localChallenges].forEach((challenge) => {
    if (!challenge || !challenge.type) return;
    const prev = byType.get(challenge.type) || {};
    byType.set(challenge.type, {
      ...prev,
      ...challenge,
      progress: Math.max(asNumber(prev.progress, 0), asNumber(challenge.progress, 0)),
      completed: !!prev.completed || !!challenge.completed
    });
  });

  const challenges = Array.from(byType.values());
  return {
    date: localDate,
    challenges,
    completed: !!local.completed || !!remote.completed || (challenges.length > 0 && challenges.every(c => c.completed))
  };
}

function mergeDailyStreakData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const completedAt = streak => new Date(streak.lastComplete || 0).getTime() || 0;

  // A running streak is only valid with its own date, so take both from one side.
  const [source] = [local, remote].sort((a, b) =>
    (asNumber(b.current, 0) > 0) - (asNumber(a.current, 0) > 0)
    || completedAt(b) - completedAt(a)
    || asNumber(b.current, 0) - asNumber(a.current, 0));

  return {
    current: asNumber(source.current, 0),
    best: Math.max(asNumber(local.best, 0), asNumber(remote.best, 0)),
    lastComplete: source.lastComplete || ''
  };
}

function getCalendarUsers(value) {
  if (!isObjectLike(value)) return {};
  if (isObjectLike(value.users)) return value.users;
  // Old format: a plain date map for one local user.
  return Object.keys(value).length > 0 ? { local_default: { profile: {}, dates: value } } : {};
}

function mergeCalendarData(localValue, remoteValue) {
  const localUsers = getCalendarUsers(localValue);
  const remoteUsers = getCalendarUsers(remoteValue);
  const users = {};

  new Set([...Object.keys(remoteUsers), ...Object.keys(localUsers)]).forEach((key) => {
    const localDates = localUsers[key]?.dates || {};
    const remoteDates = remoteUsers[key]?.dates || {};
    const dates = {};
    new Set([...Object.keys(remoteDates), ...Object.keys(localDates)]).forEach((day) => {
      dates[day] = combineCalendarDays(localDates[day], remoteDates[day], Math.max);
    });
    users[key] = { profile: localUsers[key]?.profile || remoteUsers[key]?.profile || {}, dates };
  });

  return { version: 2, users };
}

function mergeEventProgressData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const out = {};

  const eventKeys = new Set([...Object.keys(remote), ...Object.keys(local)]);
  eventKeys.forEach((eventId) => {
    const l = isObjectLike(local[eventId]) ? local[eventId] : {};
    const r = isObjectLike(remote[eventId]) ? remote[eventId] : {};
    out[eventId] = {
      wordsLearned: uniqStrings([...(Array.isArray(r.wordsLearned) ? r.wordsLearned : []), ...(Array.isArray(l.wordsLearned) ? l.wordsLearned : [])]),
      challengesCompleted: uniqStrings([...(Array.isArray(r.challengesCompleted) ? r.challengesCompleted : []), ...(Array.isArray(l.challengesCompleted) ? l.challengesCompleted : [])])
    };
  });

  return out;
}

function mergeIdentityProfilesData(localValue, remoteValue) {
  const local = isObjectLike(localValue) ? localValue : {};
  const remote = isObjectLike(remoteValue) ? remoteValue : {};
  const out = {};

  const profileKeys = new Set([...Object.keys(remote), ...Object.keys(local)]);
  profileKeys.forEach((key) => {
    const l = isObjectLike(local[key]) ? local[key] : {};
    const r = isObjectLike(remote[key]) ? remote[key] : {};
    const lStats = isObjectLike(l.stats) ? l.stats : {};
    const rStats = isObjectLike(r.stats) ? r.stats : {};
    const createdAt = Math.min(
      asNumber(l.createdAt, Number.MAX_SAFE_INTEGER),
      asNumber(r.createdAt, Number.MAX_SAFE_INTEGER)
    );

    out[key] = {
      nickname: l.nickname || r.nickname || key,
      googleEmail: l.googleEmail || r.googleEmail || '',
      ...(l.birthday || r.birthday ? { birthday: l.birthday || r.birthday } : {}),
      createdAt: Number.isFinite(createdAt) && createdAt !== Number.MAX_SAFE_INTEGER ? createdAt : Date.now(),
      lastLoginAt: Math.max(asNumber(l.lastLoginAt, 0), asNumber(r.lastLoginAt, 0)),
      stats: {
        totalSessions: Math.max(asNumber(lStats.totalSessions, 0), asNumber(rStats.totalSessions, 0)),
        learnSessions: Math.max(asNumber(lStats.learnSessions, 0), asNumber(rStats.learnSessions, 0)),
        reviewSessions: Math.max(asNumber(lStats.reviewSessions, 0), asNumber(rStats.reviewSessions, 0)),
        totalQuestions: Math.max(asNumber(lStats.totalQuestions, 0), asNumber(rStats.totalQuestions, 0)),
        totalScore: Math.max(asNumber(lStats.totalScore, 0), asNumber(rStats.totalScore, 0))
      }
    };
  });

  return out;
}

function mergeReportArchiveData(localValue, remoteValue) {
  const local = Array.isArray(localValue) ? localValue : [];
  const remote = Array.isArray(remoteValue) ? remoteValue : [];
  const map = new Map();

  [...remote, ...local].forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const key = item.id || `${item.month || ''}|${item.createdAt || ''}`;
    if (!key) return;

    if (!map.has(key)) {
      map.set(key, item);
      return;
    }

    const prev = map.get(key);
    const prevLen = typeof prev?.html === 'string' ? prev.html.length : 0;
    const nextLen = typeof item?.html === 'string' ? item.html.length : 0;
    if (nextLen > prevLen) map.set(key, item);
  });

  return Array.from(map.values())
    .filter(item => item && item.month && item.createdAt && item.html)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, MAX_REPORT_ARCHIVE);
}

function mergeCloudDataForKey(key, localValue, remoteValue) {
  if (typeof localValue === 'undefined') return deepClone(remoteValue);
  if (typeof remoteValue === 'undefined') return deepClone(localValue);

  switch (key) {
    case 'englishAppProgress':
      return mergeProgressData(localValue, remoteValue);
    case 'englishAppReview':
      return mergeReviewData(localValue, remoteValue);
    case 'englishAppSessions':
      return mergePracticeSessions(localValue, remoteValue);
    case 'englishAppPracticeTime':
      return mergePracticeTime(localValue, remoteValue);
    case 'englishAppNotebook':
      return mergeNotebookData(localValue, remoteValue);
    case 'englishAppBuds':
      return mergeBudsData(localValue, remoteValue);
    case 'englishAppVerbs':
      return mergeVerbsData(localValue, remoteValue);
    case 'englishAppPoints':
      return mergePointsData(localValue, remoteValue);
    case 'englishAppRewards':
      return mergeRewardData(localValue, remoteValue);
    case 'englishAppLeaderboard':
      return mergeLeaderboardData(localValue, remoteValue);
    case 'englishAppDaily':
      return mergeDailyData(localValue, remoteValue);
    case 'englishAppDailyStreak':
      return mergeDailyStreakData(localValue, remoteValue);
    case 'englishAppCalendar':
      return mergeCalendarData(localValue, remoteValue);
    case 'englishAppEventProgress':
      return mergeEventProgressData(localValue, remoteValue);
    case 'achievements':
      return uniqStrings([...(Array.isArray(remoteValue) ? remoteValue : []), ...(Array.isArray(localValue) ? localValue : [])]);
    case 'perfectScores':
      return Math.max(asNumber(localValue, 0), asNumber(remoteValue, 0));
    case 'englishAppMonthlyHtmlReports':
      return mergeReportArchiveData(localValue, remoteValue);
    case 'englishAppIdentityProfiles':
      return mergeIdentityProfilesData(localValue, remoteValue);
    case 'englishAppActiveIdentity':
    case 'englishAppUsername':
      // readStorageValue() turns an all-digit nickname into a number.
      return String(localValue ?? '').trim() ? localValue : remoteValue;
    default:
      if (Array.isArray(localValue) && Array.isArray(remoteValue)) {
        return Array.from(new Set([...remoteValue, ...localValue]));
      }
      if (isObjectLike(localValue) && isObjectLike(remoteValue)) {
        return { ...remoteValue, ...localValue };
      }
      return localValue;
  }
}

function mergeCloudPayload(localPayload, remotePayload) {
  const localData = isObjectLike(localPayload?.data) ? localPayload.data : {};
  const remoteData = isObjectLike(remotePayload?.data) ? remotePayload.data : {};
  const mergedData = {};

  const keys = new Set([...Object.keys(remoteData), ...Object.keys(localData), ...CLOUD_SYNC_KEYS]);
  keys.forEach((key) => {
    mergedData[key] = mergeCloudDataForKey(key, localData[key], remoteData[key]);
  });

  return {
    meta: {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      identityKey: localPayload?.meta?.identityKey || remotePayload?.meta?.identityKey || '',
      nickname: localPayload?.meta?.nickname || remotePayload?.meta?.nickname || 'Anonymous',
      source: 'merge-local-remote'
    },
    data: mergedData
  };
}

// api/sync/push.js rejects payloads over 1.5 MB. Leave out the oldest practice
// sessions if needed, so the log can never block the rest of the progress.
const CLOUD_PAYLOAD_BUDGET_BYTES = 1_450_000;
function fitCloudPayload(payload) {
  const byteLength = value => new TextEncoder().encode(JSON.stringify(value)).length;
  const sessions = payload?.data?.englishAppSessions;
  let excess = byteLength(payload) - CLOUD_PAYLOAD_BUDGET_BYTES;
  if (excess <= 0 || !Array.isArray(sessions)) return payload;

  let dropped = 0;
  while (excess > 0 && dropped < sessions.length) {
    excess -= byteLength(sessions[dropped]) + 1;
    dropped++;
  }
  return { ...payload, data: { ...payload.data, englishAppSessions: sessions.slice(dropped) } };
}

function getCloudNickname() {
  const profile = loadIdentityStore()[localStorage.getItem(ACTIVE_IDENTITY_KEY) || ''];
  return profile?.nickname || localStorage.getItem(USERNAME_KEY_FALLBACK) || 'Anonymous';
}

function buildCloudPayload() {
  const data = {};
  CLOUD_SYNC_KEYS.forEach((key) => {
    const value = readStorageValue(key);
    if (typeof value !== 'undefined') data[key] = value;
  });

  return {
    meta: {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      identityKey: localStorage.getItem(ACTIVE_IDENTITY_KEY) || '',
      nickname: getCloudNickname(),
      source: 'browser'
    },
    data
  };
}

function applyCloudPayload(payload) {
  if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.data !== 'object') {
    throw new Error('Invalid cloud payload format.');
  }

  CLOUD_SYNC_KEYS.forEach((key) => {
    if (!(key in payload.data)) return;
    const value = payload.data[key];
    if (value === null || typeof value === 'undefined') {
      localStorage.removeItem(key);
      return;
    }

    if (typeof value === 'string') {
      localStorage.setItem(key, value);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  });

  window.dispatchEvent(new CustomEvent('cloud:applied'));
}

connectAccount();
loadVocab();
