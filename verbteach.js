// What 動詞變化 explains: the rules step by step, why a mistake keeps coming back, and the
// small classrooms. Sources for the parent are in VERB_SOURCES.

/* ---------- The rules ---------- */

// like: a verb that looks similar and changes in another way.
const VERB_RULES = {
    s: { name: '大多數動詞，直接加 s', example: 'help → helps', like: ['watch', 'watches', 'watch 的字尾是 ch，所以要加 es。'] },
    es: { name: 's、sh、ch、x 結尾，加 es', example: 'watch → watches', like: ['help', 'helps', 'help 不是這些字尾，加 s 就好。'] },
    ies: { name: '子音 + y，y 變 i 再加 es', example: 'study → studies', like: ['play', 'plays', 'y 前面是 a，a 是母音，所以 y 不變。'] },
    ys: { name: '母音 + y，直接加 s', example: 'play → plays', like: ['study', 'studies', 'y 前面是 d，d 是子音，所以 y 要變成 i。'] },
    has: { name: 'have 要變成 has', example: 'have → has', like: ['live', 'lives', 'live 是一般的動詞，加 s 就好。'] },
    plain: { name: 'I、you、we、they，動詞不變', example: 'they play', like: ['he plays', 'they play', 'he、she、it 才要加 s。they 是很多人，不用加。'] },
    ing: { name: '大多數動詞，直接加 ing', example: 'help → helping', like: ['make', 'making', 'make 的字尾是 e，要先去掉 e。'] },
    ingE: { name: 'e 結尾，去掉 e 再加 ing', example: 'make → making', like: ['help', 'helping', 'help 的字尾不是 e，直接加 ing。'] },
    ingD: { name: '短的字，最後一個字母寫兩次', example: 'run → running', like: ['read', 'reading', 'd 前面有兩個母音 ea，所以 d 只寫一次。'] },
    ed: { name: '大多數動詞，直接加 ed', example: 'help → helped', like: ['stop', 'stopped', 'stop 很短，最後是「子音、母音、子音」，所以 p 要寫兩次。'] },
    d: { name: 'e 結尾，只加 d', example: 'like → liked', like: ['help', 'helped', 'help 的字尾不是 e，所以加 ed。'] },
    ied: { name: '子音 + y，y 變 i 再加 ed', example: 'study → studied', like: ['play', 'played', 'y 前面是 a，a 是母音，所以 y 不變。'] },
    yed: { name: '母音 + y，直接加 ed', example: 'play → played', like: ['study', 'studied', 'y 前面是 d，d 是子音，所以 y 要變成 i。'] },
    dbl: { name: '短的字，最後一個字母寫兩次', example: 'stop → stopped', like: ['look', 'looked', 'k 前面有兩個母音 oo，所以 k 只寫一次。'] },
    irr: { name: '不規則動詞，過去式要另外記', example: 'go → went', like: ['play', 'played', 'play 是規則動詞，才加 ed。'] }
};
const VERB_FORMS = { s: '平常的事（present simple），he、she、it 的時候', ing: '現在正在做的時候（present continuous）', past: '過去的時候（past simple）' };

// How each irregular past looks next to its verb. A help to remember it, not where it comes from.
const IRREGULAR_HINTS = {
    go: 'went 和 go 長得完全不一樣，要整個記住。', have: '把 ve 換成 d，就是 had。', see: '把 ee 換成 aw，就是 saw。', eat: '把最前面的 e 搬到最後面，就是 ate。',
    come: '把 o 換成 a，就是 came。', get: '把 e 換成 o，就是 got。', make: '把 k 換成 d，就是 made。', take: '把 ake 換成 ook，就是 took。',
    give: '把 i 換成 a，就是 gave。', buy: '它住在 -ought 家族：bought、brought、thought。', run: '把 u 換成 a，就是 ran。', throw: '把 o 換成 e，就是 threw。', say: '把 y 換成 id，就是 said。唸短短的 [sɛd]。', win: '把 i 換成 o，就是 won。'
};

const isShortEnding = base => base.length > 2 && !isVowel(base.at(-1)) && isVowel(base.at(-2)) && !isVowel(base.at(-3));
const countVowelGroups = base => (base.match(/[aeiou]+/g) || []).length;

