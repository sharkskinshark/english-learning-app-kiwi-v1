// 動詞變化: the change rules of English verbs (-s, -ing and the past), one round a day.
// This file has the verbs, works out their forms, plans the questions, tells what went
// wrong and keeps the records. verbteach.js explains, verbsviews.js draws the screens.
const VERBS_KEY = 'englishAppVerbs'; // { answers: [answer], days: { date: { done, clean: [], fixed: [rule], seen: [], stories: [id] } }, learned: { rule: date }, check: { ts, right: { stage: count } } }
// answer: { ts, base, form, rule, ok, typed, cause, kind: 'check' | 'main' | 'retest' | 'note', hinted? }
// hinted: the rule was chosen from a list, the answer was typed again after a slip, or it was on screen
// earlier that day. None of these shows that the form was remembered, so it never makes a rule learned.
// seen: what lessons and classrooms showed that day, words ("study") and forms ("study|ied"). Only the last day is kept.
const VERB_ANSWER_LIMIT = 2500;
const VERB_ROUND_SIZE = 8;
const VERB_RECENT = 10; // answers of a rule that its score looks at
const VERB_HABIT_MISSES = 2; // of the recent ones
const VERB_SCORED_FROM = 5;
const VERB_LEARNED = { verbs: 5, days: 3 };

/* ---------- The verbs ---------- */

