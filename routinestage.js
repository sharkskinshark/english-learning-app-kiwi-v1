// The 3D stage page of 日常生活: things of a story to turn round and to tap.
// stage3d.js draws them. It is downloaded only when this page is opened, with the one file that has the things of the story.
const STAGE_VERSION = '20261227-things-v2';
const getThingsFile = storyId => (storyId.startsWith('shop-') ? 'shop' : ['morning', 'home', 'bed'].includes(storyId) ? 'home' : 'school');

// phases: 0 is how the thing starts, 1 is after a tap. sentence: how the sentence of a story starts, so that its recording is used.
const STAGE_THINGS = [ // story: the id of the story that the thing belongs to
    { story: 'morning', id: 'clock', zh: '鬧鐘', phases: [
        { word: 'get up', action: '讓鬧鐘響', sentence: 'I wake up' },
        { word: 'alarm clock', action: '按掉鬧鐘', sentence: 'My alarm clock rings' }
    ] },
    { story: 'morning', id: 'bag', zh: '書包', phases: [
        { word: 'school bag', action: '打開書包', sentence: 'I take my lunch bag' },
        { word: 'school bag', action: '關上書包', sentence: 'I put those textbooks', hint: '點課本、餐袋或水壺，聽聽看它們的英文。' }
    ] },
    { story: 'morning', id: 'light', zh: '紅綠燈', phases: [
        { word: 'traffic light', action: '換成小綠人', sentence: 'The traffic light is red' },
        { word: 'green man', action: '換成紅燈', sentence: 'I look left and right', hint: '小綠人亮了，也要先看左右，再走過去。' }
    ] },
    { story: 'home', id: 'faucet', zh: '水龍頭和碗', phases: [
        { word: 'faucet', action: '打開水龍頭', sentence: 'In the kitchen, I turn on', hint: '點碗、湯匙或海綿，聽聽看它們的英文。' },
        { word: 'rinse', action: '關上水龍頭', sentence: 'Then I rinse them' }
    ] },
    { story: 'home', id: 'laundry', zh: '洗衣籃', phases: [
        { word: 'clothes', action: '把衣服放進去', sentence: 'My dirty clothes and socks' },
        { word: 'laundry basket', action: '拿出衣服', sentence: 'Last, I put them in the laundry basket' }
    ] },
    { story: 'bed', id: 'lamp', zh: '檯燈', phases: [
        { word: 'turn off', action: '打開檯燈', sentence: 'I turn off the lamp' },
        { word: 'lamp', action: '關掉檯燈', sentence: 'After dinner, I sit at my desk', hint: '點聯絡簿或筆，聽聽看它們的英文。' }
    ] },
    { story: 'bed', id: 'compass', zh: '圓規和三角板', phases: [
        { word: 'compass', action: '用圓規畫圓', sentence: 'Is there a pencil', hint: '點三角板、尺或橡皮擦，聽聽看它們的英文。' },
        { word: 'compass', action: '擦掉圓', sentence: 'Is there a pencil', hint: '點三角板、尺或橡皮擦，聽聽看它們的英文。' }
    ] },
    { story: 'class', id: 'book', zh: '聯絡簿', phases: [
        { word: 'communication book', action: '打開聯絡簿', sentence: 'Next, I take out my communication book' },
        { word: 'homework', action: '合上聯絡簿', sentence: 'Then I turn in my homework' }
    ] },
    { story: 'class', id: 'pencilcase', zh: '鉛筆盒', phases: [
        { word: 'pencil case', action: '打開鉛筆盒', sentence: 'I sit down and take out my pencil case' },
        { word: 'pencil case', action: '關上鉛筆盒', sentence: 'I sit down and take out my pencil case', hint: '點原子筆、尺或橡皮擦，聽聽看它們的英文。' }
    ] },
    { story: 'football', id: 'goal', zh: '球門和球', phases: [
        { word: 'kick', action: '射門', sentence: 'This time, I kick it' },
        { word: 'score a goal', action: '再踢一次', sentence: 'Leo jumps', hint: '點球網，聽聽看它的英文。' }
    ] },
    { story: 'football', id: 'gloves', zh: '守門員手套', phases: [
        { word: 'glove', action: '接住球', sentence: 'He puts on his gloves' },
        { word: 'goalkeeper', action: '放開球', sentence: 'My friend Leo wants to play' }
    ] },
    { story: 'laps', id: 'trainers', zh: '運動鞋', phases: [
        { word: 'trainers', action: '綁好鞋帶', sentence: 'We wear our trainers', hint: '點鞋帶，聽聽看它的英文。' },
        { word: 'shoelace', action: '解開鞋帶', sentence: 'We wear our trainers' }
    ] },
    { story: 'laps', id: 'track', zh: '跑道', phases: [
        { word: 'starting line', action: '跑一圈', sentence: 'We stand at the starting line', hint: '點長椅，聽聽看它的英文。' },
        { word: 'finish line', action: '回到起跑線', sentence: 'I can see the finish line' }
    ] },
    { story: 'clean', id: 'broom', zh: '掃把和畚箕', phases: [
        { word: 'broom', action: '掃地', sentence: 'I take a broom and sweep', hint: '點畚箕或垃圾，聽聽看它們的英文。' },
        { word: 'sweep', action: '再掃一次', sentence: 'I take a broom and sweep' }
    ] },
    { story: 'clean', id: 'shelf', zh: '書架', phases: [
        { word: 'bookshelf', action: '拿一本書', sentence: 'There are many bookshelves' },
        { word: 'cover', action: '把書放回去', sentence: 'I sit down at a table and look at the cover' }
    ] },
    { story: 'pack', id: 'drawer', zh: '抽屜', phases: [
        { word: 'drawer', action: '打開抽屜', sentence: 'I look inside my drawer', hint: '點手錶，聽聽看它的英文。' },
        { word: 'empty', action: '關上抽屜', sentence: 'I look inside my drawer' }
    ] },
    { story: 'pack', id: 'cap', zh: '帽子', phases: [
        { word: 'cap', action: '撿起帽子', sentence: 'But where is my cap', hint: '點椅子，聽聽看它的英文。' },
        { word: 'hat', action: '放回椅子下面', sentence: 'It is my favourite hat' }
    ] },
    { story: 'shop-date', id: 'fridge', zh: '冰箱', phases: [
        { word: 'fridge', action: '打開冰箱', sentence: 'First, we need milk' },
        { word: 'milk', action: '關上冰箱', sentence: 'There are two bottles of milk', hint: '點瓶子、豆漿或優酪乳，聽聽看它們的英文。' }
    ] },
    { story: 'shop-date', id: 'dates', zh: '有效日期', phases: [
        { word: 'expiry date', action: '選放得比較久的', sentence: 'One bottle says the fifth of March', hint: '兩瓶牛奶的日期不一樣，哪一瓶可以放比較久？' },
        { word: 'choose', action: '放回去', sentence: 'I choose the tenth' }
    ] },
    { story: 'shop-pay', id: 'purse', zh: '錢包和硬幣', phases: [
        { word: 'purse', action: '打開錢包', sentence: 'Today I pay in cash' },
        { word: 'count', action: '關上錢包', sentence: 'I count the coins', hint: '數數看：三個十元和一個五元，一共多少錢？' }
    ] },
    { story: 'shop-pay', id: 'shopbag', zh: '購物袋', phases: [
        { word: 'shopping bag', action: '把東西放進去', sentence: 'We don', hint: '點牛奶或豆漿，聽聽看它們的英文。' },
        { word: 'shopping bag', action: '拿出來', sentence: 'We don' }
    ] },
    { story: 'shop-food', id: 'microwave', zh: '微波爐', phases: [
        { word: 'microwave meal', action: '放進去加熱', sentence: 'Dad chooses a microwave meal' },
        { word: 'microwave', action: '拿出來', sentence: 'The shop assistant puts it in the microwave' }
    ] },
    { story: 'shop-food', id: 'icecream', zh: '冰淇淋', phases: [
        { word: 'ice cream', action: '等一下看看', sentence: 'I want an ice cream', hint: '點草莓，聽聽看它的英文。' },
        { word: 'melt', action: '換一支新的', sentence: 'I peel my tea egg' }
    ] }
];