// Why nothing special happens to a verb: which special case it is not.
function explainPlainEnding(base, form) {
    const [before, last] = [base.at(-2), base.at(-1)];
    if (form === 's') return `字尾是 ${last}，不是 s、sh、ch、x，也不是「子音 + y」。`;
    if (form === 'ing' && last === 'y') return '加 ing 的時候，y 都不變。';
    if (base.endsWith('ee')) return '字尾是 ee，兩個 e 都要留著。';
    if (isVowel(last)) return `字尾是 ${last}，不是 e，也不是子音。`;
    if ('wx'.includes(last)) return `${last} 不會寫兩次。`;
    if (isShortEnding(base) && countVowelGroups(base) > 1) return '這個字比較長，重音不在最後面，所以最後一個字母不寫兩次。';
    if (isVowel(before)) return `${last} 前面有兩個母音 ${base.slice(-3, -1)}，所以 ${last} 只寫一次。`;
    return `最後是兩個子音 ${before}${last}，所以不用寫兩次。`;
}

// Each step: letters as [letter, 'look' | 'new' | 'gone' | ''], and one sentence.
function getVerbSteps({ base, form, rule, answer }) {
    const size = base.length;
    const last = base.at(-1);
    const before = base.at(-2);
    const tiles = (word, marks = {}) => [...word].map((letter, i) => [letter, marks[i] || '']);
    const add = (stem, ending) => [...tiles(stem), ...[...ending].map(letter => [letter, 'new'])];
    const lookLast = [tiles(base, { [size - 1]: 'look' }), `看最後一個字母，是 ${last}。`];
    const suffix = { s: 's', ing: 'ing', past: 'ed' }[form];
    switch (rule) {
        case 'ied':
        case 'ies': {
            const ending = rule === 'ied' ? 'ed' : 'es';
            return [lookLast,
                [tiles(base, { [size - 2]: 'look' }), `看 y 前面的字母，是 ${before}。${before} 不是 a、e、i、o、u，所以是子音。`],
                [[...tiles(base, { [size - 1]: 'gone' }), ['i', 'new']], '子音後面的 y，要變成 i。'],
                [add(`${base.slice(0, -1)}i`, ending), `最後加 ${ending}，變成 ${answer}。`]];
        }
        case 'yed':
        case 'ys':
            return [lookLast,
                [tiles(base, { [size - 2]: 'look' }), `看 y 前面的字母，是 ${before}。${before} 是母音，所以 y 不變。`],
                [add(base, suffix), `直接加 ${suffix}，變成 ${answer}。`]];
        case 'dbl':
        case 'ingD':
            return [[tiles(base, { [size - 3]: 'look', [size - 2]: 'look', [size - 1]: 'look' }), `看最後三個字母：${base.at(-3)} 是子音，${before} 是母音，${last} 是子音。`],
                [[...tiles(base), [last, 'new']], `這種短的字，${last} 要寫兩次。`],
                [add(base + last, suffix), `最後加 ${suffix}，變成 ${answer}。`]];
        case 'es':
            if (last === 'o') return [lookLast, [add(base, 'es'), `go 和 do 要加 es，變成 goes、does。這兩個字特別記。`]];
            return [[tiles(base, /[xs]$/.test(base) && !/ss$/.test(base) ? { [size - 1]: 'look' } : { [size - 1]: 'look', [size - 2]: 'look' }), `看字尾，是 ${getHissingEnding(base)}。`],
                [[...tiles(base), ['s', 'gone']], `${getHissingEnding(base)} 後面只加 s，會很難唸。`],
                [add(base, 'es'), `所以加 es，變成 ${answer}。唸的時候多一拍。`]];
        case 'has':
            return [[[...tiles(base), ['s', 'gone']], 'have 是特別的動詞，不能只加 s。'], [tiles('has', { 2: 'new' }), 'he、she、it 的時候，have 要變成 has。']];
        case 'plain':
            return [[[...tiles('they', { 0: 'look', 1: 'look', 2: 'look', 3: 'look' })], '先看是誰。they 是「他們」，不是一個人。'], [tiles(base), `he、she、it 才要加 s。they 後面的 ${base} 不變。`]];
        case 'ingE':
            return [lookLast, [tiles(base, { [size - 1]: 'gone' }), '加 ing 以前，先把 e 去掉。'], [add(base.slice(0, -1), 'ing'), `再加 ing，變成 ${answer}。`]];
        case 'd':
            return [lookLast, [add(base, 'd'), `字尾已經有 e，只要加 d，變成 ${answer}。`]];
        case 'irr':
            return [[[...tiles(base), ...(last === 'e' ? ['d'] : ['e', 'd']).map(letter => [letter, 'gone'])], `${base} 是不規則動詞，不能加 ed。`],
                [compareSpelling(base, answer).word.map(({ letter, differs }) => [letter, differs ? 'new' : '']), `過去式是 ${answer}。${IRREGULAR_HINTS[base]}`]];
        default:
            return [[tiles(base, { [size - 1]: 'look' }), explainPlainEnding(base, form)], [add(base, suffix), `直接加 ${suffix}，變成 ${answer}。`]];
    }
}

