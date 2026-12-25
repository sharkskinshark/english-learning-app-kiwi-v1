(function () {
  'use strict';

  const SHIELD_TEMPLATE = '<svg viewBox="0 0 100 118" aria-hidden="true" focusable="false">' +
    '<path class="goal-shield-outline" d="M12 10 H88 V55 C88 82 70 101 50 111 C30 101 12 82 12 55 Z"></path>' +
    '<path class="goal-shield-fill" d="M16 14 H84 V55 C84 78 68 94 50 104 C32 94 16 78 16 55 Z"></path>' +
    '<path class="goal-shield-pattern" d="M50 16 V101 M18 52 H82 M31 22 C38 30 38 41 29 48 M69 22 C62 30 62 41 71 48 M30 65 C38 72 39 83 31 91 M70 65 C62 72 61 83 69 91"></path>' +
    '<path class="goal-shield-mark" d="M30 59 L44 73 L72 42"></path>' +
    '</svg>';

  const SKILL_MESSAGES = [
    'Reading and Writing shields are growing.',
    'Listening shields are joining in.',
    'Speaking shields are almost complete.',
    'Full shields unlocked. Keep practicing.'
  ];

  const TITLE = 'Full Shields Goal';
  const SUBTITLE = 'Collect 5 shields in Reading & Writing, Listening, and Speaking.';

  const INTRO_KEY = 'shield_intro_enabled'; // 'false': the app opens without the shields
  const SKIP_ONCE_KEY = 'englishAppSkipIntro'; // sessionStorage, see reloadWithoutIntro

  const SHIELD_INTERVAL_MS = 310;
  const SHIELD_START_DELAY_MS = 520;
  const HOME_FADE_DELAY_MS = 2600;
  const FADE_MS = 520;

  let timers = [];
  let resizeFrame = null;
  let resizeObserver = null;

  function $(id) { return document.getElementById(id); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function clearTimers() {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
  }

  function fitOne(el, padding) {
    if (!el) return;
    el.style.setProperty('--goal-fit-scale', '1');
    const naturalW = el.offsetWidth;
    const naturalH = el.offsetHeight;
    if (!naturalW || !naturalH) return;
    const availW = window.innerWidth - padding * 2;
    const availH = window.innerHeight - padding * 2;
    if (availW <= 0 || availH <= 0) return;
    const sx = availW / naturalW;
    const sy = availH / naturalH;
    let scale = Math.min(1, sx, sy);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    scale = Math.max(0.3, scale);
    el.style.setProperty('--goal-fit-scale', scale.toFixed(3));
  }

  function fitToViewport() {
    fitOne(document.querySelector('.goal-intro-content'), 16);
    fitOne(document.querySelector('.goal-stage-inner'), 16);
  }

  function scheduleFit() {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(fitToViewport);
  }

  function buildShields() {
    $$('.goal-shield-strip').forEach((strip) => {
      strip.innerHTML = '';
      for (let i = 0; i < 5; i += 1) {
        const shield = document.createElement('div');
        shield.className = 'goal-shield';
        shield.innerHTML = SHIELD_TEMPLATE;
        strip.appendChild(shield);
      }
    });
  }

  function resetAnimation() {
    clearTimers();
    const score = $('goalShieldCount');
    const message = $('goalEncourageText');
    const kiwiFamily = $('goalKiwiFamily');
    const confetti = $('goalConfetti');
    if (score) score.textContent = '0';
    if (message) message.textContent = 'Every practice round fills another shield.';
    if (kiwiFamily) kiwiFamily.classList.remove('is-complete');
    if (confetti) confetti.innerHTML = '';
    $$('.goal-shield').forEach((shield) => shield.classList.remove('is-earned'));
  }

  function launchConfetti() {
    const confetti = $('goalConfetti');
    if (!confetti) return;
    const colors = ['#f7c948', '#77b255', '#5f8fd8', '#df6f68'];
    confetti.innerHTML = '';
    for (let i = 0; i < 42; i += 1) {
      const piece = document.createElement('span');
      piece.style.left = (Math.random() * 100) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.42) + 's';
      piece.style.transform = 'rotate(' + (Math.random() * 160) + 'deg)';
      confetti.appendChild(piece);
    }
  }

  function disposeFitWatchers() {
    window.removeEventListener('resize', scheduleFit);
    window.removeEventListener('orientationchange', scheduleFit);
    if (resizeObserver) {
      try { resizeObserver.disconnect(); } catch (e) {}
      resizeObserver = null;
    }
    if (resizeFrame) {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = null;
    }
  }

  function exitToMainApp() {
    clearTimers();
    disposeFitWatchers();
    $('goalIntroScreen').classList.add('is-exiting');
    document.body.classList.remove('goal-animation-active');
    document.body.classList.add('goal-flow-fading');
    timers.push(window.setTimeout(closeStage, FADE_MS));
  }

  function playAnimation() {
    resetAnimation();
    document.body.classList.add('goal-animation-active');
    const score = $('goalShieldCount');
    const message = $('goalEncourageText');
    const kiwiFamily = $('goalKiwiFamily');
    const shields = $$('.goal-shield');

    shields.forEach((shield, index) => {
      timers.push(window.setTimeout(() => {
        shield.classList.add('is-earned');
        if (score) score.textContent = String(index + 1);
        if (message) {
          if (index < 5) message.textContent = SKILL_MESSAGES[0];
          else if (index < 10) message.textContent = SKILL_MESSAGES[1];
          else if (index < 14) message.textContent = SKILL_MESSAGES[2];
        }
        if (index === shields.length - 1) {
          if (message) message.textContent = SKILL_MESSAGES[3];
          if (kiwiFamily) kiwiFamily.classList.add('is-complete');
          launchConfetti();
          timers.push(window.setTimeout(exitToMainApp, HOME_FADE_DELAY_MS));
        }
      }, SHIELD_START_DELAY_MS + index * SHIELD_INTERVAL_MS));
    });
  }

  function closeStage() {
    clearTimers();
    disposeFitWatchers();
    document.body.classList.remove('goal-flow-active', 'goal-animation-active', 'goal-flow-fading');
    $('goalIntroScreen').hidden = true;
    $('goalAnimationStage').hidden = true;
  }

  function playShields(title, subtitle) {
    $('goalTitle').textContent = title;
    $('goalSubtitle').textContent = subtitle;
    $('goalAnimationStage').hidden = false;
    document.body.classList.add('goal-flow-active');
    buildShields();
    watchFit();
    // Start one frame later, so that the stage fades in.
    window.requestAnimationFrame(playAnimation);
  }

  // Played when the weekly goal is reached, and from 設定.
  function playGoalCelebration(title = TITLE, subtitle = SUBTITLE) {
    if (!document.body.classList.contains('goal-flow-active')) playShields(title, subtitle);
  }

  /* ---------- Opening screen ---------- */

  const isIntroEnabled = () => localStorage.getItem(INTRO_KEY) !== 'false';
  const setIntroEnabled = enabled => localStorage.setItem(INTRO_KEY, String(enabled));

  // For the reloads that the app does itself, such as signing out: nobody has just opened it.
  function reloadWithoutIntro() {
    sessionStorage.setItem(SKIP_ONCE_KEY, '1');
    window.location.reload();
  }

  function openIntro() {
    const skipOnce = sessionStorage.getItem(SKIP_ONCE_KEY);
    sessionStorage.removeItem(SKIP_ONCE_KEY);
    if (skipOnce || !isIntroEnabled()) return;
    const intro = $('goalIntroScreen');
    intro.hidden = false;
    document.body.classList.add('goal-flow-active');
    watchFit();
    $('goalCrestButton').addEventListener('click', () => {
      intro.classList.add('is-exiting');
      playShields(TITLE, SUBTITLE);
    }, { once: true });
    $('goalCrestButton').focus({ preventScroll: true });
  }

  function watchFit() {
    disposeFitWatchers();
    fitToViewport();
    window.requestAnimationFrame(fitToViewport);
    window.addEventListener('resize', scheduleFit);
    window.addEventListener('orientationchange', scheduleFit);
    if (window.ResizeObserver) {
      resizeObserver = new ResizeObserver(scheduleFit);
      $$('.goal-intro-content, .goal-stage-inner').forEach((el) => resizeObserver.observe(el));
    }
  }

  document.addEventListener('click', (event) => {
    if (event.target.closest('.goal-skip-button')) exitToMainApp();
  });

  window.playGoalCelebration = playGoalCelebration;
  window.shieldIntro = { isEnabled: isIntroEnabled, setEnabled: setIntroEnabled };
  window.reloadWithoutIntro = reloadWithoutIntro;

  openIntro();
})();
