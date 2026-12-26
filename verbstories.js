// 動詞變化, short stories from everyday life: the sentences around a verb tell when it happens
// and who does it. Written for this app and not checked by a teacher.
// lines: [English, Chinese, where the text shows the form, the words that show it]. {walk:s} is a gap: verb and rule.
// One gap a sentence, so that a sentence can be played without giving another answer away.
const STORY_TOPICS = { school: '小學生活' };
const STORY_TIMES = ['平常、每天', '現在正在做', '已經過去了'];
const VERB_STORIES = [
    {
        id: 'school-walk', topic: 'school', zh: '走路上學',
        times: [['這個故事說的是什麼時候的事？', 0, 'Every morning 是「每天早上」，說的是平常都會做的事。']],
        lines: [
            ['Ben lives near his school.', 'Ben 住在學校附近。'],
            ['Every morning, he {walk:s} to school with his sister Lucy.', '每天早上，他和妹妹 Lucy 走路去上學。', '每天早上都做，而且是 he，一個人。', 'Every morning, he'],
            ['They {carry:plain} big bags.', '他們背著大書包。', 'They 是「他們」，兩個人，所以動詞不加 s。', 'They'],
            ['Ben {watch:es} the cars before they cross the road.', '過馬路以前，Ben 會先看車子。', '說的還是每天早上的事，而且只有 Ben 一個人。', 'Ben'],
            ['Lucy {say:ys} hello to the teacher.', 'Lucy 跟老師說哈囉。', '說的還是每天早上的事，而且只有 Lucy 一個人。', 'Lucy']
        ]
    },
    {
        id: 'school-run', topic: 'school', zh: '操場跑步',
        times: [['這個故事說的是什麼時候的事？', 2, 'Yesterday 是「昨天」，was 也告訴我們事情過去了。']],
        lines: [
            ['Yesterday was sunny.', '昨天是晴天。'],
            ['After lunch, Ben and Amy {go:irr} to the playground.', '吃完午餐，Ben 和 Amy 去了操場。', '這一句沒有寫昨天，但是第一句說了 Yesterday，所以整個故事都過去了。', 'Yesterday'],
            ['They {run:irr} very fast.', '他們跑得很快。', '還是昨天的事。過去的時候，they 後面的動詞也要變。', 'Yesterday'],
            ['Ben {drop:dbl} his water bottle.', 'Ben 弄掉了他的水壺。', '還是昨天的事，所以用過去式。', 'Yesterday'],
            ['Amy {help:ed} him.', 'Amy 幫了他。', '還是昨天的事，所以用過去式。', 'Yesterday']
        ]
    },
    {
        id: 'school-football', topic: 'school', zh: '踢足球',
        times: [['這個故事說的是什麼時候的事？', 2, '第一句的最後有 yesterday，had 也是過去式。']],
        lines: [
            ['Our class had a football game yesterday.', '我們班昨天有一場足球比賽。'],
            ['Tom {kick:ed} the ball to Sam.', 'Tom 把球踢給 Sam。', '這是昨天那場比賽，所以用過去式。', 'yesterday'],
            ['Sam {try:ied} to score, but he was too slow.', 'Sam 試著得分，可是他太慢了。', '後面的 was 也告訴我們，事情過去了。', 'was'],
            ['Then Amy {score:d} a goal!', '然後 Amy 踢進一球！', 'Then 是「然後」，接著說昨天的比賽。', 'yesterday'],
            ['Everyone {clap:dbl}.', '大家都拍手。', '還是昨天的比賽，所以用過去式。', 'yesterday']
        ]
    },
    {
        id: 'school-basketball', topic: 'school', zh: '打籃球',
        times: [['這個故事說的是什麼時候的事？', 1, 'Look! 叫你現在看，後面的 is 和 are 說的是正在做的事。']],
        lines: [
            ['Look at the playground!', '看操場那邊！'],
            ['Tom is {bounce:ingE} a basketball.', 'Tom 正在拍籃球。', '前面有 is，他現在正在做。', 'is'],
            ['Amy is {run:ingD} next to him.', 'Amy 正在他旁邊跑。', '前面有 is，她現在正在做。', 'is'],
            ['Two girls are {sit:ingD} under a tree.', '兩個女生正坐在樹下。', '前面有 are，兩個人現在正在做。', 'are'],
            ['They are {watch:ing} the game.', '她們正在看比賽。', '前面有 are，她們現在正在做。', 'are']
        ]
    },
    {
        id: 'school-baseball', topic: 'school', zh: '棒球接球和丟球',
        times: [['第一句和第二句說的是什麼時候的事？', 0, 'Every Friday 是「每個星期五」，usually 是「通常」。'], ['從 Last Friday 開始，說的是什麼時候的事？', 2, 'Last Friday 是「上星期五」，已經過去了。']],
        lines: [
            ['Every Friday, our class plays baseball.', '每個星期五，我們班都打棒球。'],
            ['Sam usually {catch:es} the ball.', 'Sam 通常接得到球。', 'usually 是「通常」，說的是平常的事，而且只有 Sam 一個人。', 'usually'],
            ['Last Friday was very windy.', '上星期五風很大。'],
            ['The teacher {throw:irr} the ball high.', '老師把球丟得很高。', '前一句是 Last Friday，故事從平常換到上星期五，所以用過去式。', 'Last Friday'],
            ['Sam {hurry:ied} to get it.', 'Sam 趕快去接球。', '還是上星期五的事，所以用過去式。', 'Last Friday'],
            ['Oh no! He {drop:dbl} it.', '糟糕！他沒接好，球掉了。', '還是上星期五的事，所以用過去式。', 'Last Friday'],
            ['He tried again.', '他又試了一次。']
        ]
    }
];
const STORIES_A_DAY = 2;

const findStory = id => VERB_STORIES.find(story => story.id === id);

// The words with the cue marked, as parts of a question.
function markCue(text, cue) {
    const at = cue ? ` ${text} `.search(new RegExp(` ${cue}[ ,.!]`)) : -1;
    if (at < 0) return text ? [{ text }] : [];
    return [text.slice(0, at).trim(), { text: cue, cue: true }, text.slice(at + cue.length).trim()]
        .filter(Boolean).map(part => (part.text ? part : { text: part }));
}

// One question for each gap, like makeVerbQuestion(), with the story it stands in.
function makeStoryQuestions({ id, lines }) {
    return lines.flatMap(([text, , clue, cue], line) => {
        const gap = /\{(\w+):(\w+)\}/.exec(text);
        if (!gap) return [];
        const before = text.slice(0, gap.index).trim();
        const after = text.slice(gap.index + gap[0].length, -1).trim();
        return [{ ...makeVerbQuestion(gap[1], gap[2]), parts: [...markCue(before, cue), { blank: true }, ...markCue(after, cue)], end: text.at(-1), story: id, line, clue, cue }];
    });
}

const listStorySentences = story => story.lines.map(([text], line) => {
    const question = makeStoryQuestions(story).find(item => item.line === line);
    return question ? getVerbSentence(question) : text;
});

// The day a story was last finished, or ''.
const getStoryDate = (id, { days } = getVerbsData()) => Object.keys(days).filter(date => days[date].stories?.includes(id)).sort().at(-1) || '';

// Today's stories: the ones not read for the longest time, in the order of the list. first: a chosen one.
function planStories(first = '') {
    const data = getVerbsData();
    const order = [...VERB_STORIES].sort((a, b) => getStoryDate(a.id, data).localeCompare(getStoryDate(b.id, data)));
    return [...order.filter(({ id }) => id === first), ...order.filter(({ id }) => id !== first)].slice(0, STORIES_A_DAY);
}