const getHissingEnding = base => /(?:ss|sh|ch|x|s)$/.exec(base)[0];

// When a rule goes wrong again, the child takes each step: [question, options, index of the right one, hint].
function getVerbGuide({ base, form, rule, answer }) {
    const last = base.at(-1);
    const before = base.at(-2);
    const suffix = { s: 's', ing: 'ing', past: 'ed' }[form];
    const addSuffix = {
        s: ['最後加什麼？', ['s', 'ed'], 0, '句子說的是 he、she、it 平常做的事，用 present simple。'],
        ing: ['最後加什麼？', ['ed', 'ing'], 1, '句子說的是現在正在做的事，用 present continuous。'],
        past: ['最後加什麼？', ['ed', 'ing'], 0, '句子說的是過去的事，用 past simple。']
    }[form];
    switch (rule) {
        case 'ied':
        case 'ies':
        case 'yed':
        case 'ys': {
            const isKept = ['yed', 'ys'].includes(rule);
            return [[`${base} 的 y 前面是哪個字母？`, ['y', before], 1, '找到 y，再往左看一個字母。'],
                [`${before} 是子音還是母音？`, ['子音', '母音'], isKept ? 1 : 0, '母音只有 a、e、i、o、u。'],
                ['所以 y 要怎麼辦？', ['變成 i', '不變'], isKept ? 1 : 0, '子音後面的 y 才要變。'],
                rule === 'ies' ? ['y 變成 i 以後，加什麼？', ['s', 'es'], 1, 'i 後面要加 es。'] : addSuffix];
        }
        case 'dbl':
        case 'ingD':
            return [[`${base} 最後三個字母是哪一種？`, ['子音、母音、子音', '母音、母音、子音'], 0, '一個一個看：a、e、i、o、u 是母音。'],
                [`所以 ${last} 要寫幾次？`, ['1 次', '2 次'], 1, '短的「子音、母音、子音」，最後一個要多寫一次。'], addSuffix];
        case 'es':
            if (last === 'o') return [[`${base} 的字尾是什麼？`, ['o', 'x'], 0, '看最後一個字母。'], ['go 和 do 加什麼？', ['s', 'es'], 1, '想一想 goes 和 does。']];
            return [[`${base} 的字尾是什麼？`, [getHissingEnding(base), base.slice(0, 2)], 0, '看後面，不是看前面。'],
                [`${getHissingEnding(base)} 後面加什麼？`, ['s', 'es'], 1, 's、sh、ch、x 後面要多一拍。']];
        case 'has':
            return [['have 可以直接加 s 嗎？', ['可以', '不可以'], 1, 'have 是特別的動詞。'], ['he、she、it 的時候用哪一個？', ['haves', 'has'], 1, 'have 要變成 has。']];
        case 'plain':
            return [['句子說的是誰？', ['he、she 或 it', 'they'], 1, '看黃色的字。'], ['they 後面的動詞要加 s 嗎？', ['要', '不用'], 1, 'he、she、it 才要加。']];
        case 'ingE':
            return [[`${base} 最後一個字母是什麼？`, [last, before], 0, '看最右邊。'], ['加 ing 以前，e 要怎麼辦？', ['留著', '去掉'], 1, 'make 變成 making，e 不見了。'], addSuffix];
        case 'd':
            return [[`${base} 最後一個字母是什麼？`, [last, before], 0, '看最右邊。'], ['字尾已經有 e，還要加什麼？', ['ed', 'd'], 1, '已經有一個 e 了，不用再寫一個。']];
        case 'irr':
            return [[`${base} 可以加 ed 嗎？`, ['可以', '不可以'], 1, '它是不規則動詞。'], [`${base} 的過去式是哪一個？`, [answer, `${base}${last === 'e' ? 'd' : 'ed'}`], 0, IRREGULAR_HINTS[base]]];
        default:
            return [[`${base} 的字尾要先改嗎？`, ['要先改', '不用改'], 1, explainPlainEnding(base, form)], addSuffix];
    }
}

