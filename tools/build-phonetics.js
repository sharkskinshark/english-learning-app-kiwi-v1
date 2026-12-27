// Builds phonetics.js (KK symbols and letter-to-sound chunks) from the CMU
// Pronouncing Dictionary. Nothing is guessed from spelling: a word that the
// dictionary lacks must be listed in OVERRIDES, or it is reported and left out.
//
//   curl -o /tmp/cmudict.dict https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict
//   node tools/build-phonetics.js /tmp/cmudict.dict
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { OVERRIDES, SPLITS, WEAK_I } = require('./phonetics-overrides.js');
const { listRoutineWords } = require('./routines/list.js');

const KK = {
  AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', EH: 'ɛ', ER: 'ɝ', EY: 'e',
  IH: 'ɪ', IY: 'i', OW: 'o', OY: 'ɔɪ', UH: 'ʊ', UW: 'u',
  B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'g', HH: 'h', JH: 'dʒ', K: 'k', L: 'l',
  M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v',
  W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ'
};

// Every sound a letter group may stand for. '' means it is silent.
const GRAPHEMES = {
  a: ['AE', 'EY', 'AA', 'AO', 'AH', 'EH', 'IH', ''], ai: ['EY', 'EH', 'AH', 'IH'], aigh: ['EY'], ay: ['EY', 'EH', 'IY'],
  au: ['AO', 'AE', 'AA'], aw: ['AO'], augh: ['AO', 'AE F'], ar: ['AA R', 'AO R', 'ER'],
  air: ['EH R'], are: ['EH R', 'AA R'], aer: ['EH R'],
  b: ['B', ''], bb: ['B'], c: ['K', 'S', 'SH'], cc: ['K', 'K S'], ch: ['CH', 'K', 'SH'], ck: ['K'], ce: ['S'], ci: ['SH'],
  d: ['D', 'JH', ''], dd: ['D'], dge: ['JH'], ed: ['D', 'T'],
  e: ['EH', 'IY', 'AH', 'IH', 'EY', ''], ea: ['IY', 'EH', 'EY', 'IY AH'], ee: ['IY', 'IH'], ei: ['IY', 'EY'], eigh: ['EY', 'AY'],
  ew: ['UW', 'Y UW'], ey: ['IY', 'EY'], eau: ['Y UW'], er: ['ER'], ear: ['IH R', 'ER', 'EH R', 'AA R'], eer: ['IH R'],
  ere: ['IH R', 'EH R', 'ER'], eir: ['EH R'], eo: ['IY'],
  f: ['F', 'V'], ff: ['F'], g: ['G', 'JH', ''], gg: ['G'], gh: ['F', 'G', ''], gn: ['N'], ge: ['JH', 'ZH'], gu: ['G'], gue: ['G'],
  h: ['HH', ''], i: ['IH', 'AY', 'IY', 'AH', 'Y', ''], ie: ['IY', 'AY', 'EH'], iew: ['Y UW'], igh: ['AY'], ir: ['ER'], ire: ['AY ER', 'AY R'],
  j: ['JH'], k: ['K'], kn: ['N'], l: ['L', ''], ll: ['L'], le: ['~L'], el: ['~L'], al: ['AO', 'AA', '~L'], il: ['~L'], en: ['~N'], on: ['~N'], an: ['~N'], ul: ['~L'], in: ['~N'], ain: ['~N'], ine: ['~N'], m: ['M'], mm: ['M'], mb: ['M'], mn: ['M'],
  n: ['N', 'NG'], nn: ['N'], ng: ['NG', 'NG G'],
  o: ['AA', 'OW', 'AO', 'AH', 'UW', 'UH', 'IH', 'W AH', ''], oa: ['OW'], oe: ['OW', 'UW'], oi: ['OY'], oy: ['OY'], oo: ['UW', 'UH', 'AH'],
  ou: ['AW', 'AH', 'UW', 'OW', 'UH', 'AO'], ow: ['OW', 'AW'], or: ['AO R', 'ER'], ore: ['AO R'], oor: ['AO R', 'UH R'], our: ['AO R', 'AW R', 'ER'],
  oar: ['AO R'], ough: ['AO', 'AO F', 'AA F', 'OW', 'UW', 'AH F'], ould: ['UH D'],
  p: ['P', ''], pp: ['P'], ph: ['F'], qu: ['K W', 'K'], que: ['K'],
  r: ['R'], re: ['ER'], rr: ['R'], rh: ['R'], wr: ['R'], s: ['S', 'Z', 'SH', 'ZH', ''], ss: ['S', 'SH', 'Z'], sc: ['S'], sh: ['SH'], se: ['S', 'Z'], si: ['ZH', 'SH'], st: ['S'],
  t: ['T', 'CH', ''], tt: ['T'], tch: ['CH'], th: ['TH', 'DH'], ti: ['SH', 'CH'], tu: ['CH AH', 'CH'], ture: ['CH ER'], sure: ['ZH ER'],
  u: ['AH', 'UW', 'UH', 'Y UW', 'Y AH', 'IH', 'W', 'EH', ''], ue: ['UW', 'Y UW', ''], ui: ['UW', 'IH'], uy: ['AY'], ur: ['ER', 'UH R'], urr: ['ER'], orr: ['ER'], ure: ['ER', 'Y ER', 'UH R'],
  v: ['V'], ve: ['V'], w: ['W', ''], wh: ['W', 'HH'], x: ['K S', 'G Z', 'EH K S'], xc: ['K S'], y: ['Y', 'IY', 'AY', 'IH', 'AH'], yre: ['AY R'], z: ['Z'], zz: ['Z', 'T S'],
  "'": [''], '-': [''], '.': ['']
};

