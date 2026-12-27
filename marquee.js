// The strip that runs across 今天 and the holiday page during a holiday, in its own colours.
// today.js puts MARQUEE_CSS into its shadow root.
// seconds: one pass. colors: border, background, text.
const MARQUEE_THEMES = {
    newyear: {
        seconds: 12, colors: ['#9ca7ff', 'linear-gradient(110deg, #e5e8ff, #f1f5ff 44%, #e5f6ff)', '#2e388b'], floating: ['🎆', '🎇', '✨', '🎊'],
        items: [['🎆', 'Firework Show'], ['🥂', 'Midnight Toast'], ['🕛', 'Countdown'], ['🎊', 'Confetti Burst'], ['✨', 'Fresh Beginning'], ['🎯', 'New Goals']]
    },
    chinesenewyear: {
        seconds: 14, colors: ['#da8e2b', 'linear-gradient(110deg, #88141e, #aa232b 42%, #b23a26)', '#ffe2a6'], floating: ['🏮', '🧧', '✨', '🧨'],
        items: [['🏮', 'Lantern Glow'], ['🐉', 'Dragon Dance'], ['🧧', 'Red Envelope'], ['🥟', 'Dumpling Joy'], ['🧨', 'Firecracker Pop'], ['🍀', 'Lucky Start']]
    },
    spring: {
        seconds: 16, colors: ['#e39dc8', 'linear-gradient(110deg, #fff0f8, #f0ffef 45%, #e6f5ff)', '#8a2f66'], floating: ['🌸', '🦋', '🌿', '✨'],
        items: [['🌸', 'Bloom Season'], ['🦋', 'Butterfly Dance'], ['🌧️', 'Gentle Rain'], ['🌈', 'Rainbow Glow'], ['🌺', 'Garden Walk'], ['🌱', 'Fresh Start']]
    },
    easter: {
        seconds: 16, colors: ['#efc978', 'linear-gradient(110deg, #fff4d6, #f1ffec 40%, #edf4ff 70%, #fff0f6)', '#5d3f0b'], floating: ['🥚', '🐣', '🌸', '✨'],
        items: [['🥚', 'Egg Hunt'], ['🐰', 'Bunny Parade'], ['🌷', 'Spring Bloom'], ['🐣', 'Chick Surprise'], ['🍫', 'Chocolate Time'], ['🧺', 'Basket Joy']]
    },
    summer: {
        seconds: 14, colors: ['#f5b144', 'linear-gradient(110deg, #ffefb3, #c0f1ff 45%, #b8e5ff)', '#0d4e75'], floating: ['☀️', '🌊', '🏖️', '✨'],
        items: [['☀️', 'Sunshine Vibes'], ['🏖️', 'Beach Adventure'], ['🍦', 'Ice Cream Break'], ['🏊', 'Swim Time'], ['🕶️', 'Cool Shades'], ['🏰', 'Sandcastle Fun']]
    },
    backToSchool: {
        seconds: 15, colors: ['#88a7e0', 'linear-gradient(110deg, #e9f1ff, #f7faff 50%, #edf6ff)', '#254b89'], floating: ['✏️', '📘', '📚', '⭐'],
        items: [['🎒', 'Ready to Learn'], ['✏️', 'Pencil Power'], ['📓', 'Notebook Notes'], ['🏫', 'Classroom Time'], ['👩‍🏫', 'Teacher Tips'], ['🎓', 'Study Goals']]
    },
    birthday: {
        seconds: 15, colors: ['#d79de0', 'linear-gradient(110deg, #fff0fb, #edf6ff 46%, #fff2e2)', '#74308b'], floating: ['🎈', '✨', '🎉', '⭐'],
        items: [['🎂', 'Cake Time'], ['🎈', 'Balloon Party'], ['🎁', 'Gift Surprise'], ['⭐', 'Wish Moment'], ['🎉', 'Celebrate'], ['🕯️', 'Blow the Candles']]
    },
    nationalday: {
        seconds: 14, colors: ['#d9707a', 'linear-gradient(110deg, #ffe9ea, #ffffff 48%, #e6f0ff)', '#8c1d2b'], floating: ['✈️', '🚁', '🎆', '✨'],
        items: [['✈️', 'Planes in the Sky'], ['🚁', 'Helicopters'], ['🥁', 'Marching Band'], ['💃', 'Big Parade'], ['🧋', 'Bubble Tea'], ['🎆', 'Fireworks at Night']]
    },
    halloween: {
        seconds: 13, colors: ['#bf6f00', 'linear-gradient(110deg, #342043, #4a2e5f 40%, #894512)', '#ffd592'], floating: ['🎃', '🦇', '👻', '✨'],
        items: [['🎃', 'Pumpkin Parade'], ['👻', 'Ghostly Giggles'], ['🧙‍♀️', 'Witchy Magic'], ['🍬', 'Candy Rush'], ['🦇', 'Night Flight'], ['🌙', 'Spooky Night']]
    },
    thanksgiving: {
        seconds: 17, colors: ['#cc9452', 'linear-gradient(110deg, #ffefdc, #fff5e8 48%, #ffe9cc)', '#7a4a1d'], floating: ['🍁', '✨', '🦃', '🥧'],
        items: [['🦃', 'Turkey Feast'], ['🥧', 'Pie Delight'], ['🍽️', 'Family Dinner'], ['🙏', 'Give Thanks'], ['🍁', 'Autumn Warmth'], ['👨‍👩‍👧‍👦', 'Together Time']]
    },
    christmas: {
        seconds: 18, colors: ['#7db79e', 'linear-gradient(110deg, #eafff2, #f4fbff 45%, #fff0f4)', '#1d5b43'], floating: ['❄️', '✨', '🎄', '🔔'],
        items: [['🎄', 'Holiday Cheer'], ['🎅', 'Santa Express'], ['🎁', 'Gift Time'], ['❄️', 'Snow Sparkle'], ['🔔', 'Jingle Bells'], ['🦌', 'Reindeer Run']]
    }
};
const MARQUEE_FLOATING = 8;