// Says what the child did, not just "good".
function praiseVerb({ base, rule }) {
    const last = base.at(-1);
    return {
        s: '你記得 he、she、it 的時候要加 s。', es: last === 'o' ? '你記得 go 和 do 要加 es。' : '你看出字尾，記得加 es。', ies: '你記得把 y 變成 i，再加 es。', ys: '你看出 y 前面是母音，y 不變。',
        has: '你記得 have 要變成 has。', plain: '你看出 they 後面的動詞不用加 s。', ing: '你看到 now，用了 ing。', ingE: '你記得先把 e 去掉。', ingD: `你記得把 ${last} 寫兩次。`,
        ed: '你看到過去的時間，加了 ed。', d: '你看出字尾有 e，只加 d。', ied: '你記得把 y 變成 i，再加 ed。', yed: '你看出 y 前面是母音，y 不變。', dbl: `你記得把 ${last} 寫兩次。`,
        irr: '你記得這個不規則動詞。'
    }[rule];
}

// For a wrong time or person: where the sentence says it.
const explainForm = ({ form, rule }) => (rule === 'plain' ? '黃色的 They 是「他們」。he、she、it 才要加 s，they 不用。'
    : { s: '這裡說的是一個人或一樣東西，等於 he、she 或 it，所以動詞要變。', ing: '黃色的 is 和 now 說的是現在正在做，所以要用 ing。', past: '黃色的時間說的是過去的事，所以要用過去式。' }[form]);

/* ---------- Why the same mistake comes back ---------- */

