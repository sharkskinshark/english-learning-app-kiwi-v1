"""Record every word in vocab.json as audio/words-gb/<slug>.mp3 with a British voice.

See README.md in this folder for the setup. Run from the repository root:

    python tools/audio/build_words_gb.py MODEL_DIR [word ...]

With no words it records only the ones that have no file yet. Name words to
record them again.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
from piper import PiperVoice

from build_words import RATE, ROOT, load_words, save, slug

OUT = ROOT / "audio" / "words-gb"
MODEL = "en_GB-vctk-medium.onnx"
SPEAKER = "p243"  # VCTK speaker: male, 22, London

# Phonemes for words that eSpeak reads differently from a British dictionary,
# words with two readings, and number ranges.
OVERRIDES = {
    "101-1,000": "wˈʌn hˈʌndɹɪd ənd wˈʌn tə wˈʌn θˈaʊzənd",
    "21-100": "twˈɛntɪ wˈʌn tə wˈʌn hˈʌndɹɪd",
    "21st-31st": "twˈɛntɪ fˈɜːst tə θˈɜːtɪ fˈɜːst",
    "a.m.": "ˌeɪˈɛm",
    "anyone": "ˈɛnɪwˌʌn",
    "autumn": "ˈɔːtəm",
    "close": "klˈəʊz",
    "drawing": "dɹˈɔːɪŋ",
    "husband": "hˈʌzbənd",
    "lantern": "lˈæntən",
    "live": "lˈɪv",
    "medicine": "mˈɛdɪsən",
    "no-one": "nˈəʊ wˌʌn",
    "one": "wˈʌn",
    "pasta": "pˈæstɐ",
    "plastic": "plˈæstɪk",
    "Santa": "sˈæntɐ",
    "scissors": "sˈɪzəz",
    "trousers": "tɹˈaʊzəz",
    "use": "jˈuːz",
}

# How a word is said: (phrase before it, times it is said, length). Short words come
# out clearer inside a phrase. The phrase and the extra copies are cut off again.
SAY = "plˈiːz sˈeɪ "
WORD_IS = "ðə wˈɜːd ɪz, "
NEXT_WORD_IS = "ðə nˈɛkst wˈɜːd ɪz, "
THIS_IS = "ðˈɪs ɪz ɐ "
LOOK_AT = "lˈʊk æt ðə "
DEFAULT_TAKE = (SAY, 1, 1.2)
TAKES = {
    "a.m.": (SAY, 1, 1.4),
    "above": (SAY, 1, 1.4),
    "Anna": ("", 3, 1.2),
    "armchair": (WORD_IS, 1, 1.2),
    "art": ("", 3, 1.2),
    "August": (SAY, 1, 1.4),
    "aunt": ("", 1, 1.2),
    "autumn": (SAY, 1, 1.4),
    "band": (WORD_IS, 1, 1.2),
    "beetle": ("", 3, 1.2),
    "Bill": (WORD_IS, 1, 1.2),
    "bird": (WORD_IS, 1, 1.2),
    "boots": (WORD_IS, 1, 1.2),
    "bowl": (WORD_IS, 1, 1.2),
    "burger": (WORD_IS, 1, 1.2),
    "bus station": (SAY, 1, 1.0),
    "car": (WORD_IS, 1, 1.2),
    "carols": (WORD_IS, 1, 1.2),
    "chess": (SAY, 1, 1.4),
    "cooker": (WORD_IS, 1, 1.2),
    "curly": (SAY, 1, 1.4),
    "door": (WORD_IS, 1, 1.2),
    "eagle": ("", 3, 1.2),
    "early": (WORD_IS, 1, 1.2),
    "Eva": ("", 1, 1.4),
    "eye": (SAY, 1, 1.0),
    "far": (SAY, 1, 1.0),
    "feel": (WORD_IS, 1, 1.2),
    "finger": (SAY, 1, 1.4),
    "floor": (WORD_IS, 1, 1.2),
    "foot": (WORD_IS, 1, 1.2),
    "fur": (WORD_IS, 1, 1.4),
    "girl": (WORD_IS, 1, 1.2),
    "goal": (LOOK_AT, 1, 1.2),
    "grandson": (WORD_IS, 1, 1.4),
    "grape": (WORD_IS, 1, 1.2),
    "grass": (SAY, 1, 1.4),
    "group": (SAY, 1, 1.4),
    "hair": (SAY, 1, 1.4),
    "half": (WORD_IS, 1, 1.2),
    "hand": ("", 3, 1.2),
    "hat": (THIS_IS, 1, 1.2),
    "hill": (WORD_IS, 1, 1.2),
    "hobby": (WORD_IS, 1, 1.2),
    "hole": (WORD_IS, 1, 1.2),
    "hop": ("", 3, 1.2),
    "horse": (THIS_IS, 1, 1.0),
    "hour": (WORD_IS, 1, 1.2),
    "hundred": (SAY, 1, 1.4),
    "ill": (WORD_IS, 1, 1.2),
    "jam": (SAY, 1, 1.4),
    "Jill": ("", 3, 1.2),
    "kilometre": ("", 1, 1.2),
    "kitten": (SAY, 1, 1.4),
    "knee": (WORD_IS, 1, 1.2),
    "lantern": (THIS_IS, 1, 1.4),
    "leg": (SAY, 1, 1.0),
    "lion": (LOOK_AT, 1, 1.2),
    "long": (WORD_IS, 1, 1.2),
    "low": ("", 1, 1.2),
    "man": (SAY, 1, 1.4),
    "March": (SAY, 1, 1.4),
    "Mary": ("", 1, 1.2),
    "meal": (WORD_IS, 1, 1.4),
    "meat": (SAY, 1, 1.4),
    "meet": (SAY, 1, 1.4),
    "member": (WORD_IS, 1, 1.2),
    "mirror": (SAY, 1, 1.4),
    "moon": (WORD_IS, 1, 1.6),
    "morning": ("", 3, 1.2),
    "near": (WORD_IS, 1, 1.2),
    "neck": (WORD_IS, 1, 1.2),
    "nest": (SAY, 1, 1.4),
    "o'clock": (SAY, 1, 1.4),
    "olives": ("", 1, 1.2),
    "onion": (SAY, 1, 1.4),
    "ornament": (WORD_IS, 1, 1.2),
    "oven": (WORD_IS, 1, 1.2),
    "past": (SAY, 1, 1.4),
    "phone": ("", 3, 1.2),
    "pie": ("", 1, 1.2),
    "pig": ("", 3, 1.2),
    "police station": ("", 1, 1.2),
    "pool": (WORD_IS, 1, 1.2),
    "prefer": (WORD_IS, 1, 1.2),
    "queen": (SAY, 1, 1.4),
    "railway": ("", 1, 1.2),
    "ring": (SAY, 1, 1.4),
    "roof": ("", 1, 1.4),
    "room": (SAY, 1, 1.1),
    "sand": (WORD_IS, 1, 1.2),
    "sauce": (SAY, 1, 1.6),
    "scarf": (THIS_IS, 1, 1.4),
    "sell": ("", 1, 1.4),
    "shell": (SAY, 1, 1.4),
    "sing": (SAY, 1, 1.4),
    "snowman": ("", 3, 1.2),
    "soccer": ("", 1, 1.2),
    "sofa": (SAY, 1, 1.4),
    "song": (WORD_IS, 1, 1.6),
    "Sophia": (SAY, 1, 1.4),
    "sore": (THIS_IS, 1, 1.2),
    "south": (SAY, 1, 1.4),
    "sparkler": (WORD_IS, 1, 1.2),
    "Sue": (WORD_IS, 1, 1.1),
    "sugar": (SAY, 1, 1.4),
    "sunglasses": (SAY, 1, 1.4),
    "swan": ("", 1, 1.2),
    "tail": (WORD_IS, 1, 1.2),
    "through": (SAY, 1, 1.4),
    "tired": (SAY, 1, 1.4),
    "toast": (WORD_IS, 1, 1.2),
    "toothache": (WORD_IS, 1, 1.4),
    "tractor": (SAY, 1, 1.4),
    "Tuesday": (WORD_IS, 1, 1.2),
    "tune": (SAY, 1, 1.4),
    "uncle": (WORD_IS, 1, 1.2),
    "under": (WORD_IS, 1, 1.2),
    "unfriendly": (WORD_IS, 1, 1.2),
    "unhappy": (WORD_IS, 1, 1.2),
    "unkind": (WORD_IS, 1, 1.2),
    "untidy": ("", 3, 1.4),
    "unusual": (SAY, 1, 1.4),
    "volleyball": (SAY, 1, 1.4),
    "wash": (SAY, 1, 1.4),
    "whale": ("", 3, 1.2),
    "zoo": (WORD_IS, 1, 1.3),
}


class Recorder:
    def __init__(self, model_dir):
        model_path = Path(model_dir) / MODEL
        config = json.loads(Path(f"{model_path}.json").read_text(encoding="utf-8"))
        self.ids = config["phoneme_id_map"]
        self.speaker = config["speaker_id_map"][SPEAKER]
        self.rate = config["audio"]["sample_rate"]
        self.hop = config["hop_length"]
        # Vowels such as aɪ are one symbol of the model, not two.
        self.symbol = re.compile("|".join(["".join(c) for c in config["vowel_clusters"]] + ["."]))
        self.espeak = PiperVoice.load(model_path)
        # Expose the symbol durations, so a word can be cut out exactly.
        model = onnx.load(str(model_path))
        durations = next(n for n in model.graph.node if n.op_type == "Ceil").output[0]
        model.graph.output.append(onnx.helper.make_empty_tensor_value_info(durations))
        self.session = ort.InferenceSession(model.SerializeToString(), providers=["CPUExecutionProvider"])

    def phonemes(self, word):
        return OVERRIDES.get(word) or "".join("".join(s) for s in self.espeak.phonemize(word)).strip()

    def speak(self, symbols, length):
        ids = [1, 0] + [i for s in symbols for i in (self.ids[s][0], 0)] + [2]
        audio, durations = self.session.run(None, {
            "input": np.array([ids], np.int64),
            "input_lengths": np.array([len(ids)], np.int64),
            "scales": np.array([0, length, 0], np.float32),  # no noise: the same take every time
            "sid": np.array([self.speaker], np.int64),
        })
        return audio.squeeze(), np.concatenate([[0], np.cumsum(durations.squeeze())]).astype(int) * self.hop

    def record(self, word, take=None):
        lead_in, copies, length = take or TAKES.get(word, DEFAULT_TAKE)
        phonemes = self.phonemes(word)
        # Said three times, the middle one is kept.
        before, after = (f"{phonemes}. ", f". {phonemes}.") if copies == 3 else (lead_in, ".")
        before, middle, after = (self.symbol.findall(part) for part in (before, phonemes, after))
        audio, bounds = self.speak(before + middle + after, length)
        loudness = np.convolve(audio ** 2, np.ones(220) / 220, "same")

        def quietest_point(low, high):
            return low + int(loudness[low:high].argmin()) if high > low else low

        first = 2 + 2 * len(before)
        last = first + 2 * len(middle)
        start = quietest_point(bounds[first - 4], bounds[first]) if before else 0
        end = quietest_point(bounds[last], bounds[last + 4]) if len(after) > 1 else len(audio)
        return tidy(self.resample(audio[start:end]))

    def resample(self, audio):
        count = int(len(audio) * RATE / self.rate)
        return np.interp(np.arange(count) * self.rate / RATE, np.arange(len(audio)), audio)


def tidy(audio):
    """Cut the silence but keep quiet endings such as th, soften both ends and level the volume."""
    level = np.sqrt(np.convolve(audio ** 2, np.ones(240) / 240, "same"))
    loud = np.where(level > level.max() * 0.004)[0]
    clip = audio[max(0, loud[0] - 240):loud[-1] + 1200].copy()
    clip[:120] *= np.linspace(0, 1, 120)
    clip[-480:] *= np.linspace(1, 0, 480)
    return clip / np.abs(clip).max() * 0.85


def main():
    model_dir, *names = sys.argv[1:]
    words = load_words()
    unknown = set(names) - set(words)
    if unknown:
        sys.exit(f"Not in vocab.json: {sorted(unknown)}")
    OUT.mkdir(parents=True, exist_ok=True)
    recorder = Recorder(model_dir)
    for word in names or [w for w in words if not (OUT / f"{slug(w)}.mp3").exists()]:
        save(recorder.record(word), OUT / f"{slug(word)}.mp3")
        print(word)


if __name__ == "__main__":
    main()