// One line for each verb of the Cambridge Starters, Movers and Flyers list that is asked so far:
// base | Chinese | subject | rest of the sentence (present ~ past) | present time | past time | y: fits "now".
// "-" as a time: no question in that tense. An empty present time: a sentence without a time.
// Left out: verbs with two spellings on -ing (glue there), words that stress the end (prefer),
// and the irregular verbs whose past is a later stage (no past time here).
const VERB_LINES = `
add|加|Dad|some salt||yesterday|y
answer|回答|Ben|the question||yesterday|y
ask|問|Lucy|a question|every day|yesterday|y
bounce|拍（球）|Tom|the ball|every day|yesterday|y
clap|拍手|The baby||every day|last night|y
clean|打掃|Dad|the kitchen|every day|last weekend|y
close|關|Dad|the window|every night|last night|y
colour|著色|Anna|a picture|every day|yesterday|y
complete|完成|Jack|the puzzle||yesterday|y
count|數|Kim|the stars|every night|last night|y
cross|越過|Grandpa|the road|every day|yesterday|y
enjoy|享受、喜歡|Sue|the music||last night|y
jump|跳|The frog|into the water|every day|yesterday|y
kick|踢|Nick|the ball|every day|last Sunday|y
like|喜歡|Ben|carrots~the party||last week|
listen|聽|Anna|to music|every day|last night|y
live|住|My uncle|in a small town||ten years ago|
look|看|The teacher|at the map|every day|yesterday|y
love|很喜歡|Grandma|flowers||-|
open|打開|Mr Green|the shop|every morning|yesterday|y
paint|畫|Vicky|a picture|every day|last weekend|y
phone|打電話給|Dad|Grandma|every evening|last night|y
pick|摘|Lily|some apples|every day|last weekend|y
play|玩、踢（球）|My brother|football|every day|last Sunday|y
point|指|The man|at the map|-|yesterday|y
show|給人看|Ben|us some photos|-|last week|y
smile|微笑|The baby||every morning|yesterday|y
start|開始|The lesson|at nine|every day|yesterday|
stop|停|The bus|here|every day|an hour ago|y
talk|說話|Jane|to her friend|every day|last night|y
tick|打勾|Tom|the box|-|yesterday|y
try|試|Paul|a new game|every week|last week|y
walk|走路|Dad|to work|every day|yesterday|y
want|想要|The boy|a new kite||last year|
watch|看|My dad|TV|every day|last night|y
wave|揮手|The girl|to us|every day|yesterday|y
call|打電話給|My aunt|me|every week|last night|y
carry|提、搬|Sam|a big bag|every day|yesterday|y
change|換|Jim|his shoes|every day|yesterday|y
climb|爬|The monkey|the tree|every day|yesterday|y
cook|煮|Grandpa|dinner|every day|last night|y
cry|哭|The baby||every night|last night|y
dance|跳舞|Eva||every Saturday|last Saturday|y
dream|作夢|Zoe|about animals|every night|last night|
dress|幫忙穿衣服|Lucy|her doll|every day|yesterday|y
drop|弄掉|Ben|his pen|every day|an hour ago|
dry|弄乾|Dad|the plates|every evening|last night|y
email|寄電子郵件給|My cousin|me|every week|last week|y
film|拍影片|The woman|the birds|every spring|last spring|y
fish|釣魚|Grandpa||every weekend|last weekend|y
fix|修理|My uncle|bikes~my bike|every day|last week|y
help|幫忙|Jack|his dad|every day|yesterday|y
hop|小步跳|The bird|in the garden|every morning|yesterday|y
invite|邀請|Anna|her friends|every year|last week|y
laugh|笑|The boy||every day|yesterday|y
move|移動|The robot|its arm|every day|yesterday|y
need|需要|The plant|more water||last summer|
plant|種|Grandma|some flowers|every spring|last spring|y
practise|練習|Vicky|the piano|every day|last night|y
rain|下雨|It||every day|last night|y
sail|開船|The man|his boat|every summer|last summer|y
shop|購物|Dad|at the market|every Saturday|last Saturday|y
shout|大叫|The farmer|at the dog|every day|yesterday|y
skate|溜冰|Jane|in the park|every weekend|last weekend|y
skip|跳繩|Sue|in the playground|every day|yesterday|y
snow|下雪|It||every winter|last night|y
text|傳訊息給|Clare|her friend|every day|last night|y
wait|等|Peter|for the bus|every day|yesterday|y
wash|洗|Daisy|her hands|every day|an hour ago|y
water|澆水|Grandpa|the plants|every morning|yesterday|y
work|工作|My aunt|in a hospital|every day|last year|y
act|演戲|Lily|in a play|every year|last year|y
agree|同意|Lucy|with Dad||yesterday|
appear|出現|The moon|in the sky|every night|an hour ago|
arrive|到達|The train|at ten|every day|yesterday|
believe|相信|Tom|my story||yesterday|
borrow|借（進來）|Emma|two books|every week|last week|
brush|刷|Ben|his teeth|every night|last night|y
burn|燒焦|Dad|the toast|-|yesterday|
camp|露營|My uncle|by the lake|every summer|last summer|y
chat|聊天|Grandma|with her friends|every day|yesterday|y
collect|收集|Harry|stones|every summer|last summer|y
comb|梳|Eva|her hair|every morning|an hour ago|y
cycle|騎腳踏車|Frank|to school|every day|yesterday|y
decide|決定|The teacher|what to do|-|last week|
design|設計|My cousin|toys||last year|y
disappear|消失|The cat||-|last night|
end|結束|The film|at six|every day|last Friday|
enter|進入|The queen|the castle||an hour ago|y
explain|解釋|The teacher|the rule||yesterday|y
explore|探索|Sam|the forest|every summer|last summer|y
fetch|去拿來|The dog|the ball|every day|yesterday|y
finish|完成|Kate|her homework|every evening|last night|y
follow|跟著|The dog|me|every day|yesterday|y
glue|用膠水黏|Nick|the paper|-|yesterday|
guess|猜|Tom|the answer||yesterday|
happen|發生|It|here|every year|last year|
hate|很討厭|The cat|water||-|
hope|希望|Lucy|for snow|every winter|last winter|y
hurry|趕快|Peter|to school|every morning|yesterday|y
improve|進步|My English||every year|last year|y
invent|發明|The man|a machine|-|last year|y
join|參加|Emma|a club|every year|last month|
land|降落|The plane|at noon|every day|yesterday|
lift|舉起|The farmer|the box|every day|yesterday|y
mix|混合|Vicky|the paint||yesterday|y
post|寄|Grandma|a letter|every week|last week|
prepare|準備|Dad|lunch|every day|yesterday|y
pull|拉|The girl|the door||yesterday|y
push|推|Jim|the door||yesterday|y
race|比賽跑步|My brother|his friend|every Sunday|last Sunday|y
remember|記得|Grandpa|my birthday|every year|last year|
repair|修理|The man|the car|-|last week|y
repeat|再說一次|The teacher|the word||yesterday|y
save|存|Harry|his money|every week|last week|y
score|得分|Tom|a goal|every week|last Sunday|
search|尋找|The pirate|for gold|every day|last night|y
ski|滑雪|My aunt|in the mountains|every winter|last winter|y
sledge|滑雪橇|Ben|down the hill|every winter|last winter|y
sound|聽起來|The music|nice||last night|
stay|暫住|My cousin|at our house|every summer|last summer|y
study|學習|Amy|English|every day|last night|y
taste|嚐起來|The soup|nice||yesterday|
thank|謝謝|Lucy|her teacher|every day|yesterday|y
tidy|整理|Ben|his room|every week|yesterday|y
touch|摸|The baby|the cat|every day|yesterday|y
turn|轉彎|The bus|left here|every day|an hour ago|y
use|使用|Dad|a computer|every day|yesterday|y
visit|拜訪|Lucy|her grandma|every week|last week|y
whisper|小聲說|Eva|to her sister|every night|last night|y
whistle|吹口哨|The farmer|to his dog|every day|yesterday|y
wish|許願|The girl|for a bike|every year|last year|
go|去|My sister|to school|every day|yesterday|y
have|吃、有|Tom|breakfast|every day|yesterday|y
see|看見|Anna|the moon|every night|last night|
eat|吃|Ben|an apple|every day|yesterday|y
come|來|My uncle|to our house|every week|last week|y
get|得到|Kim|a present|every year|last week|
make|做|Dad|a cake|every Sunday|last Sunday|y
take|搭（車）|Emma|the bus|every day|yesterday|y
give|給|Grandma|us some fruit|every week|last week|y
buy|買|Dad|some bread|every day|yesterday|y
do|做|Jack|his homework|every evening|-|y
catch|接住|The dog|the ball|every day|-|y
teach|教|Mrs Brown|music|every day|-|y
fly|飛|The bird|over the lake|every morning|-|y
say|說|The boy|hello|every morning|yesterday|
write|寫|Kate|a story|every week|-|y
ride|騎|Harry|a horse|every weekend|-|y
drive|開車|My aunt|a bus|every day|-|y
run|跑|The dog|in the park|every day|yesterday|y
throw|丟|Tom|the ball|every day|yesterday|y
swim|游泳|Paul|in the sea|every summer|-|y
sit|坐|Grandpa|on the sofa|every evening|-|y
put|放|Lily|the books on the table|every day|-|y
cut|切|Dad|the bread|every morning|-|y
win|贏|Sam|a race|every year|last year|
drink|喝|The cat|some milk|every morning|-|y
read|讀|Grandpa|a book|every night|-|y
sing|唱歌|Vicky||every day|-|y
sleep|睡覺|The cat|on my bed|every night|-|y
draw|畫|Daisy|a picture|every day|-|y
wear|穿、戴|Sue|a hat|every day|-|y`;

