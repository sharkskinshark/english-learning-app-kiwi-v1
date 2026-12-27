// The lunar calendar: when Lunar New Year is, whose zodiac year it is, and the words of that animal.
// The dates are a checked table. The Chinese calendar that is built into browsers is not used,
// because some versions of it are a day off (2027-02-07 instead of 2027-02-06).
// Checked against the Hong Kong Observatory: https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T2027c.txt
const LUNAR_NEW_YEAR_DAYS = {
    2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23', 2032: '02-11',
    2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28', 2037: '02-15', 2038: '02-04', 2039: '01-24',
    2040: '02-12', 2041: '02-01', 2042: '01-22', 2043: '02-10', 2044: '01-30', 2045: '02-17', 2046: '02-06'
};
const LUNAR_SEASON_DAYS = 14; // before New Year's Day, and from there to the Lantern Festival

const ZODIAC_TOPIC = 'zodiac';
// In the order of the years: year % 12 is 0 for the monkey.
const ZODIAC = [
    { name: '猴', title: 'Monkey', emoji: '🐒', words: ['monkey', 'banana', 'tree', 'jungle', 'climb'] },
    { name: '雞', title: 'Rooster', emoji: '🐓', words: ['rooster', 'chicken', 'egg', 'wing', 'morning'] },
    { name: '狗', title: 'Dog', emoji: '🐕', words: ['dog', 'puppy', 'friend', 'run', 'tail'] },
    { name: '豬', title: 'Pig', emoji: '🐖', words: ['pig', 'pink', 'farm', 'mud', 'sleep'] },
    { name: '鼠', title: 'Rat', emoji: '🐀', words: ['rat', 'mouse', 'tail', 'cheese', 'night'] },
    { name: '牛', title: 'Ox', emoji: '🐂', words: ['ox', 'cow', 'horn', 'field', 'grass'] },
    { name: '虎', title: 'Tiger', emoji: '🐅', words: ['tiger', 'stripe', 'jungle', 'cave', 'brave'] },
    { name: '兔', title: 'Rabbit', emoji: '🐇', words: ['rabbit', 'ear', 'carrot', 'hop', 'fast'] },
    { name: '龍', title: 'Dragon', emoji: '🐉', words: ['dragon', 'cloud', 'fly', 'river', 'tail'] },
    { name: '蛇', title: 'Snake', emoji: '🐍', words: ['snake', 'long', 'grass', 'egg', 'forest'] },
    { name: '馬', title: 'Horse', emoji: '🐎', words: ['horse', 'ride', 'run', 'fast', 'tail'] },
    { name: '羊', title: 'Goat', emoji: '🐐', words: ['goat', 'sheep', 'lamb', 'wool', 'horn', 'grass', 'hill'] }
];

function getLunarNewYear(year) {
    return LUNAR_NEW_YEAR_DAYS[year] ? `${year}-${LUNAR_NEW_YEAR_DAYS[year]}` : '';
}

// The zodiac year to show: the one that is running, or in the two weeks before New Year's Day
// the one that is coming. The animal changes on New Year's Day, not on January 1.
// null in a year that is not in the table.
function getShownZodiac(today = getLocalDateKey()) {
    const calendarYear = Number(today.slice(0, 4));
    const newYear = getLunarNewYear(calendarYear);
    if (!newYear) return null;
    const isComing = today < newYear && today >= addDays(newYear, -LUNAR_SEASON_DAYS);
    const year = today >= newYear || isComing ? calendarYear : calendarYear - 1;
    return { ...ZODIAC[year % 12], year, start: getLunarNewYear(year), isComing };
}