// quiz: [question, options, index of the right one, explanation]. room: the classroom that explains more.
const VERB_WHY = {
    y: {
        title: 'y 什麼時候要變成 i', same: '這些字的最後都是 y，要看 y 前面的字母。', thought: '在後面加上字尾就好。',
        why: '你會加字尾，這一步是對的。只是少看了一個地方：y 前面是什麼字母。每次都跳過這一步，換了別的字還是會一樣錯。',
        tell: [['y 前面是子音，要變', ['study → studied', 'carry → carries', 'cry → cried']], ['y 前面是母音，不變', ['play → played', 'enjoy → enjoys', 'stay → stayed']]],
        remember: '看到 y，往左看一個。子音就變 i，母音就不動。加 ing 的時候都不動。', room: 'vowels',
        quiz: [['tidy 加 ed 的時候，y 要變嗎？', ['要變成 i', '不變'], 0, 'y 前面是 d，d 是子音。'], ['stay 加 ed 的時候，y 要變嗎？', ['要變成 i', '不變'], 1, 'y 前面是 a，a 是母音。'], ['hurry 的過去式是哪一個？', ['hurryed', 'hurried'], 1, 'y 前面是 r，r 是子音。']]
    },
    dbl: {
        title: '最後一個字母要寫幾次', same: '要看最後三個字母是不是「子音、母音、子音」。', thought: '在後面加上字尾就好。',
        why: '你還沒有先看最後三個字母，也還沒有聽母音是長音還是短音。短的字唸短音，尾巴要多寫一次，才能保住短音。',
        tell: [['短音，寫兩次', ['stop → stopped', 'drop → dropped', 'run → running']], ['不用寫兩次', ['look：兩個母音 → looked', 'help：兩個子音 → helped', 'fix：x 不重複 → fixed']]],
        remember: '倒著數三個：子、母、子，又唸短音，尾巴就寫兩次。', room: 'vowels',
        quiz: [['clap 加 ed，p 要寫兩次嗎？', ['要', '不要'], 0, 'l、a、p 是子音、母音、子音，a 唸短音。'], ['rain 加 ed，n 要寫兩次嗎？', ['要', '不要'], 1, 'n 前面有兩個母音 a、i。'], ['hop（小步跳）的過去式是？', ['hoped', 'hopped'], 1, 'hoped 是 hope（希望）的過去式。']]
    },
    es: {
        title: '加 s 還是加 es', same: '要看字尾是不是 s、sh、ch 或 x。', thought: 'he、she、it 後面的動詞都加一樣的東西。',
        why: '你已經知道要加字尾了。但是 s、sh、ch、x 本來就有像「嘶」的聲音，再直接加 s 會黏在一起，所以要多一拍，寫成 es。',
        tell: [['要多一拍，加 es', ['watch → watches', 'wash → washes', 'fix → fixes']], ['直接加 s', ['play → plays', 'stop → stops', 'like → likes']]],
        remember: '字尾是 s、sh、ch、x，拍手多一下，就寫 es。go 和 do 也加 es，另外記。', room: 'sounds',
        quiz: [['brush 要加什麼？', ['s', 'es'], 1, '字尾是 sh。'], ['help 要加什麼？', ['s', 'es'], 0, 'p 後面可以直接唸 s。'], ['mix 要加什麼？', ['s', 'es'], 1, '字尾是 x。']]
    },
    e: {
        title: '字尾的 e 怎麼處理', same: '要看原來的字，最後一個字母是不是 e。', thought: '把字尾整個接上去就好。',
        why: '字尾 ed 和 ing 你都記得。只是接上去以前，沒有先看原來的字有沒有 e。已經有 e，加過去式就只補 d。要加 ing，就先把 e 拿掉。',
        tell: [['原來有 e', ['like → liked', 'dance → danced', 'make → making']], ['原來沒有 e', ['help → helped', 'want → wanted', 'help → helping']]],
        remember: '最後是 e：過去式只加 d，加 ing 先丟掉 e。', room: 'vowels',
        quiz: [['smile 的過去式要加什麼？', ['d', 'ed'], 0, '字尾已經有 e。'], ['dance 加 ing 變成？', ['danceing', 'dancing'], 1, '先把 e 去掉。'], ['walk 的過去式要加什麼？', ['d', 'ed'], 1, '字尾是 k，沒有 e。']]
    },
    over: {
        title: '特別的動詞，用了一般的規則', same: '這些都是特別的動詞，不能只加 s 或 ed。', thought: '每個動詞都照同一條規則變。',
        why: '這個字真正的樣子還記得不夠牢，腦袋一時找不到，就先用一般的規則來補。說英文長大的小孩也會這樣，多看多聽就會少掉。',
        tell: [['特別的字，要另外記', ['go → went', 'make → made', 'buy → bought']], ['規則的字，加 ed', ['play → played', 'help → helped', 'want → wanted']]],
        remember: '原形和過去式連著唸三次，再蓋起來說：go, went。', room: 'change',
        quiz: [['go 的過去式是？', ['goed', 'went'], 1, 'go 是不規則動詞。'], ['help 的過去式是？', ['helped', 'help'], 0, 'help 是規則動詞。'], ['buy 的過去式是？', ['buyed', 'bought'], 1, '它住在 -ought 家族。']]
    },
    bare: {
        title: '先看是誰、什麼時間', same: '動詞沒有改，或是用了別的時間、別的人。', thought: '中文說「昨天看」和「每天看」，「看」都不用變。',
        why: '中文用「昨天」「每天」就說清楚了，動詞不會變。英文除了寫時間，動詞也要跟著變。只看動詞，沒看時間和是誰，就容易忘。',
        tell: [['先看時間', ['past simple：yesterday、last night → watched', 'present continuous：is ... now → watching']], ['每天做的事，再看是誰', ['present simple：', 'he、she、it → watches', 'I、you → watch', 'we、they → watch']]],
        remember: '先圈時間，再看是誰，最後才寫動詞。', room: '',
        quiz: [['She ___ TV every day.', ['watch', 'watches'], 1, 'every day，而且是 she。'], ['We ___ TV last night.', ['watch', 'watched'], 1, 'last night 是過去的時間。'], ['They ___ TV every day.', ['watch', 'watches'], 0, 'they 不是 he、she、it，所以不加。']]
    },
    spell: {
        title: '字母漏掉、多出來或換了位置', same: '規則不一定錯，是有字母和正確的不一樣。', thought: '我知道這個字，很快寫完就好。',
        why: '改字尾的時候要同時記原來的字和規則，很容易漏掉字母。把它分成兩步，就比較不會錯。',
        tell: [['第一步，寫原來的字', ['study', 'watch', 'carry']], ['第二步，只改尾巴', ['study → studied', 'watch → watched', 'carry → carried']]],
        remember: '先寫原來的字，再改尾巴，寫完從頭唸一次。', room: '',
        quiz: [['study 的過去式是？', ['studied', 'stuided'], 0, '先寫 study，y 再變成 i。'], ['watch 的過去式是？', ['wached', 'watched'], 1, 'watch 中間有 t。'], ['write 加 ing 是？', ['writing', 'writting'], 0, '去掉 e，t 只寫一次。']]
    }
};

