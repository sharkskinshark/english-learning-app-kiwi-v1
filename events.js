// The holidays: when they are and which words belong to them. The words themselves are in
// vocab.json, either in a Cambridge level or, if no level has them, under "holidays".
// index.html also uses the dates for the holiday intro animations.
// title is the formal English name. A solemn day is for remembering: it has no marquee,
// no challenges and no holiday score, and its page is plain.
// A challenge counts the holiday's words that were answered right ('words'), the days
// ('days') or days in a row ('streak') with a finished round of it, or those rounds
// ('rounds'). awards.js does the counting. Saved progress uses the ids, so keep them.
const EVENTS = {
    newyear: {
        name: '新年', emoji: '🎉', period: { start: '12-26', end: '01-05' },
        words: ['firework', 'resolution', 'champagne', 'midnight', 'toast', 'countdown', 'celebration', 'confetti',
            'party', 'calendar', 'wish', 'goal', 'fresh', 'beginning', 'sparkler'],
        challenges: [
            { id: 'new_year_master', emoji: '🎆', name: '新年大師', title: 'New Year Master', kind: 'words' },
            { id: 'resolution_keeper', emoji: '🥂', name: '說到做到', title: 'Resolution Keeper', kind: 'days', goal: 5 },
            { id: 'midnight_champion', emoji: '🕛', name: '午夜冠軍', title: 'Midnight Champion', kind: 'rounds', goal: 12 }
        ]
    },
    chinesenewyear: {
        name: '農曆新年', title: 'Lunar New Year', emoji: '🧧', // on another date every year, see getHolidayPeriod
        words: ['lantern', 'dragon', 'dumpling', 'red envelope', 'lucky', 'zodiac', 'firecracker', 'reunion',
            'prosperity', 'fortune', 'ancestor', 'temple', 'blessing', 'tradition', 'festival'],
        challenges: [
            { id: 'dragon_dancer', emoji: '🐉', name: '舞龍高手', title: 'Dragon Dancer', kind: 'words' },
            { id: 'lantern_master', emoji: '🏮', name: '燈籠大師', title: 'Lantern Master', kind: 'days', goal: 7 },
            { id: 'fortune_keeper', emoji: '🧧', name: '福氣守護者', title: 'Fortune Keeper', kind: 'rounds', goal: 15 }
        ]
    },
    peacememorial: {
        name: '和平紀念日', title: 'Peace Memorial Day', emoji: '🕊️', period: { start: '02-22', end: '02-28' }, solemn: true,
        words: ['peace', 'remember', 'history', 'monument', 'museum', 'respect', 'truth', 'sorry', 'listen', 'family', 'hope',
            'democracy', 'vote', 'freedom', 'tolerance', 'president', 'love', 'Taiwan', 'together'],
        challenges: []
    },
    spring: {
        name: '春天', emoji: '🌸', period: { start: '03-20', end: '03-31' },
        words: ['flower', 'butterfly', 'rain', 'garden', 'rainbow'],
        challenges: [
            { id: 'spring_bloom', emoji: '🌸', name: '春天綻放', title: 'Spring Bloom', kind: 'words' },
            { id: 'nature_friend', emoji: '🌺', name: '大自然的朋友', title: 'Nature Friend', kind: 'streak', goal: 3 }
        ]
    },
    easter: {
        name: '復活節', emoji: '🐰', // on another date every year, see getHolidayPeriod
        words: ['egg', 'bunny', 'basket', 'chick', 'flower', 'chocolate'],
        challenges: [
            { id: 'egg_hunter', emoji: '🥚', name: '彩蛋獵人', title: 'Egg Hunter', kind: 'words' },
            { id: 'easter_streak', emoji: '🐰', name: '復活節的快樂', title: 'Easter Joy', kind: 'streak', goal: 3 }
        ]
    },
    summer: {
        name: '夏天', emoji: '☀️', period: { start: '06-15', end: '07-15' },
        words: ['beach', 'swim', 'ice cream', 'sunscreen', 'sandcastle', 'sunglasses'],
        challenges: [
            { id: 'summer_fun', emoji: '☀️', name: '夏天專家', title: 'Summer Expert', kind: 'words' },
            { id: 'beach_day', emoji: '🏖️', name: '海灘日', title: 'Beach Day', kind: 'rounds', goal: 5 }
        ]
    },
    backToSchool: {
        name: '開學', emoji: '📚', period: { start: '08-15', end: '09-09' },
        words: ['backpack', 'pencil', 'notebook', 'teacher', 'classroom', 'student'],
        challenges: [
            { id: 'school_ready', emoji: '📚', name: '準備開學', title: 'School Ready', kind: 'words' },
            { id: 'eager_student', emoji: '🎓', name: '認真的學生', title: 'Eager Student', kind: 'days', goal: 4 }
        ]
    },
    birthday: {
        name: '生日', emoji: '🎂', period: { start: '09-10', end: '09-10' },
        words: ['cake', 'candle', 'gift', 'party', 'balloon', 'wish', 'friend', 'surprise'],
        challenges: [
            { id: 'birthday_celebration', emoji: '🎂', name: '生日之星', title: 'Birthday Star', kind: 'words' },
            { id: 'birthday_wishes', emoji: '🌟', name: '許願大師', title: 'Wish Master', kind: 'rounds', goal: 3 }
        ]
    },
    nationalday: {
        name: '國慶日', title: 'National Day', emoji: '🎊', period: { start: '10-01', end: '10-10' },
        words: ['Taiwan', 'National Day', 'flag', 'country', 'island', 'holiday', 'celebrate', 'ceremony', 'anthem', 'president',
            'plane', 'helicopter', 'fighter jet', 'sky', 'marching band', 'performance', 'dance', 'parade', 'guest', 'overseas',
            'firework', 'night market', 'culture', 'proud'],
        challenges: [
            { id: 'flag_bearer', emoji: '🚩', name: '國慶小旗手', title: 'Flag Bearer', kind: 'words' },
            { id: 'island_explorer', emoji: '🏝️', name: '寶島探險家', title: 'Island Explorer', kind: 'days', goal: 3 }
        ]
    },
    halloween: {
        name: '萬聖節', emoji: '🎃', period: { start: '10-25', end: '10-31' },
        words: ['pumpkin', 'ghost', 'witch', 'candy', 'costume'],
        challenges: [
            { id: 'halloween_master', emoji: '🎃', name: '萬聖節大師', title: 'Halloween Master', kind: 'words' },
            { id: 'trick_or_treat', emoji: '🍬', name: '不給糖就搗蛋', title: 'Trick or Treat', kind: 'rounds', goal: 3 }
        ]
    },
    thanksgiving: {
        name: '感恩節', emoji: '🦃', period: { start: '11-20', end: '11-30' },
        words: ['turkey', 'pie', 'family', 'grateful', 'feast'],
        challenges: [
            { id: 'thanksgiving_master', emoji: '🦃', name: '感恩節大師', title: 'Thanksgiving Master', kind: 'words' },
            { id: 'grateful_learner', emoji: '🥧', name: '感恩的學習者', title: 'Grateful Learner', kind: 'rounds', goal: 3 }
        ]
    },
    christmas: {
        name: '聖誕節', emoji: '🎄', period: { start: '12-15', end: '12-25' },
        words: ['snow', 'Santa', 'gift', 'tree', 'star', 'reindeer', 'sleigh', 'cookie', 'stocking', 'bell',
            'wreath', 'mistletoe', 'ornament', 'chimney', 'carols'],
        challenges: [
            { id: 'santa_helper', emoji: '🎄', name: '聖誕小幫手', title: "Santa's Helper", kind: 'words' },
            { id: 'christmas_spirit', emoji: '🎅', name: '聖誕氣氛', title: 'Christmas Spirit', kind: 'days', goal: 5 },
            { id: 'christmas_eve_master', emoji: '🎁', name: '平安夜大師', title: 'Christmas Eve Master', kind: 'rounds', goal: 10 }
        ]
    }
};

