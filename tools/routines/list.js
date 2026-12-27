// The words and sentences of routinestories.js, for the other tools. Prints them as JSON:
//
//   node tools/routines/list.js
const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '../../routinestories.js'), 'utf8');
const { ROUTINE_STORIES, ROUTINE_WORDS, getRoutineLineText } = new Function(`${source}; return { ROUTINE_STORIES, ROUTINE_WORDS, getRoutineLineText };`)();

const listRoutineWords = () => Object.keys(ROUTINE_WORDS);
const listRoutineSentences = () => ROUTINE_STORIES.flatMap(story => story.panels.flatMap(panel => panel.lines.map(([line]) => getRoutineLineText(line))));

module.exports = { listRoutineWords, listRoutineSentences };
if (require.main === module) console.log(JSON.stringify({ words: listRoutineWords(), sentences: listRoutineSentences() }));