const findVerbFamily = base => VERB_FAMILIES.findIndex(({ verbs }) => verbs.some(([verb]) => verb === base));

// A few verbs need words of their own, because the general explanation is not about them.
function explainVerbWhy({ base, rule, answer }, group) {
    const { why, remember, room } = VERB_WHY[group];
    if (group === 'over') return { why, remember: `連著唸三次，再蓋起來說：${base}, ${answer}。`, room: findVerbFamily(base) >= 0 ? room : '' };
    if (group === 'es' && rule === 'es' && base.endsWith('o')) return { why: 'go 和 do 沒有「嘶」的聲音，也不照一般的規則。he、she、it 的時候，這兩個字都要加 es。', remember: 'go, goes。do, does。', room: '' };
    return { why, remember, room };
}

/* ---------- The classrooms ---------- */

const VERB_ROOMS = { vowels: ['a e i o u 小教室', '看母音，決定字尾'], change: ['變音教室', 'sing、sang、sung'], sounds: ['字尾的聲音', 'ed 和 s 各有三種'] };

const VOWEL_PAIRS = [['a', ['tap', 'æ'], ['tape', 'e']], ['e', ['pet', 'ɛ'], ['Pete', 'i']], ['i', ['bit', 'ɪ'], ['bite', 'aɪ']], ['o', ['hop', 'ɑ'], ['hope', 'o']], ['u', ['cut', 'ʌ'], ['cute', 'ju']]];
const ENDING_SAMPLES = ['stop', 'hope', 'play', 'study', 'look', 'help', 'fix', 'cry', 'enjoy', 'shop'];

function explainPastEnding(base) {
    const last = base.at(-1);
    const before = base.at(-2);
    if (last === 'e') return '字尾已經有 e，只要加 d。';
    if (last === 'y') return isVowel(before) ? `y 前面的 ${before} 是母音，y 不變，直接加 ed。` : `y 前面的 ${before} 是子音，y 變成 i，再加 ed。`;
    if (DOUBLED.includes(base)) return `最後是「子音、母音、子音」，${before} 又唸短音，所以 ${last} 寫兩次，再加 ed。`;
    return `${explainPlainEnding(base, 'past')}直接加 ed。`;
}

// changed: the letters to mark in each of the three forms.
const VERB_FAMILIES = [
    { name: 'i、a、u 家族', sounds: ['ɪ', 'æ', 'ʌ'], changed: ['i', 'a', 'u'], verbs: [['sing', 'sang', 'sung'], ['drink', 'drank', 'drunk'], ['swim', 'swam', 'swum'], ['begin', 'began', 'begun']],
        how: '只有一個母音在變，前後的子音都不動。順序都是 i、a、u。', remember: '唸 i 時嘴巴小，唸 a 時嘴巴張大，唸 u 時放鬆。', quiz: ['swim 的過去式是？', ['swam', 'swum'], 0, '第二個位置是 a。'] },
    { name: '長音變短音家族', sounds: ['i', 'ɛ', 'ɛ'], changed: ['ee', 'e', 'e'], verbs: [['keep', 'kept', 'kept'], ['sleep', 'slept', 'slept'], ['feel', 'felt', 'felt'], ['meet', 'met', 'met']],
        how: '原形唸長長的 [i]，過去式變成短短的 [ɛ]，兩個 e 只剩一個。', remember: '事情過去了，聲音就變短。後兩個長得一樣。', quiz: ['sleep 的過去式是？', ['sleeped', 'slept'], 1, '長音變短音，少一個 e，後面有 t。'] },
    { name: 'i_e、o_e、i 家族', sounds: ['aɪ', 'o', 'ɪ'], changed: ['i', 'o', 'i'], verbs: [['write', 'wrote', 'written'], ['ride', 'rode', 'ridden'], ['drive', 'drove', 'driven']],
        how: '過去式變成 o。過去分詞的 i 變成短音，後面加 en。write 和 ride 還會把 t、d 寫兩次，來保住短音。', remember: 'i、o、i，最後加 en。', quiz: ['drive 的過去式是？', ['drove', 'driven'], 0, '第二個位置是 o。'] },
    { name: 'ow、ew、own 家族', sounds: ['o', 'u', 'o'], changed: ['ow', 'ew', 'own'], verbs: [['know', 'knew', 'known'], ['grow', 'grew', 'grown'], ['throw', 'threw', 'thrown']],
        how: '過去式的聲音變成 [u]，寫成 ew。過去分詞又變回原來的聲音，加 n。', remember: 'ow、ew、own，中間那個最不一樣。', quiz: ['grow 的過去式是？', ['growed', 'grew'], 1, '第二個位置是 ew。'] },
    { name: '-ought 家族', sounds: ['', 'ɔt', 'ɔt'], changed: ['', 'ought', 'ought'], verbs: [['bring', 'brought', 'brought'], ['buy', 'bought', 'bought'], ['think', 'thought', 'thought']],
        how: '原形長得都不像，過去式卻押韻。gh 不發音。', remember: '三個連著唸：brought、bought、thought。', quiz: ['buy 的過去式是？', ['brought', 'bought'], 1, 'brought 是 bring 的過去式，多一個 r。'] }
];