// Easter Sunday of the Western churches (the anonymous Gregorian algorithm).
function getEasterSunday(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return getLocalDateKey(new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1));
}

// { start, end } as 'MM-DD'. A period may run into the next year.
function getHolidayPeriod(holidayId, year) {
    if (holidayId === 'chinesenewyear') {
        const newYear = getLunarNewYear(year);
        if (!newYear) return { start: '01-15', end: '02-15' };
        return { start: addDays(newYear, -LUNAR_SEASON_DAYS).slice(5), end: addDays(newYear, LUNAR_SEASON_DAYS).slice(5) };
    }
    if (holidayId !== 'easter') return EVENTS[holidayId].period;
    const sunday = getEasterSunday(year);
    return { start: addDays(sunday, -13).slice(5), end: addDays(sunday, 1).slice(5) };
}

function isHolidayActive(holidayId, today = getLocalDateKey()) {
    const { start, end } = getHolidayPeriod(holidayId, Number(today.slice(0, 4)));
    const day = today.slice(5);
    return start <= end ? day >= start && day <= end : day >= start || day <= end;
}

// Solemn days come first. On the day itself (the last of the period) no marquee runs at all.
function listActiveHolidays(today = getLocalDateKey()) {
    return Object.keys(EVENTS).filter(id => isHolidayActive(id, today)).sort((a, b) => !!EVENTS[b].solemn - !!EVENTS[a].solemn);
}

function isMemorialDay(today = getLocalDateKey()) {
    return Object.values(EVENTS).some(({ solemn, period }) => solemn && period.end === today.slice(5));
}
