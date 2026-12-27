// Prints every sentence that 讀一讀 on the holiday pages can play, as a JSON list: also the
// Lunar New Year sentences of all the years in the table.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = file => fs.readFileSync(path.join(__dirname, '../..', file), 'utf8');
vm.runInThisContext(`${read('zodiac.js')}\n${read('holidaystories.js')}
const newYears = Object.keys(LUNAR_NEW_YEAR_DAYS).map(getLunarNewYear);
// addDays of the app is in another file. The year before the table starts is not shown.
globalThis.addDays = (day, count) => new Date(Date.parse(day) + count * 86400000).toISOString().slice(0, 10);
const days = newYears.flatMap(day => [addDays(day, -1), day]);
globalThis.list = [...new Set(Object.values(HOLIDAY_STORIES).flatMap(story => days.map(day => story(day))).flatMap(({ en }) => splitSentences(en)))];`);
console.log(JSON.stringify(globalThis.list));