const VERBS = Object.fromEntries(VERB_LINES.trim().split('\n').map((line) => {
    const [base, zh, subject, rest, present, past, now] = line.split('|');
    const [restNow, restPast = restNow] = rest.split('~');
    return [base, { base, zh, subject, restNow, restPast, present, past, now: now === 'y' }];
}));

const IRREGULAR_PAST = { go: 'went', have: 'had', see: 'saw', eat: 'ate', come: 'came', get: 'got', make: 'made', take: 'took', give: 'gave', buy: 'bought', run: 'ran', throw: 'threw', say: 'said', win: 'won' };
const DOUBLED = ['clap', 'stop', 'drop', 'hop', 'shop', 'skip', 'chat', 'run', 'swim', 'sit', 'put', 'cut', 'win', 'get'];
const OTHER_SPELLINGS = { dreamed: ['dreamt'], burned: ['burnt'] };

/* ---------- The rules ---------- */

const VERB_STAGES = [
    { stage: 1, name: '-s、-es、-ies（平常 present simple）', form: 's', rules: ['s', 'es', 'ies', 'ys', 'has', 'plain'] },
    { stage: 2, name: '-ing（現在正在做 present continuous）', form: 'ing', rules: ['ing', 'ingE', 'ingD'] },
    { stage: 3, name: '-ed、-ied 和常用不規則（過去 past simple）', form: 'past', rules: ['ed', 'd', 'ied', 'yed', 'dbl', 'irr'] }
];
// When it happens, with the English name of the tense. Passive is not a time, and no sentence here uses it.
const VERB_TENSES = {
    s: { zh: '平常、每天', en: 'present simple' },
    ing: { zh: '現在正在做', en: 'present continuous' },
    past: { zh: '已經過去了', en: 'past simple' }
};
const getTenseName = form => `${VERB_TENSES[form].zh}（${VERB_TENSES[form].en}）`;
const VERB_LAST_STAGE = VERB_STAGES.at(-1).stage;
const stageOfRule = rule => VERB_STAGES.find(({ rules }) => rules.includes(rule)).stage;
// The rule that a rule is easily mixed up with. One question of a round is for it.
const CONTRAST_RULE = { s: 'es', es: 's', ies: 'ys', ys: 'ies', has: 's', plain: 's', ing: 'ingE', ingE: 'ing', ingD: 'ing', ed: 'dbl', d: 'ed', ied: 'yed', yed: 'ied', dbl: 'ed', irr: 'ed' };

const isVowel = letter => 'aeiou'.includes(letter);
const endsInConsonantY = base => base.endsWith('y') && !isVowel(base.at(-2));

function ruleOf(base, form) {
    if (form === 's') {
        if (base === 'have') return 'has';
        if (endsInConsonantY(base)) return 'ies';
        if (base.endsWith('y')) return 'ys';
        return /(s|sh|ch|x)$/.test(base) || ['go', 'do'].includes(base) ? 'es' : 's';
    }
    if (form === 'ing') {
        if (DOUBLED.includes(base)) return 'ingD';
        return base.endsWith('e') && !base.endsWith('ee') ? 'ingE' : 'ing';
    }
    if (IRREGULAR_PAST[base]) return 'irr';
    if (DOUBLED.includes(base)) return 'dbl';
    if (endsInConsonantY(base)) return 'ied';
    if (base.endsWith('y')) return 'yed';
    return base.endsWith('e') ? 'd' : 'ed';
}

function inflect(base, form, rule = ruleOf(base, form)) {
    const last = base.at(-1);
    return {
        s: `${base}s`, es: `${base}es`, ies: `${base.slice(0, -1)}ies`, ys: `${base}s`, has: 'has', plain: base,
        ing: `${base}ing`, ingE: `${base.slice(0, -1)}ing`, ingD: `${base}${last}ing`,
        ed: `${base}ed`, d: `${base}d`, ied: `${base.slice(0, -1)}ied`, yed: `${base}ed`, dbl: `${base}${last}ed`, irr: IRREGULAR_PAST[base]
    }[rule];
}

