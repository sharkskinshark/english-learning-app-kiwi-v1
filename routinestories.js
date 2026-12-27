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
            { picture: 'morning-wake-up.webp', alt: '早上 6:40，奇異鳥在床上醒來', lines: [
                ['My {alarm clock} rings at six forty.', '我的鬧鐘在六點四十分響起。'],
                ['I {wake up}, and I {get up} quickly.', '我醒來，很快就起床。'],
                ['Then I {make my bed:make the bed}.', '然後我把床鋪好。']
            ] },
            { picture: 'morning-bathroom.webp', alt: '浴室裡，奇異鳥打開水龍頭洗手，旁邊有馬桶', lines: [
                ['First, I go to the {bathroom} and use the {toilet}.', '首先，我去浴室上廁所。'],
                ['I {turn on} the {faucet}, use some {soap} and {rinse} my {hands:hand}.', '我打開水龍頭，用一點肥皂，把手沖乾淨。']
            ] },
            { picture: 'morning-wash.webp', alt: '奇異鳥在鏡子前刷牙，旁邊有牙膏和毛巾', lines: [
                ['Then I look in the {mirror} and {brush} my {teeth} with {toothpaste}.', '然後我看著鏡子，用牙膏刷牙。'],
                ['I {wash} my {face} and dry it with a {towel}.', '我洗臉，再用毛巾擦乾。']
            ] },
            { picture: 'morning-get-dressed.webp', alt: '奇異鳥在鏡子前梳頭髮，旁邊掛著衣服', lines: [
                ['Next, I {get dressed} and {comb} my {hair}.', '接著，我穿好衣服，梳頭髮。']
            ] },
            { picture: 'morning-breakfast.webp', alt: '桌上有牛奶、muesli 和水煮蛋', lines: [
                ['Now I am {hungry}, so I sit at the {dining table} and have {breakfast}.', '現在我餓了，所以我坐在餐桌旁吃早餐。'],
                ['I put some {muesli} and {milk} in a {bowl}, and I eat it with a {spoon}.', '我在碗裡放一些 muesli 和牛奶，用湯匙吃。'],
                ['There is a {boiled egg} on my {plate}, too.', '我的盤子上還有一顆水煮蛋。'],
                ['It is {delicious}!', '真好吃！']
            ] },
            { picture: 'morning-take-bags.webp', alt: '奇異鳥戴著手錶，桌上有餐袋、書包和水壺', lines: [
                ['After breakfast, I {put on} my {watch}.', '早餐以後，我戴上手錶。'],
                ['I take my {lunch bag}, my {water bottle} and my {school bag}.', '我拿餐袋、水壺和書包。']
            ] },
            { picture: 'morning-leave-home.webp', alt: '7:10，奇異鳥穿好襪子和鞋子，站在打開的門前', lines: [
                ['At the door, I put on my {socks:sock} and {shoes:shoe}.', '在門口，我穿上襪子和鞋子。'],
                ['At ten past seven, I {say goodbye} and {leave} home.', '七點十分，我說再見，然後出門。']
            ] },
            { picture: 'morning-run.webp', alt: '奇異鳥背著書包，在人行道上小跑步', lines: [
                ['I {run} slowly on the {pavement}, but I always {stop} at the road.', '我在人行道上小跑步，可是到馬路邊一定停下來。']
            ] },
            { picture: 'morning-cross-road.webp', alt: '奇異鳥站在馬路邊，等行人號誌的紅燈變綠燈', lines: [
                ['The {traffic light} is red, so I {wait} for the {green man}.', '現在是紅燈，所以我等小綠人出現。'],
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
// sense: replaces the meaning of vocab.json on the story pages, where the word is used in another way.
// isEveryday: not in the Cambridge word list either. note: shown under the meaning.
const ROUTINE_WORDS = {
    'alarm clock': { isEveryday: true, zh: '鬧鐘', syllables: 'a·larm clock', not: ['boiled egg', 'towel'], meaning: 'a clock that makes a noise to wake you up', emoji: '⏰' },
    'wake up': { zh: '醒來', not: ['brush', 'put on'], meaning: 'to stop sleeping', emoji: '🥱' },
    'get up': { zh: '起床', not: ['brush', 'put on'], meaning: 'to leave your bed', emoji: '🛏️' },
    'make the bed': { zh: '鋪床、整理床鋪', not: ['put on', 'comb'], meaning: 'to make your bed tidy after you sleep', emoji: '🛏️', picture: 'make-the-bed.svg' },
    bathroom: { zh: '浴室', syllables: 'bath·room', not: ['boiled egg', 'spoon'] },
    toilet: { isEveryday: true, zh: '馬桶、廁所', syllables: 'toi·let', not: ['breakfast', 'muesli'], meaning: 'You sit on this in the bathroom.', emoji: '🚽' },
    'turn on': { zh: '打開（水、電燈）', not: ['comb', 'put on'], sense: { meaning: 'to make water or a light start', emoji: '🚰' } },
    faucet: { isEveryday: true, zh: '水龍頭', syllables: 'fau·cet', note: 'faucet 是美式英文，英式英文叫 tap', not: ['breakfast', 'towel'], meaning: 'You turn this on to get water.', emoji: '🚰' },
    soap: { zh: '肥皂', not: ['crossing', 'shoe'] },
    rinse: { isEveryday: true, zh: '沖洗', not: ['wait', 'stop'], meaning: 'to wash something with clean water and no soap', emoji: '💧' },
    hand: { zh: '手', not: ['breakfast', 'milk'] },
    mirror: { zh: '鏡子', syllables: 'mir·ror', not: ['breakfast', 'teeth'] },
    brush: { zh: '刷', not: ['stop', 'leave'], sense: { meaning: 'to clean something with a brush', emoji: '🪥' } },
    teeth: { zh: '牙齒（tooth 的複數）', not: ['milk', 'breakfast'], meaning: 'more than one tooth', emoji: '🦷' },
    toothpaste: { zh: '牙膏', syllables: 'tooth·paste', not: ['breakfast', 'shoes'], meaning: 'You put this on your toothbrush to clean your teeth.', emoji: '🪥', picture: 'toothpaste.svg' },
    wash: { zh: '洗', not: ['leave', 'wait'] },
    face: { zh: '臉', not: ['breakfast', 'crossing'] },
    towel: { zh: '毛巾', syllables: 'tow·el', not: ['bowl', 'watch'] },
    'get dressed': { zh: '穿好衣服', not: ['put on', 'pavement'], meaning: 'to put on your clothes', emoji: '👕' },
    comb: { zh: '梳（頭髮）', not: ['leave', 'wait'], sense: { meaning: 'to make your hair tidy with a comb', emoji: '🧑‍🦱' } },
    hair: { zh: '頭髮', not: ['breakfast', 'milk'] },
    hungry: { zh: '肚子餓的', syllables: 'hun·gry', not: ['delicious', 'carefully'] },
    'dining table': { zh: '餐桌', syllables: 'din·ing ta·ble', not: ['face', 'pavement'], meaning: 'the table where you eat', emoji: '🍽️', picture: 'dining-table.svg' },
    breakfast: { zh: '早餐', syllables: 'break·fast', not: ['crossing', 'face'] },
    muesli: { isEveryday: true, zh: '瑞士燕麥穀片', syllables: 'mues·li', not: ['socks', 'teeth'], meaning: 'a breakfast food with grains, nuts and dry fruit', emoji: '🥣', picture: 'muesli.svg' },
    milk: { zh: '牛奶', not: ['shoes', 'crossing'] },
    bowl: { zh: '碗', not: ['crossing', 'breakfast'] },
    spoon: { zh: '湯匙', not: ['towel', 'shoe'] },
    plate: { zh: '盤子', not: ['toothpaste', 'hair'] },
    'boiled egg': { isEveryday: true, zh: '水煮蛋', not: ['lunch bag', 'watch'], meaning: 'an egg cooked in hot water', emoji: '🥚', picture: 'boiled-egg.svg' },
    delicious: { zh: '很好吃的', syllables: 'de·li·cious', not: ['hungry', 'carefully'] },
    'put on': { zh: '穿上、戴上', not: ['wake up', 'run'], meaning: 'to start to wear something', emoji: '🧥' },
    watch: { zh: '手錶', not: ['boiled egg', 'breakfast'] },
    'lunch bag': { zh: '餐袋', not: ['crossing', 'face'], meaning: 'a bag for your bowl, spoon and food', emoji: '🍱', picture: 'lunch-bag.svg' },
    'water bottle': { zh: '水壺', syllables: 'wa·ter bot·tle', not: ['green man', 'crossing'], meaning: 'a bottle for the water that you drink at school', emoji: '🚰', picture: 'water-bottle.svg' },
    'school bag': { zh: '書包', not: ['green man', 'crossing'], meaning: 'a bag for your school books', emoji: '🎒' },
    sock: { zh: '襪子', not: ['teeth', 'breakfast'] },
    shoe: { zh: '鞋子', not: ['bowl', 'milk'] },
    'say goodbye': { zh: '說再見', syllables: 'say good·bye', not: ['put on', 'brush'], meaning: 'to say "bye" when you leave', emoji: '👋' },
    leave: { zh: '離開、出門', not: ['brush', 'put on'] },
    run: { zh: '跑步', not: ['brush', 'put on'] },
    pavement: { isEveryday: true, zh: '人行道', syllables: 'pave·ment', not: ['spoon', 'milk'], meaning: 'the part next to the road where people walk', emoji: '🚶', picture: 'pavement.svg' },
    stop: { zh: '停下來', not: ['brush', 'wash'], meaning: 'to not move any more', emoji: '🛑' },
    'traffic light': { zh: '紅綠燈', syllables: 'traf·fic light', not: ['breakfast', 'milk'], meaning: 'the red and green light at a road', emoji: '🚦' },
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
