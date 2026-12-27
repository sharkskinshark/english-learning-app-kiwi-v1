// Prints what 動詞變化 plays, as JSON: { words: [...], sentences: [...] }.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const read = file => fs.readFileSync(path.join(__dirname, '../..', file), 'utf8');
vm.runInThisContext(`${read('verbs.js')}\n${read('verbteach.js')}
${read('verbstories.js')}
globalThis.list = {
    words: [...new Set([...VERB_STAGES.flatMap(({ rules }) => rules).flatMap(rule => listVerbsOfRule(rule).map(base => makeVerbQuestion(base, rule).answer)), ...listClassroomWords()])],
    sentences: [...new Set([...listVerbSentences(), ...VERB_STORIES.flatMap(listStorySentences)])]
};`);
console.log(JSON.stringify(globalThis.list));