const FORM_TIMES = { s: 'present', past: 'past' };
// "They" stands in for people only, and only where no "his" or "her" would have to change.
const canBeThey = ({ subject, restNow }) => !/^(It|My English)$/.test(subject)
    && !/^The (?!boy|girl|man|woman|teacher|farmer|pirate|queen|baby)/.test(subject) && !/\b(his|her|its)\b/.test(restNow);

const canAsk = (verb, form) => (form === 'ing' ? verb.now : verb[FORM_TIMES[form]] !== '-');

function listVerbsOfRule(rule) {
    const { form } = VERB_STAGES.find(({ rules }) => rules.includes(rule));
    if (rule === 'plain') return Object.values(VERBS).filter(verb => verb.present && verb.present !== '-' && canBeThey(verb)).map(verb => verb.base);
    return Object.values(VERBS).filter(verb => canAsk(verb, form) && ruleOf(verb.base, form) === rule).map(verb => verb.base);
}

/* ---------- Questions ---------- */

const HABIT_QUESTIONS = 4; // of the eight in a round
const OTHER_SUBJECTS = ['Grandma', 'My uncle', 'Jane'];

// parts: the sentence, with { cue } for what tells the form and { blank } for the verb.
// variant: the same verb with somebody else, for rules with too few verbs to practise a habit.
function makeVerbQuestion(base, rule, variant = 0) {
    const { form } = VERB_STAGES.find(({ rules }) => rules.includes(rule));
    const verb = variant ? { ...VERBS[base], subject: OTHER_SUBJECTS[variant - 1] } : VERBS[base];
    const answer = inflect(base, form, rule);
    const text = value => (value ? [{ text: value }] : []);
    const cue = value => (value ? [{ text: value, cue: true }] : []);
    const parts = {
        s: () => [...cue(rule === 'plain' ? 'They' : verb.subject), { blank: true }, ...text(verb.restNow), ...cue(verb.present)],
        ing: () => [...text(verb.subject), ...cue('is'), { blank: true }, ...text(verb.restNow), ...cue('now')],
        past: () => [...text(verb.subject), { blank: true }, ...text(verb.restPast), ...cue(verb.past)]
    }[form]();
    return { base, zh: verb.zh, form, rule, answer, accepted: [answer, ...(OTHER_SPELLINGS[answer] || [])], parts };
}

const getVerbSentence = ({ parts, answer, end = '.' }) => joinWords(parts.map(part => (part.blank ? answer : part.text)).join(' ')) + end;
const joinWords = text => text.replace(/ ([,.!])/g, '$1');

// The recorded words and sentences: tools/audio/build_verbs.py reads this list.
function listVerbSentences() {
    return VERB_STAGES.flatMap(({ rules }) => rules).flatMap(rule => [...listVerbsOfRule(rule).map(base => makeVerbQuestion(base, rule)), ...listExtraQuestions(rule)]).map(getVerbSentence);
}

// Rules with fewer verbs than a habit gets questions (have) ask the same verbs again with other people.
function listExtraQuestions(rule) {
    const verbs = listVerbsOfRule(rule);
    return Array.from({ length: Math.max(HABIT_QUESTIONS - verbs.length, 0) }, (_, i) => makeVerbQuestion(verbs[i % verbs.length], rule, Math.floor(i / verbs.length) + 1));
}

/* ---------- What went wrong ---------- */

const VERB_CAUSES = {
    none: '還不知道這條規則', pick: '選錯了字尾規則', bare: '忘了變化動詞', y: 'y 沒有變成 i', yv: '這個 y 不用變', dbl: '最後一個字母少寫一次',
    dblx: '最後一個字母不用寫兩次', es: '要加 es，不是只加 s', esx: '加 s 就好，不用加 es', keptE: '最後的 e 沒有去掉', twoE: '字尾已經有 e，只要加 d',
    noE: '少了一個 e', over: '特別的動詞，不能照一般規則變', time: '時間看錯了', subject: 'they 後面的動詞不用加 s', spell: '有一個地方拼錯了'
};
// Causes that come from the same thought are explained and practised together.
const CAUSE_GROUPS = { y: 'y', yv: 'y', dbl: 'dbl', dblx: 'dbl', es: 'es', esx: 'es', keptE: 'e', twoE: 'e', noE: 'e', over: 'over', bare: 'bare', time: 'bare', subject: 'bare', spell: 'spell' };
const RULE_GROUPS = { s: 'bare', es: 'es', ies: 'y', ys: 'y', has: 'over', plain: 'bare', ing: 'bare', ingE: 'e', ingD: 'dbl', ed: 'bare', d: 'e', ied: 'y', yed: 'y', dbl: 'dbl', irr: 'over' };
const GROUP_RULES = { y: ['ied', 'ies', 'yed', 'ys'], dbl: ['dbl', 'ingD'], es: ['es'], e: ['ingE', 'd'], over: ['irr', 'has'], bare: ['plain', 's', 'ed', 'ing'], spell: ['ed', 'ing', 's'] };
const getCauseGroup = (cause, rule) => CAUSE_GROUPS[cause] || RULE_GROUPS[rule];

