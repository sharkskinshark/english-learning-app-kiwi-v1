// The 點數 screens: where the points came from (donut, days, details), the rewards and the
// rules. Also the list of the day on 今天. points.js works out the numbers.
const POINT_COLOURS = { today: '#257de0', buds: '#f47230', verbs: '#00b894', routine: '#f2a600', week: '#ee7fac', all: '#3f6b14' };

const POINTS_CSS = `
      .donut { display: block; width: 100%; max-width: 300px; margin: 0 auto; }
      .donut path { cursor: pointer; stroke: #fff; stroke-width: 2; }
      .donut path:focus-visible { outline: none; stroke: #1f2d12; stroke-width: 4; }
      .donut path.faded { opacity: .35; }
      .donut text { text-anchor: middle; font-size: 16px; fill: var(--soft); }
      .donut .sum { font-size: 44px; font-weight: 700; fill: var(--ink); }
      .areas { display: grid; gap: 6px; }
      .area { display: grid; grid-template-columns: 16px minmax(0, 1fr) auto 46px; gap: 10px; align-items: center; text-align: left; padding: 6px 12px; }
      .area > :last-child { font-weight: 400; text-align: right; color: var(--soft); }
      .swatch { width: 16px; height: 16px; border-radius: 5px; }
      .area[aria-pressed="true"], .point-days [aria-pressed="true"] { background: #eef5e2; border-color: var(--green); }
      .point-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; font-size: 13px; }
      .point-days button { padding: 4px 0; border-radius: 10px; font-size: 15px; line-height: 1.25; }
      .point-days button:disabled { opacity: .45; }
      .point-days small { display: block; font-size: 13px; font-weight: 400; }
      .bars button { display: grid; justify-items: center; border-color: transparent; font-size: 14px; }
      .column { width: 24px; height: 110px; margin: 2px 0; display: flex; flex-direction: column; justify-content: flex-end; gap: 2px; border-bottom: 1px solid var(--soft); }
      .column i:first-child { border-radius: 4px 4px 0 0; }
      .column .extra, .swatch.extra { opacity: .4; }
      .key { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: 14px; }
      .key span { display: flex; align-items: center; gap: 6px; }
      .period { display: grid; grid-template-columns: 48px minmax(0, 1fr) 48px; align-items: center; text-align: center; font-weight: 700; }
      .period button { padding: 0; }
      .detail { display: grid; gap: 2px; }
      .meter.tall { height: 14px; border-radius: 7px; }
      .part { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 8px 0; border-top: 1px solid #dbe8c8; }
      .part > i { width: 26px; height: 26px; border: 2px solid #6f9a35; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 14px; }
      .part.done > i { background: var(--green); border-color: var(--green); color: #fff; }
      .next-part { background: #fff3bf; }
      .sheet { table-layout: fixed; }
      .sheet th, .sheet td { text-align: center; padding: 8px 0; border-top: 1px solid #dbe8c8; }
      .sheet th:first-child { width: 30%; text-align: left; font-size: 15px; }
      .sheet small { display: block; font-size: 13px; font-weight: 400; }
      .sheet .now { background: #fff3bf; }
      .sheet i { width: 28px; height: 28px; margin: 0 auto; border: 2px solid #b9cf9a; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-size: 15px; }
      .sheet i.done { background: var(--green); border-color: var(--green); color: #fff; }
      .row.reward button { white-space: nowrap; }`;