const ONSETS = new Set(('B CH D DH F G HH JH K L M N P R S SH T TH V W Y Z ' +
  'B-L B-R D-R D-W F-L F-R G-L G-R K-L K-R K-W P-L P-R S-K S-L S-M S-N S-P S-T S-W SH-R T-R T-W TH-R ' +
  'S-K-R S-K-W S-P-L S-P-R S-T-R B-Y F-Y HH-Y K-Y M-Y P-Y V-Y').split(' '));

// Sounds that KK writes as one syllabic consonant: apple ˋæpḷ, garden ˋgɑrdṇ.
const SYLLABIC_L = 'ḷ';
const SYLLABIC_N = 'ṇ';

const plain = phone => phone.replace(/\d/, '');
const isVowel = phone => /\d$/.test(phone);

function loadDictionary(file) {
  const dict = {};
  fs.readFileSync(file, 'utf8').split('\n').forEach((line) => {
    const [head, ...phones] = line.replace(/ #.*/, '').trim().split(/\s+/);
    if (head && !/\(\d\)$/.test(head)) dict[head] = phones;
  });
  return dict;
}

// CMU writes some r sounds differently from KK: camera (ER0 before a vowel is
// ə + r) and here (IY before r is ɪ).
function normalizePhones(phones) {
  return phones.flatMap((phone, i) => {
    const next = phones[i + 1] || '';
    if (phone === 'ER0' && isVowel(next)) return ['AH0', 'R'];
    if (/^IY[12]$/.test(phone) && next === 'R' && !isVowel(phones[i + 2] || '')) return [phone.replace('IY', 'IH')];
    return [phone];
  });
}

// Joins the weak vowel with a following l or n where KK has a syllabic consonant.
function markSyllabic(phones) {
  const out = [];
  for (let i = 0; i < phones.length; i++) {
    const [previous, next, after] = [phones[i - 1] || '', phones[i + 1], phones[i + 2]];
    const followsConsonant = previous && !isVowel(previous) && previous !== 'R';
    const isL = next === 'L' && followsConsonant && (!after || after === 'Z');
    const isN = next === 'N' && ['T', 'D', 'S', 'Z'].includes(previous) && phones[i - 2] !== 'N' && (!after || after === 'T');
    if (phones[i] === 'AH0' && (isL || isN)) {
      out.push(isL ? '~L' : '~N');
      i++;
    } else {
      out.push(phones[i]);
    }
  }
  return out;
}

// Cheapest way to cover all letters and all phones with known letter groups.
function align(word, phones) {
  const memo = new Map();
  const walk = (i, j) => {
    if (i === word.length) return j === phones.length ? { cost: 0, chunks: [] } : null;
    const key = i * 100 + j;
    if (memo.has(key)) return memo.get(key);
    let best = null;
    for (let len = 1; len <= 4 && i + len <= word.length; len++) {
      const letters = word.slice(i, i + len);
      (GRAPHEMES[letters] || []).forEach((option, rank) => {
        const sounds = option ? option.split(' ') : [];
        if (sounds.some((sound, k) => plain(phones[j + k] || '') !== sound)) return;
        const rest = walk(i + len, j + sounds.length);
        if (!rest) return;
        const cost = rest.cost + 1 + rank * 0.05 + (sounds.length ? 0 : 0.9);
        if (!best || cost < best.cost) {
          best = { cost, chunks: [{ letters, phones: phones.slice(j, j + sounds.length) }, ...rest.chunks] };
        }
      });
    }
    memo.set(key, best);
    return best;
  };
  return walk(0, 0)?.chunks || null;
}

function toKK(phone) {
  if (phone === '~L') return SYLLABIC_L;
  if (phone === '~N') return SYLLABIC_N;
  if (phone === 'AH0') return 'ə';
  if (phone === 'ER0') return 'ɚ';
  return KK[plain(phone)];
}

function wordToKK(phones) {
  const marks = {};
  const vowels = phones.map((phone, i) => (isVowel(phone) || phone[0] === '~' ? i : -1)).filter(i => i >= 0);
  if (vowels.length > 1) {
    vowels.forEach((at, n) => {
      const stress = phones[at].slice(-1);
      if (stress !== '1' && stress !== '2') return;
      let start = at;
      const floor = n ? vowels[n - 1] + 1 : 0;
      if (!n) start = 0;
      else while (start > floor && ONSETS.has(phones.slice(start - 1, at).join('-'))) start--;
      marks[start] = stress === '1' ? 'ˋ' : 'ˏ';
    });
  }
  return phones.map((phone, i) => (phone === '.' ? '' : (marks[i] || '') + toKK(phone))).join('');
}

function build(term, dict, problems) {
  const tokens = term.toLowerCase().split(' ');
  const parts = tokens.map((token) => {
    const phones = (OVERRIDES[token] || '').split(' ').filter(Boolean);
    let source = phones.length ? phones : dict[token];
    if (source && WEAK_I.includes(token)) {
      const last = source.lastIndexOf('AH0');
      source = source.map((phone, i) => (i === last ? 'IH0' : phone));
    }
    if (!source) { problems.push(`${term}: not in dictionary`); return null; }
    const spoken = normalizePhones(source);
    const sounds = markSyllabic(spoken.filter(phone => phone !== '.'));
    const chunks = SPLITS[token]
      ? SPLITS[token].split(' ').map((item) => {
        const [letters, group] = item.split(':');
        return { letters, phones: group ? group.split('+') : [] };
      })
      : align(token, sounds);
    if (!chunks) { problems.push(`${term}: cannot align ${sounds.join(' ')}`); return null; }
    if (chunks.flatMap(c => c.phones).join(' ') !== sounds.join(' ') || chunks.map(c => c.letters).join('') !== token) {
      problems.push(`${term}: split does not match`); return null;
    }
    return {
      kk: wordToKK(markSyllabic(spoken)),
      chunks: chunks.map(c => `${c.letters}:${c.phones.map(toKK).join('')}`).join(' ')
    };
  });
  if (parts.some(part => !part)) return null;
  return [parts.map(p => p.kk).join(' '), parts.map(p => p.chunks).join(' _ ')];
}

function main() {
  const dict = loadDictionary(process.argv[2]);
  const vocab = JSON.parse(fs.readFileSync(path.join(ROOT, 'vocab.json'), 'utf8'));
  const problems = [];
  const out = {};
  Object.values(vocab).forEach(level => Object.entries(level).forEach(([category, items]) => {
    if (category === 'names' || category === 'numbers') return;
    items.forEach(({ word }) => {
      const entry = build(word, dict, problems);
      if (entry) out[word] = entry;
    });
  }));

  // Words of 日常生活 that are in no word list.
  listRoutineWords().filter(word => !out[word]).forEach((word) => {
    const entry = build(word, dict, problems);
    if (entry) out[word] = entry;
  });

  const license = fs.readFileSync(path.join(__dirname, 'CMUDICT-LICENSE.txt'), 'utf8').trim();
  const lines = Object.entries(out).map(([word, entry]) => `  ${JSON.stringify(word)}: ${JSON.stringify(entry)}`);
  fs.writeFileSync(path.join(ROOT, 'phonetics.js'),
    '// Generated by tools/build-phonetics.js. Do not edit by hand.\n' +
    '// word: [American English in KK symbols, "letters:sound" groups; an empty sound is silent, _ is a space]\n' +
    `/* Pronunciations come from the CMU Pronouncing Dictionary.\n\n${license}\n*/\n` +
    `const WORD_PHONETICS = {\n${lines.join(',\n')}\n};\n`);
  console.log(`${Object.keys(out).length} words written`);
  problems.forEach(problem => console.log('PROBLEM', problem));
}

main();