const normalizeVerbAnswer = text => String(text).trim().toLowerCase();
const isRightVerbForm = (question, typed) => question.accepted.includes(normalizeVerbAnswer(typed));

function diagnoseVerb({ base, form, rule }, typed) {
    const answer = normalizeVerbAnswer(typed);
    if (!answer) return 'none';
    if (rule === 'plain') return [ruleOf(base, 's') === 'has' ? 'has' : '', `${base}s`, `${base}es`, `${base.slice(0, -1)}ies`].includes(answer) ? 'subject' : /(ed|ing)$/.test(answer) ? 'time' : 'spell';
    if (answer === base) return 'bare';
    const last = base.at(-1);
    const suffix = { s: 's', ing: 'ing', past: 'ed' }[form];
    if (rule === 'irr' || rule === 'has') {
        if ([`${base}${suffix}`, `${base}d`, `${base}${last}ed`].includes(answer)) return 'over';
    } else {
        const isDoubled = ['dbl', 'ingD'].includes(rule);
        const checks = {
            y: ['ies', 'ied'].includes(rule) && [`${base}${suffix}`, `${base}es`, `${base}ied`, `${base}ies`].includes(answer),
            yv: last === 'y' && !['ies', 'ied'].includes(rule) && [`${base.slice(0, -1)}i${form === 's' ? 'es' : suffix}`, `${base.slice(0, -1)}${suffix}`].includes(answer),
            dbl: isDoubled && answer === `${base}${suffix}`,
            dblx: !isDoubled && !isVowel(last) && answer === `${base}${last}${suffix}`,
            es: rule === 'es' && answer === `${base}s`,
            esx: ['s', 'ys'].includes(rule) && answer === `${base}es`,
            keptE: rule === 'ingE' && answer === `${base}ing`,
            twoE: rule === 'd' && answer === `${base}ed`,
            noE: ['ed', 'yed', 'dbl', 'ied'].includes(rule) && answer === `${inflect(base, form, rule).slice(0, -2)}d`
        };
        const found = Object.keys(checks).find(cause => checks[cause]);
        if (found) return found;
    }
    // Right for another time, or at least with the ending of one.
    const otherForms = ['s', 'ing', 'past'].filter(other => other !== form);
    if (otherForms.some(other => answer === inflect(base, other)) || (form !== 'ing' && answer.endsWith('ing')) || (form !== 'past' && answer.endsWith('ed'))) return 'time';
    return 'spell';
}

/* ---------- Records ---------- */

function getVerbsData() {
    const { answers, days = {}, learned = {}, check = null } = readStoredObject(VERBS_KEY);
    return { answers: Array.isArray(answers) ? answers : [], days, learned, check };
}

function mergeVerbsData(localValue, remoteValue) {
    const merged = { days: {}, learned: {}, check: null };
    const answers = new Map();
    [remoteValue, localValue].forEach((data) => {
        (data?.answers || []).forEach(answer => answers.set(`${answer.ts}|${answer.base}|${answer.rule}`, answer));
        Object.entries(data?.days || {}).forEach(([date, day]) => {
            const other = merged.days[date];
            const union = key => [...new Set([...(day[key] || []), ...(other?.[key] || [])])].sort();
            merged.days[date] = { done: !!(day.done || other?.done), clean: union('clean'), fixed: union('fixed'), seen: union('seen'), stories: union('stories') };
        });
        Object.entries(data?.learned || {}).forEach(([rule, date]) => {
            const other = merged.learned[rule];
            merged.learned[rule] = other && other < date ? other : date;
        });
        // The first check decides, so that both devices start at the same stage.
        if (data?.check && (!merged.check || data.check.ts < merged.check.ts)) merged.check = data.check;
    });
    const lastDay = Object.keys(merged.days).sort().at(-1);
    Object.entries(merged.days).forEach(([date, day]) => { if (date !== lastDay) day.seen = []; });
    merged.answers = [...answers.values()].sort((a, b) => a.ts - b.ts || a.base.localeCompare(b.base) || a.rule.localeCompare(b.rule)).slice(-VERB_ANSWER_LIMIT);
    return merged;
}

const saveVerbs = changes => writeStoredObject(VERBS_KEY, mergeVerbsData(changes, getVerbsData()));
const saveVerbDay = (date, changes) => saveVerbs({ days: { [date]: changes } });

// Only the first try at a question tells what is known. After the lesson the answer has been on screen.
const isFirstTry = answer => ['check', 'main'].includes(answer.kind);

