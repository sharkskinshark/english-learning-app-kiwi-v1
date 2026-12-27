// 日常生活: what the stories say, the words to learn from them and the steps to tick off.
// Written for this app and not checked by a teacher. routineviews.js draws the screens.
//
// panels: one comic picture each. lines: [English, Chinese]. In a line, {wake up} is a word of
// the word list below, and {socks:sock} is one that the text shows in another form.
// steps: what the learner can tick off on a real day.
const ROUTINE_STORIES = [
    {
        id: 'morning', title: 'Good morning', zh: '早上篇', emoji: '🌅',
        panels: [
            { picture: 'morning-1.webp', alt: '早上 6:40，奇異鳥在床上醒來', lines: [
                ['I {wake up} at six forty, and I {get up} quickly.', '我六點四十分醒來，很快就起床。']
            ] },
            { picture: 'morning-2.webp', alt: '奇異鳥在洗手台前刷牙', lines: [
                ['First, I {brush} my {teeth} and {wash} my {face}.', '首先，我刷牙、洗臉。']
            ] },
            { picture: 'morning-3.webp', alt: '桌上有牛奶、muesli 和水煮蛋', lines: [
                ['Then I have {breakfast}.', '然後我吃早餐。'],
                ['I put some {muesli} and {milk} in a {bowl}, and I eat a {boiled egg}.', '我在碗裡放一些 muesli 和牛奶，還吃一顆水煮蛋。']
            ] },
            { picture: 'morning-4.webp', alt: '奇異鳥戴著手錶，桌上有餐袋和書包', lines: [
                ['After breakfast, I {put on} my {watch}.', '早餐以後，我戴上手錶。'],
                ['I take my {lunch bag} and my {school bag}.', '我拿餐袋和書包。']
            ] },
            { picture: 'morning-5.webp', alt: '7:10，奇異鳥穿好襪子和鞋子，站在打開的門前', lines: [
                ['At the door, I put on my {socks:sock} and {shoes:shoe}.', '在門口，我穿上襪子和鞋子。'],
                ['At ten past seven, I {leave} home.', '七點十分，我出門。']
            ] },
            { picture: 'morning-6.webp', alt: '奇異鳥站在人行道上，等行人號誌的紅燈變綠燈', lines: [
                ['I {run} slowly to school, but I always {stop} at the road.', '我小跑步去上學，可是到馬路邊一定停下來。'],
                ['I {wait} for the {green man}.', '我等小綠人出現。'],
                ['I look left and right, and then I walk {carefully} across the {crossing}.', '我看左邊和右邊，然後小心地走過行人穿越道。'],
                ['Good morning, school!', '學校早安！']
            ] }
        ],
        steps: [
            ['get-up', 'I get up at six forty.', '6:40 起床'],
            ['teeth', 'I brush my teeth.', '刷牙'],
            ['face', 'I wash my face.', '洗臉'],
            ['breakfast', 'I have breakfast.', '吃早餐'],
            ['watch', 'I put on my watch.', '戴手錶'],
            ['lunch-bag', 'I take my lunch bag.', '拿餐袋'],
            ['school-bag', 'I take my school bag.', '拿書包'],
            ['socks-shoes', 'I put on my socks and shoes.', '穿襪子和鞋子'],
            ['leave', 'I leave home at ten past seven.', '7:10 出門'],
            ['road', 'I stop, wait and look. Then I walk across.', '到馬路邊停下來，等小綠人、看左右再走過去']
        ]
    }
];

// zh and syllables are shown for every word. `not` are the wrong choices when the word is a gap:
// picked by hand, so that none of them fits the sentence too.
// Words that are not in vocab.json have a meaning and a picture of their own here.
// isEveryday: not in the Cambridge word list either.
const ROUTINE_WORDS = {
    'wake up': { zh: '醒來', not: ['brush', 'put on'], meaning: 'to stop sleeping', emoji: '⏰' },
    'get up': { zh: '起床', not: ['brush', 'put on'], meaning: 'to leave your bed', emoji: '🛏️' },
    brush: { zh: '刷', not: ['stop', 'leave'] },
    teeth: { zh: '牙齒（tooth 的複數）', not: ['milk', 'breakfast'], meaning: 'more than one tooth', emoji: '🦷' },
    wash: { zh: '洗', not: ['leave', 'wait'] },
    face: { zh: '臉', not: ['breakfast', 'crossing'] },
    breakfast: { zh: '早餐', syllables: 'break·fast', not: ['crossing', 'face'] },
    muesli: { isEveryday: true, zh: '瑞士燕麥穀片', syllables: 'mues·li', not: ['socks', 'teeth'], meaning: 'a breakfast food with grains, nuts and dry fruit', emoji: '🥣', picture: 'muesli.svg' },
    milk: { zh: '牛奶', not: ['shoes', 'crossing'] },
    bowl: { zh: '碗', not: ['crossing', 'breakfast'] },
    'boiled egg': { isEveryday: true, zh: '水煮蛋', not: ['lunch bag', 'watch'], meaning: 'an egg cooked in hot water', emoji: '🥚', picture: 'boiled-egg.svg' },
    'put on': { zh: '穿上、戴上', not: ['wake up', 'run'], meaning: 'to start to wear something', emoji: '🧥' },
    watch: { zh: '手錶', not: ['boiled egg', 'breakfast'] },
    'lunch bag': { zh: '餐袋', not: ['crossing', 'face'], meaning: 'a bag for your bowl, spoon and food', emoji: '🍱', picture: 'lunch-bag.svg' },
    'school bag': { zh: '書包', not: ['green man', 'crossing'], meaning: 'a bag for your school books', emoji: '🎒' },
    sock: { zh: '襪子', not: ['teeth', 'breakfast'] },
    shoe: { zh: '鞋子', not: ['bowl', 'milk'] },
    leave: { zh: '離開、出門', not: ['brush', 'put on'] },
    run: { zh: '跑步', not: ['brush', 'put on'] },
    stop: { zh: '停下來', not: ['brush', 'wash'], meaning: 'to not move any more', emoji: '🛑' },
    wait: { zh: '等', not: ['brush', 'put on'], meaning: 'to stay in a place until something happens', emoji: '⏳' },
    'green man': { zh: '小綠人（行人綠燈）', not: ['boiled egg', 'school bag'], meaning: 'the light that tells you to walk across the road', emoji: '🚦', picture: 'green-man.svg' },
    carefully: { zh: '小心地', syllables: 'care·ful·ly', not: ['breakfast', 'teeth'], meaning: 'in a safe way, thinking about what you do', emoji: '👀' },
    crossing: { isEveryday: true, zh: '行人穿越道', syllables: 'cross·ing', not: ['breakfast', 'boiled egg'], meaning: 'a safe place to walk across the road', emoji: '🚸', picture: 'crossing.svg' }
};

// "I {put on} my {socks:sock}." -> ['I ', { text: 'put on', word: 'put on' }, ' my ', { text: 'socks', word: 'sock' }, '.']
const splitRoutineLine = line => line.split(/(\{[^}]+\})/).filter(Boolean).map((part) => {
    if (part[0] !== '{') return part;
    const [text, word = text] = part.slice(1, -1).split(':');
    return { text, word };
});
const getRoutineLineText = line => splitRoutineLine(line).map(part => part.text ?? part).join('');
