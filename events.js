// The holidays: when they are and which words belong to them. The words themselves are in
// vocab.json, either in a Cambridge level or, if no level has them, under "holidays".
// index.html also uses the dates for the holiday intro animations.
const EVENTS = {
    newyear: {
        name: '新年', emoji: '🎉', period: { start: '12-26', end: '01-05' },
        words: ['firework', 'resolution', 'champagne', 'midnight', 'toast', 'countdown', 'celebration', 'confetti',
            'party', 'calendar', 'wish', 'goal', 'fresh', 'beginning', 'sparkler']
    },
    chinesenewyear: {
        name: '農曆新年', emoji: '🧧', period: { start: '01-15', end: '02-15' },
        words: ['lantern', 'dragon', 'dumpling', 'red envelope', 'lucky', 'zodiac', 'firecracker', 'reunion',
            'prosperity', 'fortune', 'ancestor', 'temple', 'blessing', 'tradition', 'festival']
    },
    spring: {
        name: '春天', emoji: '🌸', period: { start: '03-20', end: '03-31' },
        words: ['flower', 'butterfly', 'rain', 'garden', 'rainbow']
    },
    easter: {
        name: '復活節', emoji: '🐰', // on another date every year, see getHolidayPeriod
        words: ['egg', 'bunny', 'basket', 'chick', 'flower', 'chocolate']
    },
    summer: {
        name: '夏天', emoji: '☀️', period: { start: '06-15', end: '07-15' },
        words: ['beach', 'swim', 'ice cream', 'sunscreen', 'sandcastle', 'sunglasses']
    },
    backToSchool: {
        name: '開學', emoji: '📚', period: { start: '08-15', end: '09-09' },
        words: ['backpack', 'pencil', 'notebook', 'teacher', 'classroom', 'student']
    },
    birthday: {
        name: '生日', emoji: '🎂', period: { start: '09-10', end: '09-10' },
        words: ['cake', 'candle', 'gift', 'party', 'balloon', 'wish', 'friend', 'surprise']
    },
    halloween: {
        name: '萬聖節', emoji: '🎃', period: { start: '10-25', end: '10-31' },
        words: ['pumpkin', 'ghost', 'witch', 'candy', 'costume']
    },
    thanksgiving: {
        name: '感恩節', emoji: '🦃', period: { start: '11-20', end: '11-30' },
        words: ['turkey', 'pie', 'family', 'grateful', 'feast']
    },
    christmas: {
        name: '聖誕節', emoji: '🎄', period: { start: '12-15', end: '12-25' },
        words: ['snow', 'Santa', 'gift', 'tree', 'star', 'reindeer', 'sleigh', 'cookie', 'stocking', 'bell',
            'wreath', 'mistletoe', 'ornament', 'chimney', 'carols']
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
    if (holidayId !== 'easter') return EVENTS[holidayId].period;
    const sunday = getEasterSunday(year);
    return { start: addDays(sunday, -13).slice(5), end: addDays(sunday, 1).slice(5) };
}

function isHolidayActive(holidayId, today = getLocalDateKey()) {
    const { start, end } = getHolidayPeriod(holidayId, Number(today.slice(0, 4)));
    const day = today.slice(5);
    return start <= end ? day >= start && day <= end : day >= start || day <= end;
}