const hasStageThings = storyId => STAGE_THINGS.some(({ story }) => story === storyId);

// Finds the panel and the line of the stories for each phase.
function findStageLine({ sentence }) {
    for (const story of ROUTINE_STORIES) {
        for (const panel of story.panels) {
            const line = panel.lines.find(([english]) => getRoutineLineText(english).startsWith(sentence));
            if (line) return { panel, line };
        }
    }
    throw new Error(`No story has a sentence that starts with "${sentence}"`);
}

const STAGE_CSS = `
      .stage { height: min(96vw, 52vh, 460px); min-height: 210px; position: relative; border: 3px solid #2b2a28; border-radius: 14px; overflow: hidden; background: #dff0f6; display: grid; place-items: center; }
      .stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; cursor: grab; }
      .stage button { width: 100%; height: 100%; padding: 0; border: 0; border-radius: 0; background: none; }
      .stage .comic { height: 100%; border: 0; border-radius: 0; object-fit: contain; }`;

function createRoutineStage({ el, button, render, comic, lineView, turnNote, showWord }) {
    const host = el('.stage');
    let stage = null;
    let isOpen = false;
    let isFlat = false; // no 3D on this device: the comics take its place
    let things = []; // of the story that is open
    let at = 0;
    let phase = 0;

    const getPhase = () => things[at].phases[phase];

    async function open(storyId) {
        things = STAGE_THINGS.filter(({ story }) => story === storyId);
        const mine = things;
        Object.assign(host, { textContent: '小舞台準備中…' });
        [isOpen, isFlat, at, phase] = [true, false, 0, 0];
        render();
        window.scrollTo(0, 0);
        try {
            const [{ createStage }, set] = await Promise.all(['stage3d', `stage3d-${getThingsFile(storyId)}`].map(name => import(`./${name}.js?v=${STAGE_VERSION}`)));
            if (!isOpen || stage || things !== mine) return; // closed, or another story was opened
            stage = createStage(host, { things: set.THINGS, onTap, onLost: showFlat });
            stage.show(things[at].id, phase);
        } catch (error) {
            console.warn('The 3D stage cannot be shown:', error);
            if (isOpen && things === mine) showFlat();
        }
    }

    function close() {
        isOpen = false;
        stage?.close();
        stage = null;
    }

    function showFlat() {
        stage?.close();
        stage = null;
        isFlat = true;
        render();
    }

    function change(nextAt, nextPhase) {
        [at, phase] = [nextAt, nextPhase];
        stage?.show(things[at].id, phase);
    }

    // A thing inside the open bag only says its word. Any other tap changes the thing.
    function onTap(word) {
        if (word && word !== getPhase().word) {
            showWord(word);
            return;
        }
        change(at, 1 - phase);
        showWord(getPhase().word);
    }

    function view() {
        const { hint } = getPhase();
        const action = isFlat ? '下一句' : getPhase().action;
        const { panel, line } = findStageLine(getPhase());
        markRoutineWordsSeen(listPanelWords({ lines: [line] }));
        if (isFlat) host.replaceChildren(el('button', { type: 'button', 'aria-label': action, onclick: () => onTap('') }, comic(panel)));
        return el('section.card', {},
            el(things.length === 2 ? '.filters.two' : '.filters.three', { role: 'group', 'aria-label': '選一個東西' }, things.map(({ id, zh, phases }, i) =>
                el('button', { type: 'button', 'aria-pressed': String(i === at), 'data-thing': id, onclick: () => { change(i, 0); showWord(phases[0].word); } }, zh))),
            el('.panel.grid', {},
                host,
                el('.text', {},
                    el('p.soft', {}, isFlat ? '這台裝置不能顯示 3D，所以改看圖片。點圖片也可以。' : '左右拖可以轉，點一下會動。'),
                    button(action, () => onTap(''), 'primary'),
                    hint && el('p', {}, hint),
                    lineView(line), turnNote())));
    }

    return { open, close, view, isOpen: () => isOpen };
}
