// Hand-checked corrections to the CMU Pronouncing Dictionary data.
// Phones use CMU notation. '.' marks a syllable break for the stress mark, and
// stress 3 means "full vowel without a stress mark" (umbrella: ʌmˋbrɛlə).

// Words the dictionary lacks, homographs where its first entry is the wrong
// word, and places where KK dictionaries print another form.
const OVERRIDES = {
  // Not in the dictionary
  earache: 'IH1 R . EY2 K', 'stomach-ache': 'S T AH1 M AH0 K . EY2 K', toothache: 'T UW1 TH . EY2 K',
  funfair: 'F AH1 N F EH2 R', pyjamas: 'P AH0 JH AA1 M AH0 Z', yoghurt: 'Y OW1 G ER0 T',
  "chemist's": 'K EH1 M IH0 S T S', maths: 'M AE1 TH S', snowboarding: 'S N OW1 B AO2 R D IH0 NG',
  motorway: 'M OW1 T ER0 W EY2',
  // Homographs
  wind: 'W IH1 N D', live: 'L IH1 V', read: 'R IY1 D', close: 'K L OW1 Z',
  // Letters and abbreviations
  tv: 'T IY1 V IY1', cd: 'S IY1 D IY1', dvd: 'D IY1 V IY1 D IY1', 'a.m.': 'EY1 EH1 M', 't-shirt': 'T IY1 SH ER2 T',
  // KK form
  cough: 'K AO1 F', coffee: 'K AO1 F IY0', august: 'AO1 G AH0 S T', restaurant: 'R EH1 S T AH0 R AH0 N T',
  parrot: 'P AE1 R AH0 T', married: 'M AE1 R IY0 D', library: 'L AY1 . B R EH2 R IY0', every: 'EH1 V R IY0',
  correct: 'K AH0 R EH1 K T', subject: 'S AH1 B JH IH0 K T', costume: 'K AA1 S T UW0 M', sometimes: 'S AH1 M T AY2 M Z',
  upstairs: 'AH1 P S T EH1 R Z', umbrella: 'AH3 M B R EH1 L AH0', toothbrush: 'T UW1 TH B R AH2 SH',
  baseball: 'B EY1 S B AO2 L', enjoy: 'IH0 N JH OY1', crayon: 'K R EY1 AH0 N', vegetable: 'V EH1 JH AH0 T AH0 B AH0 L',
  chocolate: 'CH AA1 K AH0 L IH0 T', hospital: 'HH AA1 S P IH0 T AH0 L', moustache: 'M AH1 S T AE0 SH',
  octopus: 'AA1 K T AH0 P AH0 S', february: 'F EH1 B R UW0 EH2 R IY0', tomorrow: 'T AH0 M AO1 R OW0',
  kilometre: 'K IH1 L AH0 M IY2 T ER0', lemonade: 'L EH2 M AH0 N EY1 D', email: 'IY1 M EY0 L',
  magazine: 'M AE2 G AH0 Z IY1 N', violin: 'V AY2 AH0 L IH1 N', july: 'JH UW0 L AY1', grandma: 'G R AE1 N D M AA2',
  tyre: 'T AY1 R', tired: 'T AY1 R D', fire: 'F AY1 R', hour: 'AW1 R', flour: 'F L AW1 R', of: 'AH0 V',
  monday: 'M AH1 N D EY0', tuesday: 'T UW1 Z D EY0', wednesday: 'W EH1 N Z D EY0', thursday: 'TH ER1 Z D EY0',
  friday: 'F R AY1 D EY0', saturday: 'S AE1 T ER0 D EY0', sunday: 'S AH1 N D EY0',
  manager: 'M AE1 N IH0 JH ER0', engineer: 'EH2 N JH AH0 N IH1 R', astronaut: 'AE1 S T R AH0 N AO2 T', opposite: 'AA1 P AH0 Z IH0 T',
  // No secondary stress in KK
  photo: 'F OW1 T OW0', robot: 'R OW1 B AA0 T', tomato: 'T AH0 M EY1 T OW0', potato: 'P AH0 T EY1 T OW0',
  picnic: 'P IH1 K N IH0 K', insect: 'IH1 N S EH0 K T', address: 'AE1 D R EH0 S', elbow: 'EH1 L B OW0', always: 'AO1 L W EY0 Z',
  // Syllable breaks inside compounds
  classmate: 'K L AE1 S . M EY2 T', pineapple: 'P AY1 N . AE2 P AH0 L', bathroom: 'B AE1 TH . R UW2 M',
  bedroom: 'B EH1 D . R UW2 M', weekend: 'W IY1 K . EH2 N D', headache: 'HH EH1 D . EY2 K', 'grown-up': 'G R OW1 N . AH2 P',
  businessman: 'B IH1 Z N IH0 S . M AE2 N', businesswoman: 'B IH1 Z N IH0 S . W UH2 M AH0 N'
};

// KK dictionaries write these weak endings with ɪ where CMU has AH0 (ə).
const WEAK_I = ('chicken kitchen rabbit jacket glasses orange sausage tennis village message language ticket pocket rocket ' +
  'market blanket basketball minute dentist bracelet helmet necklace forest biscuit penguin dolphin artist planet').split(' ');

// Letter groups that the aligner cannot find or would cut in a confusing place.
const SPLITS = {
  eye: 'eye:AY1',
  tv: 't:T+IY1 v:V+IY1', cd: 'c:S+IY1 d:D+IY1', dvd: 'd:D+IY1 v:V+IY1 d:D+IY1', 'a.m.': 'a.:EY1 m.:EH1+M',
  't-shirt': 't:T+IY1 -: sh:SH ir:ER2 t:T',
  cushion: 'c:K u:UH1 shi:SH o:AH0 n:N',
  biscuit: 'b:B i:IH1 s:S c:K ui:IH0 t:T',
  tortoise: 't:T or:AO1+R t:T oi:AH0 se:S',
  cupboard: 'c:K u:AH1 p: b:B oar:ER0 d:D',
  restaurant: 'r:R e:EH1 s:S t:T au:AH0 r:R a:AH0 n:N t:T',
  ocean: 'o:OW1 ce:SH a:AH0 n:N'
};

module.exports = { OVERRIDES, SPLITS, WEAK_I };