// Returns the saved answer, and what it achieved: a rule that is learned, or an often-made mistake that is gone.
function recordVerbAnswer({ base, form, rule }, { typed = '', ok, kind, cause = '', hinted = false }) {
    const before = getVerbsData();
    const ts = Math.max(Date.now(), (before.answers.at(-1)?.ts || 0) + 1);
    const answer = { ts, base, form, rule, ok, kind, ...(typed ? { typed: normalizeVerbAnswer(typed).slice(0, 30) } : {}), ...(cause ? { cause } : {}), ...(hinted ? { hinted } : {}) };
    saveVerbs({ answers: [answer] });
    const date = getLocalDateKey(new Date(ts));
    const result = { answer, learned: false, fixed: false };
    if (!ok || !isFirstTry(answer)) return result;
    const wasHabit = getRuleState(rule, before).isHabit;
    const state = getRuleState(rule);
    if (wasHabit && !state.isHabit && !hinted) {
        result.fixed = true;
        saveVerbDay(date, { fixed: [rule] });
    }
    if (state.isLearned && !before.learned[rule]) {
        result.learned = true;
        saveVerbs({ learned: { [rule]: date } });
    }
    return result;
}

// For a slip of the finger.
function removeVerbAnswer(ts) {
    const data = getVerbsData();
    writeStoredObject(VERBS_KEY, { ...data, answers: data.answers.filter(answer => answer.ts !== ts) });
}

const getSeenOn = (date, { days } = getVerbsData()) => days[date]?.seen || [];
const isFormSeen = ({ base, rule }, date = getLocalDateKey()) => getSeenOn(date).includes(`${base}|${rule}`);
const getVerbWordsOn = date => [...new Set([...getVerbsData().answers.filter(answer => dayOf(answer.ts) === date).map(answer => answer.base), ...getSeenOn(date).filter(item => !item.includes('|'))])];

// { studied: ['study', 'study|ied'], study: ['study'], ... }
let verbForms = null;
function getVerbForms() {
    if (verbForms) return verbForms;
    verbForms = Object.fromEntries(Object.keys(VERBS).map(base => [base, [base]]));
    Object.keys(VERBS).forEach(base => ['s', 'ing', 'past'].forEach((form) => {
        const answer = inflect(base, form);
        if (answer !== base) (verbForms[answer] ||= [base]).push(`${base}|${ruleOf(base, form)}`);
    }));
    return verbForms;
}

// Keeps what a page showed. forms: questions with their answer; words: only the verb itself; text: fixed text of a page.
function markVerbsSeen({ forms = [], words = [], text = '' }) {
    const known = getVerbForms();
    const found = (text.toLowerCase().match(/[a-z]+/g) || []).flatMap(word => known[word] || [word]);
    const date = getLocalDateKey();
    const before = new Set(getSeenOn(date));
    const seen = [...new Set([...forms.flatMap(({ base, rule }) => [base, `${base}|${rule}`]), ...words, ...found])].filter(item => !before.has(item));
    if (seen.length) saveVerbDay(date, { seen });
}

/* ---------- How well a rule is known ---------- */

function isRuleLearned(rule, answers) {
    const sinceMiss = list => list.slice(list.map(answer => answer.ok).lastIndexOf(false) + 1).filter(answer => !answer.hinted);
    const countDays = list => new Set(list.map(answer => dayOf(answer.ts))).size;
    const verbs = listVerbsOfRule(rule);
    // Irregular verbs share no rule: each one has to be known by itself.
    if (rule === 'irr') return verbs.every(base => countDays(sinceMiss(answers.filter(answer => answer.base === base))) >= VERB_LEARNED.days);
    const right = sinceMiss(answers);
    return new Set(right.map(answer => answer.base)).size >= Math.min(VERB_LEARNED.verbs, verbs.length) && countDays(right) >= VERB_LEARNED.days;
}

function getRuleState(rule, data = getVerbsData()) {
    const answers = data.answers.filter(answer => answer.rule === rule && isFirstTry(answer));
    const recent = answers.slice(-VERB_RECENT);
    const misses = recent.filter(answer => !answer.ok).length;
    return {
        rule, count: answers.length, misses,
        isHabit: misses >= VERB_HABIT_MISSES,
        score: answers.length >= VERB_SCORED_FROM ? Math.round((recent.length - misses) / recent.length * 100) : null,
        isLearned: isRuleLearned(rule, answers),
        lastAt: answers.at(-1)?.ts || 0
    };
}

const isStageSkipped = (stage, { check }) => stage < VERB_LAST_STAGE && !!check
    && check.right[stage] === VERB_CHECK.find(part => part.stage === stage).rules.length;

// The first stage with a rule that was never learned. After the last one it stays there, for review.
function getVerbStage(data = getVerbsData()) {
    return (VERB_STAGES.find(({ stage, rules }) => !isStageSkipped(stage, data) && !rules.every(rule => data.learned[rule])) || VERB_STAGES.at(-1)).stage;
}

