// The drawer at the right side: what is done and not done today, and the must-do sheet from Monday
// to Friday. It opens by itself each time the app is opened, and from its handle at any time.
const DRAWER_CSS = `
      .drawer-handle { position: fixed; z-index: 10000; right: 0; top: 42%; width: 30px; min-height: 0; padding: 12px 0; display: grid; justify-items: center; gap: 4px;
        border-right: 0; border-radius: 12px 0 0 12px; background: #fff3bf; border-color: #e0b400; font-size: 13px; line-height: 1.25; }
      .drawer-handle.done { background: var(--green); border-color: var(--green); color: #fff; }
      .drawer-handle span { width: 1em; overflow-wrap: anywhere; }
      .drawer-shade { position: fixed; z-index: 10002; inset: 0; background: rgba(31, 45, 18, .45); }
      .drawer { position: fixed; z-index: 10003; top: 0; right: 0; bottom: 0; width: min(360px, 90vw); overflow-y: auto; overscroll-behavior: contain; background: #fff;
        display: grid; gap: 10px; align-content: start; border-radius: 20px 0 0 20px;
        padding: calc(12px + env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) 16px; }
      .drawer.slide { animation: drawer-in .25s ease-out; }
      @keyframes drawer-in { from { transform: translateX(100%); } }
      @media (prefers-reduced-motion: reduce) { .drawer.slide { animation: none; } }
      .drawer-part { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: center; min-height: 52px; border-top: 1px solid #dbe8c8; }
      .drawer-part button { min-height: 44px; }
      .drawer h2.sheet-title { margin-top: 6px; }
      .sheet { table-layout: fixed; }
      .sheet th, .sheet td { text-align: center; padding: 6px 0; border-top: 1px solid #dbe8c8; }
      .sheet th:first-child { width: 30%; text-align: left; font-size: 14px; }
      .sheet small { display: block; font-size: 13px; font-weight: 400; }
      .sheet .now { background: #fff3bf; }
      .sheet i, .drawer-part > i { width: 26px; height: 26px; border: 2px solid #b9cf9a; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 14px; }
      .sheet i { margin: 0 auto; }
      .sheet i.done, .drawer-part > i.done { background: var(--green); border-color: var(--green); color: #fff; }`;

