// 動詞變化, short stories from everyday life: the sentences around a verb tell when it happens
// and who does it. Written for this app and not checked by a teacher.
// lines: [English, Chinese, where the text shows the form, the words that show it]. {walk:s} is a gap: verb and rule.
// One gap a sentence, so that a sentence can be played without giving another answer away.
// times: questions about the time before the gaps. ask: a question about the story after them.
const STORY_TOPICS = { school: '小學生活' };
const STORY_TIMES = ['s', 'ing', 'past'].map(getTenseName);
const VERB_STORIES = [
    {
        id: 'school-walk', topic: 'school', zh: '走路上學',
        times: [['前半段，Every morning 開始，說的是什麼時候的事？', 0, 'Every morning、always 和 usually 說的是平常都會做的事。'],
            ['But this morning was different. 之後，說的是什麼時候的事？', 2, 'was 是過去式。今天早上的事已經發生過了。']],
        ask: ['Why were Ben and Lucy late?', ['They got up late.', 'The weather was bad.', 'They missed the bus.'], 1, 'It rained hard, and the wind was very strong. 他們平常走路，不搭公車。'],
        lines: [
            ["Ben lives near his school, so he doesn't take the bus.", 'Ben 住在學校附近，所以他不搭公車。'],
            ['Every morning, he {walk:s} to school with his sister Lucy.', '每天早上，他和妹妹 Lucy 走路去上學。', '每天早上都做，而且是 he，一個人。', 'Every morning, he'],
            ['Lucy always {carry:ies} her lunch box and a blue umbrella.', 'Lucy 總是帶著便當盒和一把藍色雨傘。', 'always 是「總是」，說的是平常的事，而且只有 Lucy 一個人。', 'Lucy always'],
            ['Before they cross the busy road, Ben {watch:es} the cars carefully.', '過車多的馬路以前，Ben 會仔細看車子。', '前面都在說平常的早上，而且只有 Ben 一個人。', 'Ben'],
            ['They usually {arrive:plain} at school at half past seven.', '他們通常七點半到學校。', 'usually 是「通常」，說的是平常的事。They 是兩個人，所以不加 s。', 'They usually'],
            ['But this morning was different.', '可是今天早上不一樣。'],
            ['It {rain:ed} hard, and the wind was very strong.', '雨下得很大，風也很強。', '故事換到今天早上了。後面的 was 告訴我們，事情過去了。', 'was'],
            ["Lucy's umbrella broke, so Ben {give:irr} her his raincoat.", 'Lucy 的雨傘壞了，所以 Ben 把雨衣給她。', '前面的 broke 是 break 的過去式，所以這裡也要用過去式。', 'broke'],
            ['They {hurry:ied} to school, but they were still late.', '他們趕去學校，可是還是遲到了。', '後面的 were 是過去式，說的還是今天早上。', 'were'],
            ["Their teacher wasn't angry.", '老師沒有生氣。'],
            ['She {smile:d} and found a dry towel for them.', '她微笑，還找了一條乾毛巾給他們。', '後面的 found 是 find 的過去式，兩件事都過去了。', 'found']
        ]
    },
    {
        id: 'school-run', topic: 'school', zh: '操場跑步',
        times: [['第一句和第二句說的是什麼時候的事？', 0, 'every Tuesday 是「每個星期二」，說的是平常的事。'],
            ['從 Yesterday 開始，說的是什麼時候的事？', 2, 'Yesterday 是「昨天」，後面的故事都過去了。']],
        ask: ['Why did everyone clap for Amy?', ['She was the first.', 'She was kind to Ben.', 'She had a new bottle.'], 1, "Amy didn't win the race. 她停下來幫 Ben，所以大家為她拍手。"],
        lines: [
            ['Amy is the fastest runner in our class.', 'Amy 是我們班跑得最快的人。'],
            ['She {practise:s} in the playground every Tuesday.', '她每個星期二都在操場練習。', 'every Tuesday 是平常的事，而且是 she，一個人。', 'every Tuesday'],
            ['Yesterday, our class {have:irr} a race after lunch.', '昨天午餐以後，我們班有一場賽跑。', 'Yesterday 是「昨天」，故事換到過去了。', 'Yesterday'],
            ['When the teacher blew the whistle, everyone {run:irr} as fast as they could.', '老師一吹哨子，大家就盡全力跑。', 'blew 是 blow 的過去式，還是昨天的事。', 'blew'],
            ['Amy was in front, but suddenly Ben {cry:ied} out behind her.', 'Amy 跑在最前面，可是 Ben 突然在她後面大叫一聲。', '前面的 was 告訴我們，還是昨天的事。', 'was'],
            ['He was on the ground, and his knee was red.', '他跌在地上，膝蓋紅紅的。'],
            ['Amy {stop:dbl} and went back to him.', 'Amy 停下來，回去找他。', '後面的 went 是 go 的過去式，兩件事都過去了。', 'went'],
            ['She {wash:ed} his knee with clean water, and they walked to the finish line together.', '她用乾淨的水洗他的膝蓋，然後他們一起走到終點。', '後面的 walked 是過去式，這裡也一樣。', 'walked'],
            ["Amy didn't win the race, but everyone {clap:dbl} for her.", 'Amy 沒有贏，可是大家都為她拍手。', "didn't 說的是過去沒有做的事，所以這裡也用過去式。", "didn't"],
            ['Ben {say:irr} thank you with a big smile.', 'Ben 笑得很開心，跟她說謝謝。', '這一句沒有寫時間，但是整段都在說昨天的賽跑。', 'Yesterday']
        ]
    },
    {
        id: 'school-football', topic: 'school', zh: '踢足球',
        times: [['Our class ... football every Wednesday 說的是什麼時候的事？', 0, 'every Wednesday 是「每個星期三」。'],
            ['but last Wednesday was special 之後，說的是什麼時候的事？', 2, 'last Wednesday 是「上星期三」，已經過去了。']],
        ask: ['What was the weather like in the game?', ['It was sunny.', 'It was wet.', 'It was snowy.'], 1, 'Then it started to rain, and the grass was wet.'],
        lines: [
            ['Our class {play:ys} football every Wednesday, but last Wednesday was special.', '我們班每個星期三都踢足球，可是上星期三很特別。', '前半句說的是 every Wednesday，平常的事。our class 是一個班，當作 it。', 'every Wednesday'],
            ['We had a big game with the class next door.', '我們和隔壁班有一場重要的比賽。'],
            ['At first, Tom {kick:ed} the ball to Sam.', '一開始，Tom 把球踢給 Sam。', '前一句的 had 告訴我們，這是上星期三的比賽。', 'had'],
            ['Sam {try:ied} to score, but the ball hit the wall.', 'Sam 試著得分，可是球打到牆。', '還是上星期三的比賽，所以用過去式。', 'last Wednesday'],
            ['Then it started to rain, and the grass was wet.', '然後開始下雨，草地濕濕的。'],
            ['Tom fell down, but he {jump:ed} up quickly.', 'Tom 跌倒了，可是他很快就跳起來。', '前面的 fell 是 fall 的過去式，所以這裡也用過去式。', 'fell'],
            ['When there was only one minute left, Amy {get:irr} the ball.', '只剩一分鐘的時候，Amy 拿到球。', '前面的 was 告訴我們，事情過去了。', 'was'],
            ['She {score:d} with her left foot, and we all shouted.', '她用左腳踢進一球，我們全部大叫。', '後面的 shouted 是過去式，兩件事都過去了。', 'shouted'],
            ['Our team {win:irr} by one goal!', '我們隊以一球獲勝！', '這是上星期三比賽的結果，已經過去了。', 'last Wednesday'],
            ['After the game, our teacher {buy:irr} some juice for everyone.', '比賽以後，老師買果汁給大家。', '說的還是上星期三，比賽結束以後的事。', 'last Wednesday']
        ]
    },
    {
        id: 'school-basketball', topic: 'school', zh: '打籃球',
        times: [['Look at Tom! 之後，說的是什麼時候的事？', 1, 'Look! 叫你現在看，後面的 is 和 are 說的是正在做的事。'],
            ['last week 那裡，說 Kim 的腳受傷，是什麼時候的事？', 2, 'last week 是「上星期」，已經過去了。']],
        ask: ["Why isn't Kim playing?", ['Her foot hurts.', 'She is hungry.', "She doesn't like Tom."], 0, 'Kim hurt her foot last week. 她上星期腳受傷了。'],
        lines: [
            ['It is break time, and the playground is noisy.', '現在是下課時間，操場很吵。'],
            ['Look at Tom!', '看 Tom！'],
            ['He is {bounce:ingE} the ball and looking for his team.', '他正在拍球，也在找他的隊友。', '前面有 is，後面有 looking，他現在正在做。', 'is'],
            ['Amy is {run:ingD} next to him because she wants the ball.', 'Amy 正在他旁邊跑，因為她想要球。', '前面有 is，她現在正在做。', 'is'],
            ['Two girls are {sit:ingD} under a tree.', '兩個女生正坐在樹下。', '前面有 are，兩個人現在正在做。', 'are'],
            ["They aren't playing today because Kim hurt her foot last week.", '她們今天沒有打球，因為 Kim 上星期腳受傷了。'],
            ['She {jump:ed} too high and fell.', '她跳太高，跌倒了。', '前一句是 last week，這裡說的是她上星期怎麼受傷。', 'last week'],
            ['Now she is {watch:ing} the game and eating an apple.', '現在她正在看比賽，一邊吃蘋果。', 'Now 把故事帶回現在，前面也有 is。', 'Now she is'],
            ["Every few minutes, she {shout:s} Tom's name.", '每過幾分鐘，她就大喊 Tom 的名字。', 'Every few minutes 是「每過幾分鐘」，一次又一次地做。是 she，一個人。', 'Every few minutes, she'],
            ['Oh, the teacher is {come:ingE} with a whistle in her hand!', '啊，老師手上拿著哨子，正走過來！', '前面有 is，老師現在正在走過來。', 'is'],
            ['Break is over, so everyone is {put:ingD} the balls away.', '下課時間結束了，所以大家正在把球收好。', 'everyone 後面有 is，大家現在正在做。', 'everyone is']
        ]
    },
    {
        id: 'school-baseball', topic: 'school', zh: '棒球接球和丟球',
        times: [['第一句和第二句說的是什麼時候的事？', 0, 'Every Friday 是「每個星期五」，usually 是「通常」。'],
            ['從 Last Friday 開始，說的是什麼時候的事？', 2, 'Last Friday 是「上星期五」，已經過去了。'],
            ['Today is Friday again 那一句，說的是什麼時候的事？', 1, 'Today 和 is 說的是現在。']],
        ask: ['Why did Sam drop the ball?', ['The ball was too heavy.', 'The sun was in his eyes.', 'Tom was angry.'], 1, 'Sam looked up, but the sun was in his eyes.'],
        lines: [
            ['Every Friday, the boys {play:plain} baseball after lunch.', '每個星期五午餐以後，男生們都打棒球。', '每個星期五是平常的事。the boys 不只一個人，等於 they，所以不加 s。', 'Every Friday, the boys'],
            ['Sam usually {catch:es} the ball, and Tom hits it with the bat.', 'Sam 通常負責接球，Tom 用球棒打球。', 'usually 是「通常」，說的是平常的事，而且只有 Sam 一個人。', 'Sam usually'],
            ['Last Friday was very windy, and nobody could hit the ball well.', '上星期五風很大，沒有人打得好。'],
            ['Tom {throw:irr} the ball high into the sky.', 'Tom 把球高高地丟到天空。', '前一句是 Last Friday，故事從平常換到上星期五，所以用過去式。', 'Last Friday'],
            ['Sam {look:ed} up, but the sun was in his eyes.', 'Sam 抬頭看，可是太陽照到他的眼睛。', '後面的 was 告訴我們，事情過去了。', 'was'],
            ["He {drop:dbl} the ball, and it rolled under the teacher's car.", '他沒接好，球滾到老師的車子底下。', '後面的 rolled 是過去式，兩件事都過去了。', 'rolled'],
            ['Sam was sad, but Tom came to help him.', 'Sam 很難過，可是 Tom 過來幫他。'],
            ['They {take:irr} a long stick and got the ball out.', '他們拿了一根長棍子，把球弄出來。', '後面的 got 是 get 的過去式。過去的時候，they 後面的動詞也要變。', 'got'],
            ['After that, Sam {practise:d} every day for a week.', '在那之後，Sam 連續練習了一個星期。', '小心，這裡有 every day，但是 After that 說的是上星期五以後，已經做完的事。', 'After that'],
            ['Today is Friday again, and Sam is {wear:ing} his new cap.', '今天又是星期五了，Sam 正戴著他的新帽子。', '前面有 is，他現在正戴著。', 'Sam is'],
            ['Can he catch the ball this time?', '這一次，他接得到球嗎？']
        ]
    }
];
const STORIES_A_DAY = 1;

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