function createPointsViews({ el, button, row, render, choices, shortDate, find, startPart, openPoints, openParent }) {
    const PAGES = [['chart', '得分分析'], ['rewards', '換獎勵'], ['rules', '規則']];
    const PERIODS = [['day', '一天'], ['week', '一週'], ['month', '一個月']];
    const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
    const REQUEST_LABELS = { pending: '等家長確認', approved: '已兌換', declined: '沒有兌換，點數已退回' };
    let page = 'chart';
    let notice = '';
    let period = 'week';
    let shownDate = ''; // a day of the shown period, '' for today
    let areaId = ''; // the chosen slice
    let pickedDay = '';
    let sheetDay = ''; // a day of the week on the must-do sheet, '' for this week

    const getArea = id => POINT_AREAS.find(area => area.id === id);
    const getWeekday = date => WEEKDAYS[(new Date(`${date}T12:00`).getDay() + 6) % 7];
    const nameDay = date => `${shortDate(date)}（${getWeekday(date)}）`;
    const sum = numbers => numbers.reduce((total, value) => total + value, 0);
    const colour = (id, isExtra = false) => ({ style: `background: ${POINT_COLOURS[id || 'all']}`, class: isExtra ? 'swatch extra' : 'swatch' });

    function reset() {
        page = 'chart';
        notice = '';
        shownDate = '';
        areaId = '';
        pickedDay = '';
        sheetDay = '';
    }

    /* ---------- The shown days ---------- */

    function listShownDays() {
        const date = shownDate || getLocalDateKey();
        if (period === 'day') return [date];
        if (period === 'week') return WEEKDAYS.map((_, i) => addDays(getReportSaturday(date), i));
        const [year, month] = date.split('-').map(Number);
        return Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => `${date.slice(0, 8)}${String(i + 1).padStart(2, '0')}`);
    }

    function describePeriod(days) {
        const today = getLocalDateKey();
        if (period === 'day') return days[0] === today ? `今天 ${nameDay(today)}` : nameDay(days[0]);
        if (period === 'month') return days[0].slice(0, 7).replace('-', ' 年 ').replace(' 0', ' ') + ' 月';
        return `${days.includes(today) ? '本週 ' : ''}${shortDate(days[0])} 到 ${shortDate(days[6])}`;
    }

    function periodBar(days, byDay) {
        const move = (date) => { shownDate = date; pickedDay = ''; render(); };
        const first = Object.keys(byDay).sort()[0] || getLocalDateKey();
        const step = (label, text, date, disabled) => el('button', { type: 'button', 'aria-label': label, disabled, onclick: () => move(date) }, text);
        return el('.period', {}, step('往前', '‹', addDays(days[0], -1), days[0] <= first),
            el('span', { role: 'status' }, describePeriod(days)),
            step('往後', '›', addDays(days.at(-1), 1), days.at(-1) >= getLocalDateKey()));
    }

    /* ---------- The donut ---------- */

    function chooseArea(id) {
        areaId = areaId === id ? '' : id;
        render();
        find(`[data-area="${id}"]`)?.focus({ preventScroll: true });
        // On a phone the days are below the donut.
        if (areaId && window.innerWidth < 700) {
            const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            find('[data-days]')?.scrollIntoView({ block: 'center', behavior: isCalm ? 'auto' : 'smooth' });
        }
    }

    function donut(totals, all) {
        const svg = (name, props, ...children) => {
            const node = document.createElementNS('http://www.w3.org/2000/svg', name);
            Object.entries(props).forEach(([key, value]) => node.setAttribute(key, value));
            node.append(...children);
            return node;
        };
        const at = (radius, turn) => `${(150 + radius * Math.sin(turn * 2 * Math.PI)).toFixed(2)} ${(150 - radius * Math.cos(turn * 2 * Math.PI)).toFixed(2)}`;
        let start = 0;
        const slices = POINT_AREAS.filter(({ id }) => totals[id]).map(({ id, name }) => {
            const share = totals[id] / all;
            const end = start + Math.min(share, 0.9999); // a full circle has no start and end to draw between
            const [outer, large] = [areaId === id ? 142 : 134, share > 0.5 ? 1 : 0];
            const slice = svg('path', {
                role: 'button', tabindex: 0, 'aria-label': `${name} ${totals[id]} 點`, 'aria-pressed': areaId === id, fill: POINT_COLOURS[id],
                class: areaId && areaId !== id ? 'faded' : '',
                d: `M${at(outer, start)} A${outer} ${outer} 0 ${large} 1 ${at(outer, end)} L${at(82, end)} A82 82 0 ${large} 0 ${at(82, start)} Z`
            });
            slice.addEventListener('click', () => chooseArea(id));
            slice.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseArea(id); }
            });
            start += share;
            return slice;
        });
        return svg('svg', { class: 'donut', viewBox: '0 0 300 300' }, ...slices,
            svg('text', { x: 150, y: 120 }, areaId ? getArea(areaId).name : '一共'),
            svg('text', { x: 150, y: 167, class: 'sum' }, String(areaId ? totals[areaId] : all)),
            svg('text', { x: 150, y: 193 }, '點'));
    }

    function donutCard(days, byDay) {
        const totals = Object.fromEntries(POINT_AREAS.map(({ id }) => [id, sum(days.map(date => getAreaPoints(byDay[date], id)))]));
        const all = sum(Object.values(totals));
        return el('section.card', {}, el('h2', {}, '點數從哪裡來'),
            all ? donut(totals, all) : el('p', {}, '這段時間還沒有點數。'),
            el('.areas', {}, POINT_AREAS.map(({ id, name }) =>
                el('button.area', { type: 'button', 'data-area': id, 'aria-pressed': String(areaId === id), onclick: () => chooseArea(id) },
                    el('i', colour(id)), el('span', {}, name), el('span', {}, `${totals[id]} 點`), el('span', {}, `${all ? Math.round(totals[id] / all * 100) : 0}%`)))),
            areaId ? button('看全部', () => chooseArea(areaId)) : el('p.soft', {}, period === 'day' ? '點一個顏色，看得到點數的原因。' : '點一個顏色，看是哪一天得到的。'));
    }

    /* ---------- The days ---------- */

    function pickDay(date) {
        pickedDay = pickedDay === date ? '' : date;
        render();
        find(`[data-day="${date}"]`)?.focus({ preventScroll: true });
    }

    function daysCard(days, byDay) {
        const today = getLocalDateKey();
        const pointsOn = date => getAreaPoints(byDay[date], areaId);
        const title = areaId ? `${getArea(areaId).name}：哪一天得到的` : '每一天得到的點數';
        const dayButton = (date, ...content) => el('button', {
            type: 'button', 'data-day': date, disabled: date > today, 'aria-pressed': String(pickedDay === date), 'aria-label': `${nameDay(date)} ${pointsOn(date)} 點`, onclick: () => pickDay(date)
        }, content);
        const hint = el('p.soft', {}, '點一天，看那天的明細。');
        if (period === 'month') {
            return el('section.card', { 'data-days': true }, el('h2', {}, title),
                el('.point-days', {}, WEEKDAYS.map(name => el('span', {}, name)), Array.from({ length: WEEKDAYS.indexOf(getWeekday(days[0])) }, () => el('span')),
                    days.map(date => dayButton(date, String(Number(date.slice(8))), el('small', {}, pointsOn(date) ? `${pointsOn(date)} 點` : '－')))),
                hint);
        }
        const highest = Math.max(1, ...days.map(pointsOn));
        const doneOn = (date) => {
            const day = byDay[date] || {};
            return areaId ? day[getArea(areaId).done] || 0 : getDonePoints(day);
        };
        const part = (points, isExtra) => points > 0 && el(`i${isExtra ? '.extra' : ''}`, { style: `width: 100%; height: ${points / highest * 106}px; background: ${POINT_COLOURS[areaId || 'all']}` });
        return el('section.card', { 'data-days': true }, el('h2', {}, title),
            el('.point-days.bars', {}, days.map(date => dayButton(date, el('span', {}, date > today ? '－' : String(pointsOn(date))),
                el('.column', {}, part(pointsOn(date) - doneOn(date), areaId !== 'week'), part(doneOn(date))), el('span', {}, getWeekday(date))))),
            areaId !== 'week' && el('.key', {}, el('span', {}, el('i', colour(areaId)), '做完練習'), el('span', {}, el('i', colour(areaId, true)), areaId ? '加分' : '加分和每週獎勵')),
            hint);
    }

    function detailCard(date, byDay) {
        const day = byDay[date] || {};
        const areas = areaId ? [getArea(areaId)] : POINT_AREAS;
        return el('section.card', {}, el('h2', {}, `${nameDay(date)}的明細`),
            areas.map(({ id, name, done, reasons }) => {
                const points = getAreaPoints(day, id);
                if (!points) return (done || areaId) && row(name, done ? '沒有練完' : '0 點');
                return el('.detail', {}, row(name, `${points} 點`), reasons.filter(reason => day[reason]).map(reason =>
                    el('.row.soft', {}, el('span', {}, POINT_LABELS[reason]), el('span', {}, `+${day[reason]}`))));
            }),
            !areaId && hasNewPointRules(date) && el('p.soft', {}, `滿點 ${POINTS_FULL_DAY} 點，這天做到 ${getDonePoints(day)} 點。`),
            !hasNewPointRules(date) && el('p.soft', {}, '這天照舊的點數規則計算。'));
    }

    /* ---------- What to do next ---------- */

    // What the records say about a part, so that the child knows why.
    function describeNeed(id) {
        if (id === 'today') {
            const count = getNotebookEntries().filter(entry => !entry.mastered).length;
            return count > 0 && `筆記裡還有 ${count} 個字沒記牢。`;
        }
        if (id === 'buds') {
            const count = listFamiliarity().filter(needsPractice).length;
            return count > 0 && `有 ${count} 個字還不夠熟。`;
        }
        if (id === 'verbs') {
            const habit = VERB_STAGES.flatMap(({ rules }) => rules).map(rule => getRuleState(rule)).filter(state => state.isHabit).sort((a, b) => b.misses - a.misses)[0];
            return habit && `最常錯的規則：${VERB_RULES[habit.rule].name}。`;
        }
        return false;
    }

    function nextCard(byDay) {
        const next = suggestPractice(getLocalDateKey(), byDay);
        if (!next) return el('section.card.next-part', {}, el('h2', {}, '今天四項都做完了'), el('p', {}, `${POINTS_FULL_DAY} 點滿點拿到了，明天再來。`));
        const { area, isMustDo, points, days } = next;
        const need = describeNeed(area.id);
        return el('section.card.next-part', {}, el('h2', {}, `接下來練：${area.name}`),
            el('p', {}, `${isMustDo ? '今天的必練還差這一項' : '必練都做完了，這是選練'}，做完再得 ${points} 點。這週練了 ${days} 天。`),
            need && el('p', {}, need),
            button('去練習', () => startPart(area.id), 'primary'));
    }

    function weekGoalCard(byDay) {
        const { days, points } = POINT_RULES.week;
        const done = countGoalDays(byDay);
        return el('section.card', {}, row('本週做完必練', `${done} / ${days} 天`),
            el('.meter.tall', { 'aria-hidden': 'true' }, el('i', { style: `width: ${Math.min(100, done / days * 100)}%` })),
            el('p.soft', {}, done >= days ? `本週的 ${points} 點獎勵拿到了。` : `週六到週五有 ${days} 天做完當天的必練，再得 ${points} 點。`));
    }

    /* ---------- The count on Friday ---------- */

    function settledCard(balance) {
        const { isOpen, start, end, points } = getSettledWeek();
        const max = getRedeemMax();
        return el('section.card.next-part', {}, el('h2', {}, isOpen ? '本週結算' : '這週到目前為止'),
            row(`${shortDate(start)} 到 ${shortDate(end)} 得到`, `${points} 點`),
            row('現在可以用', `${balance.available} 點`),
            isOpen && row('這週還可以換', `${getRedeemLeft(getRedeemFriday())} / ${max} 點`),
            el('p.soft', {}, isOpen ? '可以換到週日晚上。' : `週五晚上 ${REDEEM_FROM_HOUR - 12} 點結算，到週日都可以換。`,
                `每週最多換 ${max} 點，同一個獎項每週一次。沒用完的點數留到下週。`));
    }

    // For 今天, from Friday evening until Sunday.
    function settledNote() {
        const { isOpen, points } = getSettledWeek();
        return isOpen && el('section.card.next-part', {}, row('本週結算', `${points} 點`),
            button('看看可以換什麼', () => { page = 'rewards'; openPoints(); }));
    }

    /* ---------- 今天: the list of the day ---------- */

    function checklist() {
        const today = getLocalDateKey();
        const day = getPointsByDay()[today] || {};
        const rules = getPointRules(today);
        return el('section.card', {}, row('今天的滿點', `${getDonePoints(day)} / ${POINTS_FULL_DAY} 點`),
            el('.meter.tall', { 'aria-hidden': 'true' }, el('i', { style: `width: ${getDonePoints(day) / POINTS_FULL_DAY * 100}%` })),
            el('div', {}, DAILY_AREAS.map(({ id, name, done }) => {
                const isDone = isPartDone(id, day);
                return el(`.part${isDone ? '.done' : ''}`, {}, el('i', { 'aria-hidden': 'true' }, isDone && '✓'),
                    el('span', {}, name, el('br'), el('span.soft', {}, `${getMustDo(today).includes(id) ? '必練' : '選練'}，${rules[done]} 點`)),
                    isDone ? el('span.soft', {}, '完成了') : el('button', { type: 'button', 'aria-label': `開始${name}`, onclick: () => startPart(id) }, '開始'));
            })));
    }

    /* ---------- 紀錄: the must-do sheet of Monday to Friday ---------- */

    function mustDoSheet() {
        const today = getLocalDateKey();
        const byDay = getPointsByDay();
        const week = getRoutineWeek(sheetDay || today);
        const [monday, friday] = [week[0].date, week[4].date];
        const first = Object.keys(byDay).sort()[0] || today;
        const doneDays = week.filter(({ date }) => DAILY_AREAS.every(({ id }) => isPartDone(id, byDay[date]))).length;
        const step = (label, text, days, disabled) => el('button', { type: 'button', 'aria-label': label, disabled, onclick: () => { sheetDay = addDays(monday, days); render(); } }, text);
        const cell = (id, date) => {
            const isDone = isPartDone(id, byDay[date]);
            return el(`td${date === today ? '.now' : ''}`, {},
                el(`i${isDone ? '.done' : ''}`, { role: 'img', 'aria-label': isDone ? '完成了' : date >= today ? '還沒做' : '沒有做' }, isDone ? '✓' : date < today && '－'),
                id === 'routine' && hasNewPointRules(date) && el('small', {}, getSchoolDayStory(date).dayName));
        };
        return el('section.card', {}, row('必練紀錄單', `${doneDays} / 5 天全部完成`),
            el('.period', {}, step('前一週', '‹', -7, monday <= first), el('span', { role: 'status' }, `${shortDate(monday)} 到 ${shortDate(friday)}`),
                step('後一週', '›', 7, addDays(monday, 7) > today)),
            el('table.sheet', {},
                el('thead', {}, el('tr', {}, el('th', {}, ''), week.map(({ name, date }) => el(`th${date === today ? '.now' : ''}`, { scope: 'col' }, name, el('small', {}, shortDate(date)))))),
                el('tbody', {}, DAILY_AREAS.map(({ id, name }) => el('tr', {}, el('th', { scope: 'row' }, name), week.map(({ date }) => cell(id, date)))))),
            el('p.soft', {}, '練完會自己打勾。日常生活下面寫的是那天的短文。'));
    }

    /* ---------- The pages ---------- */

    function chartPage() {
        const byDay = getPointsByDay();
        const days = listShownDays();
        const detailDay = period === 'day' ? days[0] : pickedDay;
        return [
            choices('.three', '期間', PERIODS, period, (key) => { period = key; shownDate = ''; pickedDay = ''; }),
            periodBar(days, byDay),
            el('.grid.cols', {}, donutCard(days, byDay),
                el('.grid', {}, period !== 'day' && daysCard(days, byDay), detailDay && detailCard(detailDay, byDay), nextCard(byDay), weekGoalCard(byDay)))
        ];
    }

    function rewardsPage() {
        const balance = getPointsBalance();
        const rewards = listRewards();
        const requests = listRewardRequests();
        return [
            notice && el('p.tip', { role: 'status' }, notice),
            settledCard(balance),
            el('section.card', {}, el('h2', {}, '可以換的獎勵'),
                rewards.length === 0 && el('p', {}, '還沒有獎勵。請家長到下面的「家長設定」加上去。'),
                rewards.map((reward, i) => {
                    const block = getRewardBlock(reward, balance.available);
                    return el('.row.reward', {}, el('span', {}, REWARD_RANKS[i] && el('span.soft', {}, REWARD_RANKS[i], el('br')), reward.title, el('br'), el('strong', {}, `${reward.cost} 點`)),
                        block ? el('span.soft', {}, block) : button('我要換', () => {
                            notice = requestReward(reward.id) ? `「${reward.title}」已經送出，等家長確認。` : '沒有送出，請再試一次。';
                            render();
                        }));
                })),
            requests.length > 0 && el('section.card', {}, el('h2', {}, '兌換紀錄'), requests.slice(0, 10).map(request =>
                el('.row.reward', {}, el('span', {}, request.title, el('br'), el('span.soft', {}, `${shortDate(getLocalDateKey(new Date(request.askedAt)))}　${REQUEST_LABELS[request.status]}`)),
                    el('strong', {}, `${request.cost} 點`)))),
            button('家長設定', openParent)
        ];
    }

    function rulesPage() {
        const { again, first, corrected, fixed, mastered, budsClean, verbsClean, verbsFixed, verbsLearned, cards, week } = POINT_RULES;
        const counted = (label, { each, dailyMax }) => row(label, `${each} 點，每天最多 ${dailyMax}`);
        return [el('.grid.cols', {},
            el('section.card', {}, el('h2', {}, `每天滿點 ${POINTS_FULL_DAY} 點`),
                DAILY_AREAS.map(({ id, name, done }) => row(`${name}（${MUST_DO.includes(id) ? '每天必練' : '週一到週五必練'}）`, `${POINT_RULES[done]} 點`)),
                el('p.soft', {}, '每一項一天算一次。做完就拿滿，答錯不會扣點。'),
                el('p.soft', {}, '日常生活在週末是選練。週一到週五一天一篇，要練標著「上學日必練」的短文才有點數。打勾不算點數。')),
            el('section.card', {}, el('h2', {}, `加分，合起來每天最多 ${BONUS_DAILY_MAX} 點`),
                row('今天的練習，練完第二回', `${again} 點`), counted('第一次就拼對一個字', first), counted('當場訂正一個字', corrected),
                counted('克服一個舊錯誤', fixed), counted('把一個字記牢', mastered), counted('Spelling Buds 沒有猜錯的字', budsClean),
                counted('看完動詞教學，再練都答對', verbsClean), counted('改掉常犯的動詞錯誤', verbsFixed)),
            el('section.card', {}, el('h2', {}, '另外的獎勵'),
                row(POINT_LABELS.week, `${week.points} 點`), row(POINT_LABELS.cards, `${cards} 點`), row(POINT_LABELS.verbsLearned, `${verbsLearned} 點`),
                el('p.soft', {}, '字卡每週算一次，每條動詞規則只算一次。')),
            el('section.card', {}, el('h2', {}, '每週五結算和兌換'),
                row('一週', '週六到週五'), row('結算', `週五晚上 ${REDEEM_FROM_HOUR - 12} 點`), row('兌換', '結算後到週日'), row('每週最多換', `${getRedeemMax()} 點`),
                el('p.soft', {}, '同一個獎項每週一次。沒用完的點數留到下週，不會過期。家長同意以後才會扣點。')),
            el('section.card', {}, el('h2', {}, '新規則從哪一天開始'),
                el('p', {}, `${POINT_RULES_SINCE.replaceAll('-', '/')} 起照這一頁計算。之前的日子照舊規則，點數不變。`)))];
    }

    function view() {
        const { available, earned, spent, held } = getPointsBalance();
        return [
            el('h1', {}, '我的點數'),
            el('section.card.balance', {}, el('span', {}, '現在可以用'), el('strong', {}, String(available)),
                el('span', {}, `一共得到 ${earned} 點，換掉 ${spent} 點${held ? `，等確認 ${held} 點` : ''}。`)),
            choices('.three', '點數', PAGES, page, (key) => { page = key; notice = ''; }),
            { chart: chartPage, rewards: rewardsPage, rules: rulesPage }[page]()
        ];
    }

    return { view, checklist, settledNote, mustDoSheet, closed: reset };
}