function createDrawer({ el, button, row, render, shortDate, accountLine, find, startPart }) {
    const REMIND_AFTER_MS = 30 * 60 * 1000; // away for so long, coming back counts as opening the app
    let isOpen = false;
    let isSliding = false; // only the first drawing moves
    let isDue = true; // the reminder of this visit
    let sheetDay = ''; // a day of the shown week, '' for this week
    let hiddenAt = 0;

    function open() {
        isOpen = true;
        isSliding = true;
        sheetDay = '';
    }

    function close() {
        isOpen = false;
        render();
        find('.drawer-handle')?.focus({ preventScroll: true });
    }

    /* ---------- Today ---------- */

    function todayPart() {
        const today = getLocalDateKey();
        const day = getPointsByDay()[today] || {};
        const mustDo = getMustDo(today);
        const left = mustDo.filter(id => !isPartDone(id, day)).length;
        const next = DAILY_AREAS.find(({ id }) => mustDo.includes(id) && !isPartDone(id, day));
        const underWay = getRoutineUnderWay(today);
        const begin = (id) => { isOpen = false; startPart(id); };
        return [
            el('.row', {}, el('h2', {}, left > 0 ? `今天還有 ${left} 項必練` : '今天的必練都完成了！'), button('關掉', close, 'plain')),
            accountLine(),
            next && button(`開始：${next.name}`, () => begin(next.id), 'primary'),
            el('div', {}, DAILY_AREAS.map(({ id, name }) => {
                const isDone = isPartDone(id, day);
                return el('.drawer-part', {}, el(`i${isDone ? '.done' : ''}`, { 'aria-hidden': 'true' }, isDone && '✓'),
                    el('span', {}, name, !mustDo.includes(id) && el('span.soft', {}, '（選練）'),
                        id === 'routine' && underWay && el('span.soft', {}, el('br'), describeRoutineLeft(underWay))),
                    isDone ? el('span.soft', {}, '完成了') : button(id === 'routine' && underWay ? '繼續' : '去練習', () => begin(id)));
            }))
        ];
    }

    /* ---------- Monday to Friday ---------- */

    function weekPart() {
        const today = getLocalDateKey();
        const byDay = getPointsByDay();
        const week = getRoutineWeek(sheetDay || today);
        const [monday, friday] = [week[0].date, week[4].date];
        const first = Object.keys(byDay).sort()[0] || today;
        const doneDays = week.filter(({ date }) => DAILY_AREAS.every(({ id }) => isPartDone(id, byDay[date]))).length;
        const step = (label, text, days, disabled) => el('button', {
            type: 'button', 'aria-label': label, disabled,
            onclick: () => { sheetDay = addDays(monday, days); render(); find(`.drawer [aria-label="${label}"]:enabled, .drawer .plain`)?.focus({ preventScroll: true }); }
        }, text);
        const cell = (id, date) => {
            const isDone = isPartDone(id, byDay[date]);
            return el(`td${date === today ? '.now' : ''}`, {},
                el(`i${isDone ? '.done' : ''}`, { role: 'img', 'aria-label': isDone ? '完成了' : date >= today ? '還沒做' : '沒有做' }, isDone ? '✓' : date < today && '－'),
                id === 'routine' && hasNewPointRules(date) && el('small', {}, getSchoolDayStory(date).dayName));
        };
        return [
            el('h2.sheet-title', {}, '必練紀錄單'),
            el('.period', {}, step('前一週', '‹', -7, monday <= first), el('span', { role: 'status' }, `${shortDate(monday)} 到 ${shortDate(friday)}`),
                step('後一週', '›', 7, addDays(monday, 7) > today)),
            el('table.sheet', {},
                el('thead', {}, el('tr', {}, el('th', {}, ''), week.map(({ name, date }) => el(`th${date === today ? '.now' : ''}`, { scope: 'col' }, name, el('small', {}, shortDate(date)))))),
                el('tbody', {}, DAILY_AREAS.map(({ id, name }) => el('tr', {}, el('th', { scope: 'row' }, name), week.map(({ date }) => cell(id, date)))))),
            row('四項都完成', `${doneDays} / 5 天`)
        ];
    }

    /* ---------- The drawer ---------- */

    // What today.js puts over the page. It is only asked for on pages with the menu.
    function view() {
        if (isDue) {
            isDue = false;
            open();
        }
        if (!isOpen) {
            const day = getPointsByDay()[getLocalDateKey()];
            const mustDo = getMustDo();
            const done = mustDo.filter(id => isPartDone(id, day)).length;
            return el(`button.drawer-handle${done === mustDo.length ? '.done' : ''}`, {
                type: 'button', 'aria-label': `必練紀錄單，今天完成 ${done} 項，共 ${mustDo.length} 項`, onclick: () => { open(); render(); }
            }, el('span', {}, '必練'), `${done}/${mustDo.length}`);
        }
        let startX = 0;
        const drawer = el(`.drawer${isSliding ? '.slide' : ''}`, {
            role: 'dialog', 'aria-modal': 'true', 'aria-label': '必練紀錄單',
            ontouchstart: (event) => { startX = event.touches[0].clientX; },
            ontouchend: (event) => { if (event.changedTouches[0].clientX - startX > 80) close(); }
        }, todayPart(), weekPart());
        return [el('.drawer-shade', { onclick: close }), drawer];
    }

    // After the page is drawn: a keyboard starts inside the drawer, but not behind the opening screen.
    function drawn() {
        if (!isOpen || !isSliding) return;
        isSliding = false;
        if (!document.body.classList.contains('goal-flow-active')) find('.drawer .plain')?.focus({ preventScroll: true });
    }

    document.addEventListener('keydown', (event) => { if (isOpen && event.key === 'Escape') close(); });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') hiddenAt = Date.now();
        else if (hiddenAt && (Date.now() - hiddenAt > REMIND_AFTER_MS || getLocalDateKey(new Date(hiddenAt)) !== getLocalDateKey())) isDue = true;
    });

    return { view, drawn, isOpen: () => isOpen };
}
