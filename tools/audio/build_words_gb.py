"""Record every word in vocab.json as audio/words-gb/<slug>.mp3 with a British voice.

See README.md in this folder for the setup. Run from the repository root:

    python tools/audio/build_words_gb.py [word ...]

With no words it records only the ones that have no file yet. Name words to
record them again.
"""
import sys

import numpy as np
import torch
from pocket_tts import TTSModel

from build_words import RATE, ROOT, load_words, save, slug

OUT = ROOT / "audio" / "words-gb"
VOICE = "charles"  # VCTK speaker p254: male, 21, Surrey

# The model reads normal spelling, so respell words with two readings and
# write out numbers.
SPOKEN = {
    "101-1,000": "one hundred and one to one thousand",
    "21-100": "twenty-one to one hundred",
    "21st-31st": "twenty-first to thirty-first",
    "a.m.": "A M",
    "close": "cloze",
    "live": "liv",
    "read": "reed",
    "use": "yooz",
}

# Each random seed gives a slightly different take. Words that need another one: (text, seed).
TAKES = {
    "a.m.": ("A M.", 1),
    "ago": ("ago.", 2),
    "air": ("ayr.", 10),
    "alien": ("alien.", 2),
    "anthem": ("anthem.", 1),
    "armchair": ("armchair.", 4),
    "arrive": ("arrive.", 1),
    "aunt": ("aunt.", 1),
    "bat": ("bat.", 5),
    "bath": ("bath.", 1),
    "bear": ("Bear!", 6),
    "believe": ("believe.", 1),
    "Ben": ("Ben.", 1),
    "Bill": ("Bill.", 1),
    "bin": ("bin.", 1),
    "bird": ("bird.", 1),
    "blond": ("Blond!", 6),
    "bowl": ("bowl.", 2),
    "bracelet": ("bracelet.", 1),
    "brave": ("brave.", 1),
    "bridge": ("bridge.", 1),
    "burn": ("Burn!", 4),
    "card": ("card.", 1),
    "chair": ("Chair!", 4),
    "circus": ("circus.", 1),
    "Clare": ("Clare.", 6),
    "cupboard": ("cupboard.", 3),
    "dark": ("Dark!", 6),
    "doll": ("Doll!", 4),
    "during": ("during.", 2),
    "far": ("Far!", 4),
    "favourite": ("favourite.", 1),
    "frog": ("frog.", 1),
    "giraffe": ("giraffe.", 1),
    "girl": ("girl.", 1),
    "goal": ("Goal!", 4),
    "Grace": ("Grace.", 1),
    "grandma": ("grandma.", 1),
    "grandson": ("Grandson!", 7),
    "ground": ("ground.", 1),
    "group": ("group.", 1),
    "grown-up": ("grown-up.", 1),
    "gym": ("gym.", 1),
    "hair": ("hair.", 3),
    "handbag": ("handbag.", 1),
    "Harry": ("Harry.", 1),
    "headache": ("head ache.", 9),
    "hockey": ("hockey.", 2),
    "Holly": ("Holly.", 3),
    "hour": ("hour.", 1),
    "juice": ("juice.", 3),
    "June": ("June.", 1),
    "kilometre": ("kilometre.", 1),
    "Kim": ("Kim.", 1),
    "kitchen": ("kitchen.", 1),
    "knee": ("knee.", 1),
    "lake": ("lake.", 2),
    "lantern": ("lantern.", 2),
    "leg": ("leg.", 1),
    "long": ("Long!", 4),
    "lorry": ("Lorry!", 5),
    "Mary": ("Mary!", 4),
    "May": ("May.", 1),
    "member": ("member.", 4),
    "middle": ("middle.", 1),
    "mistletoe": ("mistletoe.", 1),
    "moustache": ("moustache.", 2),
    "near": ("near.", 1),
    "neck": ("neck.", 1),
    "necklace": ("necklace.", 1),
    "nest": ("nest.", 1),
    "Nick": ("Nick.", 1),
    "noisy": ("noisy.", 1),
    "nurse": ("Nurse!", 4),
    "ox": ("Ox!", 4),
    "pair": ("Pair!", 4),
    "pig": ("pig.", 3),
    "pleased": ("pleased.", 3),
    "ride": ("ride.", 1),
    "room": ("room.", 1),
    "Sam": ("Sam.", 3),
    "sandcastle": ("sandcastle.", 1),
    "scarf": ("scarf.", 5),
    "search": ("search.", 2),
    "sell": ("sell.", 2),
    "singer": ("singer.", 5),
    "song": ("song.", 6),
    "sore": ("sore.", 3),
    "soup": ("soup.", 2),
    "spoon": ("spoon.", 2),
    "Sue": ("Sue.", 1),
    "Sunday": ("Sunday.", 1),
    "through": ("through.", 2),
    "toothache": ("toothache.", 1),
    "trousers": ("trousers.", 4),
    "unfriendly": ("unfriendly.", 1),
    "use": ("yews.", 9),
    "view": ("view.", 1),
    "wall": ("waul.", 12),
    "wool": ("wool.", 1),
    "young": ("young.", 4),
}


def tidy(audio):
    """Cut the silence but keep quiet endings such as th, soften both ends and level the volume."""
    level = np.sqrt(np.convolve(audio ** 2, np.ones(240) / 240, "same"))
    loud = np.where(level > level.max() * 0.004)[0]
    clip = audio[max(0, loud[0] - 240):loud[-1] + 1200].copy()
    clip[:120] *= np.linspace(0, 1, 120)
    clip[-480:] *= np.linspace(1, 0, 480)
    return clip / np.abs(clip).max() * 0.85


class Recorder:
    def __init__(self, voice=VOICE):
        self.model = TTSModel.load_model()
        assert self.model.sample_rate == RATE
        self.voice = self.model.get_state_for_audio_prompt(voice)

    def record(self, word, take=None):
        text, seed = take or TAKES.get(word) or (SPOKEN.get(word, word) + ".", 0)
        torch.manual_seed(seed)
        audio = self.model.generate_audio(self.voice, text)
        return tidy(audio.numpy().astype(float))


def main():
    names = sys.argv[1:]
    words = load_words()
    unknown = set(names) - set(words)
    if unknown:
        sys.exit(f"Not in vocab.json: {sorted(unknown)}")
    OUT.mkdir(parents=True, exist_ok=True)
    recorder = Recorder()
    for word in names or [w for w in words if not (OUT / f"{slug(w)}.mp3").exists()]:
        save(recorder.record(word), OUT / f"{slug(word)}.mp3")
        print(word)


if __name__ == "__main__":
    main()