const ENDING_SOUNDS = [
    ['ed', [['t', '無聲的子音後面', ['stopped', 'asked', 'watched']], ['d', '有聲的音後面', ['played', 'cried', 'arrived']], ['ɪd', 't 或 d 後面，多一拍', ['wanted', 'started']]]],
    ['s 或 es', [['s', '無聲的子音後面', ['stops', 'likes']], ['z', '有聲的音後面', ['plays', 'goes']], ['ɪz', '像「嘶」的音後面，多一拍', ['watches', 'washes', 'fixes']]]]
];
const ENDING_QUIZ = [['wanted 的 ed 怎麼唸？', ['[t]', '[ɪd]'], 1, 'want 的字尾是 t，要多一拍。'], ['stopped 的 ed 怎麼唸？', ['[t]', '[d]'], 0, 'p 是無聲的子音。'], ['played 的 ed 怎麼唸？', ['[d]', '[ɪd]'], 0, 'play 的最後是有聲的音，不用多一拍。']];

// Words that only the classrooms say: tools/audio/build_verbs.py records them too.
const listClassroomWords = () => [...new Set([...VOWEL_PAIRS.flatMap(([, short, long]) => [short[0], long[0]]), 'hopped', 'hoped',
    ...VERB_FAMILIES.flatMap(family => family.verbs.flat()), ...ENDING_SOUNDS.flatMap(([, rows]) => rows.flatMap(([, , words]) => words))])];

// Text and links, for the parent.
const VERB_SOURCES = {
    vowels: ['長短音的說法和字尾規則核對自', ['科羅拉多州教育廳', 'https://www.cde.state.co.us/coloradoliteracy/spellingrules'], '。「子音、母音、子音唸短音」和「字尾 e 讓母音唸長音」是常用的判斷方法，不是每個字都對：',
        ['Clymer 1963 年的統計', 'https://intensivecourse2011-12.yolasite.com/resources/Clymer%20Table.pdf'], '裡，兩條各約有 62%、63% 的字符合。音標查自 CMU 發音字典（美式），寫成 KK。'],
    change: ['母音的變化用 CMU 發音字典（美式）查過。家族的分法、「聲音變短」和嘴型的記法是幫助記憶的教學設計，不是英文形成的原因。'],
    sounds: ['ed 的三種唸法核對自 ', ['British Council', 'https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/past-simple-regular-verbs'], '，s 的三種唸法核對自',
        ['瓦倫西亞大學', 'https://www.uv.es/anglotic/phonology/inflectional_endings/s_endings/index.html'], '。'],
    why: ['「你可能在想」是從孩子的答案推測的，不是診斷。不規則動詞加 ed 的原因，參考 ', ['Marcus 等人 1992 年的研究', 'https://pubmed.ncbi.nlm.nih.gov/1518508/'], '，對象是英語母語的孩子。記法是教學設計，還沒有老師看過。']
};