function getVerbWeekScore(weekStart, { answers } = getVerbsData()) {
    const inWeek = answers.filter(answer => isFirstTry(answer) && getWeekStart(dayOf(answer.ts)) === weekStart);
    return { total: inWeek.length, correct: inWeek.filter(answer => answer.ok).length };
}

const listIrregularLearned = ({ answers } = getVerbsData()) => listVerbsOfRule('irr').filter((base) => {
    const own = answers.filter(answer => answer.rule === 'irr' && answer.base === base && isFirstTry(answer));
    const right = own.slice(own.map(answer => answer.ok).lastIndexOf(false) + 1).filter(answer => !answer.hinted);
    return new Set(right.map(answer => dayOf(answer.ts))).size >= VERB_LEARNED.days;
});

/* ---------- Mistakes ---------- */

// Every verb form that was missed, once for each kind of cause. It is corrected once it was right
// the first time on a later day, without having seen the answer that day.
function listVerbMistakes({ answers } = getVerbsData()) {
    const items = {};
    answers.filter(answer => VERBS[answer.base]).forEach((answer) => {
        const { ts, base, form, rule, ok, kind, typed = '', cause, hinted } = answer;
        const same = Object.values(items).filter(item => item.base === base && item.rule === rule);
        if (ok) {
            if (isFirstTry(answer) && !hinted) same.filter(item => dayOf(ts) > dayOf(item.missedAt)).forEach((item) => { item.corrected = true; });
        } else if (isFirstTry(answer)) {
            const group = getCauseGroup(cause, rule);
            const item = items[`${base}|${rule}|${group}`] ||= { base, form, rule, group, answer: inflect(base, form, rule), misses: 0, typed: '' };
            Object.assign(item, { misses: item.misses + 1, missedAt: ts, corrected: false });
            if (typed || !item.cause) Object.assign(item, { typed, cause });
        } else if (kind === 'retest') {
            // Missing it again right after the lesson is the same mistake.
            const last = same.sort((a, b) => b.missedAt - a.missedAt)[0];
            if (last) Object.assign(last, { missedAt: ts, corrected: false });
        }
    });
    return Object.values(items).sort((a, b) => b.missedAt - a.missedAt);
}

const sumMisses = items => items.reduce((sum, item) => sum + item.misses, 0);

// The open mistakes by cause, the most frequent cause first.
function groupVerbMistakes(items = listVerbMistakes().filter(item => !item.corrected)) {
    const groups = {};
    items.forEach(item => (groups[item.group] ||= []).push(item));
    return Object.entries(groups).map(([group, list]) => ({ group, items: list, misses: sumMisses(list) })).sort((a, b) => b.misses - a.misses);
}

/* ---------- The check and today's round ---------- */

const VERB_CHECK = [
    { stage: 1, rules: ['s', 'es', 'ies', 'has'] },
    { stage: 2, rules: ['ing', 'ingE', 'ingD'] },
    { stage: 3, rules: ['ed', 'ied', 'yed', 'dbl', 'irr'] }
];

function planVerbCheck() {
    const used = new Set();
    return VERB_CHECK.flatMap(({ rules }) => shuffled(rules)).map((rule) => {
        const free = shuffled(listVerbsOfRule(rule)).filter(item => !used.has(item));
        const base = free.find(item => !isFormSeen({ base: item, rule })) || free[0];
        used.add(base);
        return makeVerbQuestion(base, rule);
    });
}

function saveVerbCheck(questions, results) {
    const right = Object.fromEntries(VERB_CHECK.map(({ stage }) => [stage, questions.filter((question, i) => stageOfRule(question.rule) === stage && results[i]).length]));
    saveVerbs({ check: { ts: Date.now(), right } });
}

// Verbs of a rule, best first: missed before today, then the ones not asked for the longest time.
function rankVerbs(rule, { answers }, avoid = new Set()) {
    const last = {};
    answers.filter(answer => answer.rule === rule && isFirstTry(answer)).forEach((answer) => { last[answer.base] = answer; });
    const isMissed = base => (last[base] && !last[base].ok ? 1 : 0);
    const isSeen = base => (isFormSeen({ base, rule }) ? 1 : 0);
    return shuffled(listVerbsOfRule(rule)).sort((a, b) => isMissed(b) - isMissed(a) || isSeen(a) - isSeen(b) || avoid.has(a) - avoid.has(b) || (last[a]?.ts || 0) - (last[b]?.ts || 0));
}

