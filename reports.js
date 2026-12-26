// The monthly report for the parent. It is worked out from the same records as 紀錄 and 筆記.

function getMonthReport(month) {
    const { days, minutes } = sumPractice(date => date.startsWith(month));
    let answers = 0;
    let correct = 0;
    const words = new Set();
    const missed = {};
    Object.values(getReviewWords()).forEach(entry => entry.history.forEach((evt) => {
        if (getLocalDateKey(new Date(evt.ts)).slice(0, 7) !== month) return;
        if (!evt.fromBuds) answers++;
        words.add(entry.word);
        if (evt.correct) correct++;
        else missed[entry.word] = (missed[entry.word] || 0) + 1;
    }));
    // Words filled in in Spelling Buds are practised, but they are no answers.
    Object.entries(getBudsData().plays).forEach(([word, plays]) => {
        if (plays.some(play => dayOf(play.ts).slice(0, 7) === month && (isFinished(play) || countWrong(play)))) words.add(word);
    });
    const verbs = getVerbsData().answers.filter(answer => isFirstTry(answer) && dayOf(answer.ts).slice(0, 7) === month);
    return {
        verbs: { total: verbs.length, correct: verbs.filter(answer => answer.ok).length },
        month, answers, correct, days, minutes,
        words: words.size,
        recall: getRecall(day => day.slice(0, 7))[month] || { total: 0, correct: 0 },
        missed: Object.entries(missed).map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count)
    };
}

const formatShare = ({ correct, total }) => (total ? `${Math.round((correct / total) * 100)}%` : '沒有資料');

function describeMonthReport(report) {
    return [
        ['練習天數', `${report.days} 天`],
        ['練習時間', `${report.minutes} 分鐘`],
        ['練過的字', `${report.words} 個`],
        ['作答', `${report.answers} 次，答對 ${report.correct} 次`],
        ['隔天以後還記得的比例', formatShare(report.recall)],
        ['動詞變化第一次就答對', report.verbs.total ? `${report.verbs.correct} / ${report.verbs.total} 題` : '沒有資料']
    ];
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
}

function buildReportHtml(report) {
    const entries = getNotebookEntries();
    const { nickname } = getAccountInfo();
    const table = (head, rows) => `<table><thead><tr>${head.map(cell => `<th>${escapeHtml(cell)}</th>`).join('')}</tr></thead>
<tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const title = `${formatMonth(report.month)}英文練習報告`;
    return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
body { font: 16px/1.6 'Noto Sans TC', sans-serif; color: #1f2d12; max-width: 720px; margin: 0 auto; padding: 24px; }
h1 { font-size: 24px; } h2 { font-size: 18px; margin-top: 28px; }
table { width: 100%; border-collapse: collapse; } th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #dbe8c8; }
</style>
</head>
<body>
<h1>${title}</h1>
<p>${nickname ? `${escapeHtml(nickname)}，` : ''}${getLocalDateKey().replaceAll('-', '/')} 製作</p>
${table(['這個月', ''], describeMonthReport(report))}
<h2>這個月錯過的字</h2>
${report.missed.length ? table(['單字', '錯幾次'], report.missed.map(({ word, count }) => [word, count])) : '<p>沒有。</p>'}
<h2>到製作這天為止</h2>
${table(['級別', '練過', '記牢'], getLevelProgress(vocab).map(({ level, total, practised, mastered }) =>
        [LEVEL_LABELS[level], `${practised} / ${total} 個字`, `${mastered} 個`]))}
<p>錯過的字裡，還沒記牢 ${entries.filter(entry => !entry.mastered).length} 個，記牢了 ${entries.filter(entry => entry.mastered).length} 個。在三個不同的日子都拼對，才算記牢。</p>
</body>
</html>`;
}

/* ---------- Files ---------- */

// Reports saved by the older version, newest first.
function listSavedReports() {
    const saved = readStorageValue(REPORT_ARCHIVE_KEY);
    return (Array.isArray(saved) ? saved : []).filter(item => item?.month && item.createdAt && item.html)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function openReport({ month, html }, asDownload = false) {
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const link = document.createElement('a');
    link.href = url;
    if (asDownload) link.download = `english-report-${month}.html`;
    else Object.assign(link, { target: '_blank', rel: 'noopener' });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
}