const MARQUEE_CSS = `
      .marquee { position: relative; overflow: hidden; min-width: 0; border: 1px solid; border-radius: 24px; font-weight: 700; }
      .marquee-track { position: relative; display: flex; -webkit-mask-image: linear-gradient(to right, transparent, #000 32px, #000 calc(100% - 32px), transparent);
        mask-image: linear-gradient(to right, transparent, #000 32px, #000 calc(100% - 32px), transparent); }
      .marquee-run { flex: 0 0 auto; min-width: 100%; display: flex; justify-content: space-around; animation: marquee-run var(--seconds) linear infinite; }
      .marquee-run > span { padding: 9px 10px; white-space: nowrap; }
      .marquee-run i { display: inline-block; font-style: normal; font-size: 18px; animation: marquee-hop 1.9s ease-in-out infinite; }
      .marquee-run > :nth-child(even) i { animation-name: marquee-swing; }
      .floating { position: absolute; top: 100%; font-size: 15px; opacity: 0; animation: marquee-float linear infinite; }
      @keyframes marquee-run { to { transform: translateX(-100%); } }
      @keyframes marquee-hop { 50% { transform: translateY(-4px) scale(1.08); } }
      @keyframes marquee-swing { 30% { transform: rotate(-10deg); } 60% { transform: rotate(10deg); } }
      @keyframes marquee-float { 15% { opacity: .3; } 80% { opacity: .3; } 100% { transform: translate(var(--drift), -72px); opacity: 0; } }
      @media (prefers-reduced-motion: reduce) {
        .marquee-run, .marquee-run i { animation: none; }
        .marquee-run { flex: 1; flex-wrap: wrap; min-width: 0; }
        .marquee-run + .marquee-run, .floating { display: none; }
      }`;

// Decoration, so screen readers skip it. hiddenWords: words that the child may be asked to
// spell in a moment. Where a label contains one, only its picture runs along.
function holidayMarquee(el, id, hiddenWords = []) {
    const { seconds, colors: [border, background, color], floating, items } = MARQUEE_THEMES[id];
    const isHidden = label => hiddenWords.some(word => label.toLowerCase().includes(word.toLowerCase()));
    const run = () => el('.marquee-run', {}, items.map(([emoji, label]) => el('span', {}, el('i', {}, emoji), !isHidden(label) && ` ${label}`)));
    return el('.marquee', { 'aria-hidden': 'true', lang: 'en', style: `--seconds: ${seconds}s; border-color: ${border}; background: ${background}; color: ${color}` },
        // Spread evenly over the strip and over time, without a pattern that shows.
        Array.from({ length: MARQUEE_FLOATING }, (_, i) => el('span.floating', {
            style: `left: ${(i * 37 + 4) % 97}%; --drift: ${(i * 17) % 41 - 20}px; animation-duration: ${7 + (i * 5) % 6}s; animation-delay: -${(i * 23) % 12}s`
        }, floating[i % floating.length])),
        el('.marquee-track', {}, run(), run()));
}