// The rule to teach before the round, and its questions. group: practise one kind of mistake.
function planVerbRound(vocabulary, { group = '', today = getLocalDateKey() } = {}) {
    const data = getVerbsData();
    const stage = getVerbStage(data);
    // Stories use verbs of every stage: a habit of a later one is practised as soon as it shows.
    const states = VERB_STAGES.flatMap(({ rules }) => rules).map(rule => getRuleState(rule, data)).filter(state => stageOfRule(state.rule) <= stage || state.isHabit);
    const byRule = Object.fromEntries(states.map(state => [state.rule, state]));
    const isMet = rule => !!byRule[rule] && (byRule[rule].count > 0 || stageOfRule(rule) < stage);
    const current = states.filter(state => stageOfRule(state.rule) === stage);

    const ofGroup = group && [...groupVerbMistakes().find(item => item.group === group)?.items.map(item => item.rule) || [], ...GROUP_RULES[group]].find(rule => byRule[rule]);
    const habit = states.filter(state => state.isHabit).sort((a, b) => b.misses - a.misses || b.lastAt - a.lastAt)[0]?.rule;
    const fresh = current.find(state => !state.count)?.rule;
    const weakest = [...current].sort((a, b) => a.isLearned - b.isLearned || (a.score ?? 0) - (b.score ?? 0) || a.lastAt - b.lastAt)[0].rule;
    const focus = ofGroup || habit || fresh || weakest;
    const reason = ofGroup || habit ? 'habit' : fresh ? 'fresh' : 'review';

    // What 今天 is about to ask should not be on screen here first, if there is a choice.
    const avoid = new Set(planTodayRound(vocabulary, today).words.map(item => item.word));
    const picked = [];
    const used = new Set();
    const take = (rule, count) => rankVerbs(rule, data, avoid).filter(base => !used.has(base)).slice(0, Math.min(count, VERB_ROUND_SIZE - picked.length)).forEach((base) => {
        used.add(base);
        picked.push(makeVerbQuestion(base, rule));
    });
    take(focus, reason === 'habit' ? HABIT_QUESTIONS : 3);
    if (reason === 'habit') picked.push(...listExtraQuestions(focus));
    const focusCount = picked.length;
    listVerbMistakes(data).filter(item => !item.corrected && item.rule !== focus && dayOf(item.missedAt) < today && byRule[item.rule] && !used.has(item.base) && canAsk(VERBS[item.base], item.form)).forEach((item) => {
        if (used.has(item.base) || picked.length >= focusCount + 2) return;
        used.add(item.base);
        picked.push(makeVerbQuestion(item.base, item.rule));
    });
    if (isMet(CONTRAST_RULE[focus])) take(CONTRAST_RULE[focus], 1);
    const others = [...current.filter(state => state.rule !== focus && isMet(state.rule)).sort((a, b) => a.isLearned - b.isLearned || a.lastAt - b.lastAt).map(state => state.rule),
        ...shuffled(states.filter(state => stageOfRule(state.rule) < stage).map(state => state.rule))];
    // One earlier rule is asked again even when the current stage could fill the round.
    const earlier = others.find(rule => stageOfRule(rule) < stage);
    if (earlier) take(earlier, 1);
    for (let turn = 0; picked.length < VERB_ROUND_SIZE && turn < VERB_ROUND_SIZE; turn++) others.forEach(rule => take(rule, 1));
    take(focus, VERB_ROUND_SIZE);

    // The rule of the day at every other place, so that it is mixed with others but starts the round.
    const own = picked.slice(0, focusCount);
    const rest = shuffled(picked.slice(focusCount));
    const questions = [];
    while (own.length || rest.length) questions.push(...own.splice(0, 1), ...rest.splice(0, 1));
    if (reason === 'fresh' && VERB_PICKS[questions[0].form].some(option => option.rules.includes(focus))) questions[0] = { ...questions[0], pick: true };
    // The example before the round is a verb that the round does not ask. have is the only verb of its rule:
    // it is shown only while it is new or often wrong.
    const spare = listVerbsOfRule(focus).filter(base => !used.has(base));
    const shown = VERB_RULES[focus].example.split(' → ')[0];
    const example = spare.includes(shown) ? shown : spare[0] || (reason === 'review' ? '' : questions.find(question => question.rule === focus).base);
    return { focus, reason, stage, example: example && makeVerbQuestion(example, focus), questions, habits: questions.filter(question => question.rule === focus).length };
}

// Choosing the rule: the first question about a rule that was just explained.
const VERB_PICKS = {
    s: [{ label: '直接加 s', rules: ['s', 'ys'] }, { label: '加 es', rules: ['es'] }, { label: 'y 變 i，再加 es', rules: ['ies'] }],
    ing: [{ label: '直接加 ing', rules: ['ing'] }, { label: '去掉 e，再加 ing', rules: ['ingE'] }, { label: '最後一個字母寫兩次，再加 ing', rules: ['ingD'] }],
    past: [{ label: '直接加 ed', rules: ['ed', 'yed'] }, { label: '只加 d', rules: ['d'] }, { label: 'y 變 i，再加 ed', rules: ['ied'] },
        { label: '最後一個字母寫兩次，再加 ed', rules: ['dbl'] }, { label: '不規則，整個字要另外記', rules: ['irr'] }]
};

// Another verb with the same rule, for practice right after a lesson.
function pickSimilarVerb(rule, usedBases) {
    const ranked = rankVerbs(rule, getVerbsData());
    const base = ranked.find(item => !usedBases.includes(item)) || ranked.find(item => item !== usedBases.at(-1)) || ranked[0];
    return makeVerbQuestion(base, rule);
}
