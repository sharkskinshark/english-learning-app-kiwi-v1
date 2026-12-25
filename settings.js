// 設定 and the pages for the parent that open from it. today.js draws them and
// passes in its helpers.
function createSettingsViews({ el, button, menuButton, row, say, openTab, render, refresh, openRewards, budsCard }) {
    const SAMPLE_WORD = 'kiwi';
    const SHOWN = 10;
    let reportMonth = '';
    let ranking = null; // null: loading, 'failed', or the lists by type

    const pageTitle = title => el('.row', {}, el('h1', {}, title), button('回設定', () => openTab('settings'), 'plain'));

    /* ---------- 設定 ---------- */

    function accountCard() {
        const { nickname, email, text, failed, signedIn, signingOut, canSignIn, hasGuestRecords } = getAccountInfo();
        const whenIdle = (control) => { control.disabled = signingOut; return control; };
        return el('section.card', {}, el('h2', {}, '帳號'),
            nickname && el('p', {}, el('strong', {}, nickname), el('br'), email),
            text && el(failed ? 'p.tip' : 'p.soft', { role: 'status' }, text),
            canSignIn && button('登入 Gmail', askToSignIn, 'primary'),
            hasGuestRecords && [el('p', {}, '這台裝置還有一份登入前的練習，沒有加進帳號。'), button('加進這個帳號', addGuestRecords)],
            signedIn && el('.pair', {}, whenIdle(button('立即同步', syncAccount)), whenIdle(button('登出', signOutAccount))),
            signedIn && el('p.soft', {}, '登出時會先上傳，再清掉這台裝置上的紀錄。下次登入會再下載回來。'));
    }

    function displayCard() {
        const selected = getSelectedVoiceKey();
        const options = [{ key: 'auto', label: '美式錄音' }, ...listVoiceChoices()];
        const shields = window.shieldIntro; // missing if goal-intro.js did not load
        const kiwisHidden = document.getElementById('kiwi-container')?.style.display === 'none';
        return el('section.card.tall', {}, el('h2', {}, '聲音和畫面'),
            el('label', { for: 'voice' }, '發音'),
            el('select.field', { id: 'voice', onchange: event => selectVoice(event.target.value) },
                options.map(({ key, label }) => el('option', { value: key, selected: key === selected }, label))),
            button('試聽', () => say(SAMPLE_WORD)),
            el('p', { 'data-speech': true, role: 'status' }),
            el('p.soft', {}, '每個單字都有美式錄音，跟 KK 音標一致。其他聲音來自這台裝置，要增加請看 ',
                el('a', { href: 'https://support.apple.com/en-lamr/111798', target: '_blank', rel: 'noopener' }, 'Apple 的說明（英文）'), '。'),
            el('.row', {}, el('span', {}, '奇異果人動畫'),
                button(kiwisHidden ? '顯示' : '隱藏', () => { window.toggleKiwiAnimation(); render(); })),
            shields && el('.row', {}, el('span', {}, '打開時先看盾牌'),
                button(shields.isEnabled() ? '隱藏' : '顯示', () => { shields.setEnabled(!shields.isEnabled()); render(); })),
            shields && button('播放盾牌動畫', () => playGoalCelebration()));
    }

    const settings = () => [
        el('h1', {}, '設定'),
        el('.grid.cols', {}, accountCard(), displayCard(),
            el('section.card', {}, el('h2', {}, '給家長'),
                menuButton('獎勵和兌換確認', '›', openRewards),
                menuButton('拼字分析', '›', () => openTab('analysis')),
                menuButton('每月報告', '›', () => openTab('reports')),
                menuButton('排行榜', '›', openRanking)))
    ];

    /* ---------- 拼字分析 ---------- */

    function analysis() {
        const { causes, chunks, words } = getSpellingAnalysis();
        return [
            pageTitle('拼字分析'),
            words.length === 0 && el('.card', {}, el('p', {}, '還沒有拼錯的字。')),
            budsCard(),
            words.length > 0 && el('.grid.cols', {},
                el('section.card', {}, el('h2', {}, '錯的原因'),
                    [...Object.entries(MISTAKE_CAUSES).map(([cause, { label }]) => [cause, label]), ['', '還沒記原因']]
                        .filter(([cause]) => causes[cause]).map(([cause, label]) => row(label, `${causes[cause]} 個字`)),
                    el('p.soft', {}, '每個字用最近一次選的原因。')),
                el('section.card.tall', {}, el('h2', {}, '最常拼錯的字母'),
                    chunks.length === 0 && el('p', {}, '還沒有資料。'),
                    chunks.slice(0, SHOWN).map(chunk => el('.row.reward', {},
                        el('span', { lang: 'en' }, el('strong', {}, chunk.letters), chunk.sound ? ` [${chunk.sound}]` : '（不發音）', el('br'), chunk.words.join(', ')),
                        el('strong', {}, `${chunk.words.length} 個字`))),
                    el('p.soft', {}, '比較孩子寫的和正確的拼法，找出不一樣的字母。')),
                el('section.card', {}, el('h2', {}, '錯最多次的字'),
                    words.slice(0, SHOWN).map(entry => el('.row.reward', {},
                        el('span', {}, el('strong', { lang: 'en' }, entry.word), el('br'), entry.mastered ? '記牢了' : `隔天以後拼對 ${entry.recalls} / ${RECALLS_TO_MASTER}`),
                        el('strong', {}, `${entry.misses} 次`))))),
            words.length > 0 && button('看全部的字', () => openTab('notes'))
        ];
    }

    /* ---------- 每月報告 ---------- */

    function reports() {
        const thisMonth = getLocalDateKey().slice(0, 7);
        const month = reportMonth || thisMonth;
        const report = getMonthReport(month);
        const saved = listSavedReports();
        const move = (count, label, sign, disabled) => el('button', {
            type: 'button', 'aria-label': label, disabled, onclick: () => { reportMonth = addMonths(month, count); render(); }
        }, sign);
        const file = () => ({ month, html: buildReportHtml(report) });
        return [
            pageTitle('每月報告'),
            el('section.card', {},
                el('.row', {}, move(-1, '上個月', '‹', false), el('h2', {}, formatMonth(month)), move(1, '下個月', '›', month >= thisMonth)),
                describeMonthReport(report).map(([label, value]) => row(label, value)),
                report.missed.length > 0 && el('p', {}, '錯過的字：', el('span', { lang: 'en' }, report.missed.map(({ word, count }) => (count > 1 ? `${word} ×${count}` : word)).join(', '))),
                el('.pair', {}, button('打開報告', () => openReport(file())), button('下載報告', () => openReport(file(), true)))),
            saved.length > 0 && el('section.card', {}, el('h2', {}, '以前存的報告'),
                saved.map(item => el('.row.reward', {},
                    el('span', {}, formatMonth(item.month), el('br'), el('span.soft', {}, `${getLocalDateKey(new Date(item.createdAt)).replaceAll('-', '/')} 存檔`)),
                    button('打開', () => openReport(item)))))
        ];
    }

    /* ---------- 排行榜 ---------- */

    async function openRanking() {
        ranking = null;
        openTab('ranking');
        if (!isRegisteredSession()) return;
        ranking = await fetchLeaderboard() || 'failed';
        refresh('ranking');
    }

    const rankingCard = (title, rows) => el('section.card', {}, el('h2', {}, title),
        rows.length === 0 && el('p', {}, '還沒有紀錄。'),
        el('ol', {}, rows.map(entry => el('li.round-row', {}, el('span.rank', {}, String(entry.rank)),
            entry.isCurrentUser ? el('strong', {}, `${entry.username}（你）`) : el('span', {}, entry.username),
            el('strong', {}, String(entry.bestScore))))));

    function rankingPage() {
        const content = () => {
            if (!isRegisteredSession()) return el('.card', {}, el('p', {}, '登入 Gmail 以後才能看排行榜。'));
            if (!ranking) return el('.card', {}, el('p', { role: 'status' }, '正在讀取排行榜。'));
            if (ranking === 'failed') return el('.card', {}, el('p', { role: 'status' }, '現在讀不到排行榜，請稍後再試。'));
            return el('.grid.cols', {}, Object.entries(LEADERBOARD_TITLES).map(([type, title]) => rankingCard(title, ranking[type] || [])));
        };
        return [
            pageTitle('排行榜'),
            content(),
            el('p.soft', {}, `節日冠軍比節日積分：每個節日的單字答對過一個 ${HOLIDAY_SCORE.word} 分，完成一個節日挑戰 ${HOLIDAY_SCORE.challenge} 分。`),
            el('p.soft', {}, '這是所有登入的人的排行，會顯示 Google 帳號的名稱。孩子跟自己比的排行在「紀錄」。')
        ];
    }

    // Some browsers load their voices late.
    synth?.addEventListener?.('voiceschanged', () => refresh('settings'));

    return { settings, analysis, reports, ranking: rankingPage };
}
