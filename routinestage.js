// The 3D stage page of 日常生活: things of a story to turn round and to tap.
// stage3d.js draws them, and it is downloaded only when this page is opened.
const STAGE_FILE = './stage3d.js?v=20261227-stage-v4';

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
        Object.assign(host, { textContent: '小舞台準備中…' });
        [isOpen, isFlat, at, phase] = [true, false, 0, 0];
        render();
        window.scrollTo(0, 0);
        try {
            const { createStage } = await import(STAGE_FILE);
            if (!isOpen || stage) return;
            stage = createStage(host, { onTap, onLost: showFlat });
            stage.show(things[at].id, phase);
        } catch (error) {
            console.warn('The 3D stage cannot be shown:', error);
            if (isOpen) showFlat();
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
