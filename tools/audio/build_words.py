"""Record every word in vocab.json as audio/words/<slug>.mp3.

See README.md in this folder for the setup. Run from the repository root:

    python tools/audio/build_words.py MODEL_DIR [word ...]

With no words it records only the ones that have no file yet. Name words to
record them again.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "audio" / "words"
VOICE = "af_heart"
RATE = 24000
SAMPLES_PER_FRAME = 600  # one unit of the model's token durations

# Kokoro phonemes for words the misaki dictionary lacks, for words with two
# readings, and where its reading differs from the KK symbols the app shows.
OVERRIDES = {
    "101-1,000": "wˈʌn hˈʌndɹəd ænd wˈʌn tə wˈʌn θˈWzᵊnd",
    "21-100": "twˈɛnti wˈʌn tə wˈʌn hˈʌndɹəd",
    "21st-31st": "twˈɛnti fˈɜɹst tə θˈɜɹɾi fˈɜɹst",
    "a.m.": "ˌAˈɛm",
    "address": "ˈædɹˌɛs",
    "alien": "ˈAliən",
    "Ann": "ˈæn",
    "Anna": "ˈænə",
    "Betty": "bˈɛɾi",
    "bookshop": "bˈʊkʃˌɑp",
    "carols": "kˈæɹəlz",
    "carrot": "kˈæɹət",
    "catch": "kˈæʧ",
    "CD": "sˌidˈi",
    "chemist's": "kˈɛməsts",
    "chopsticks": "ʧˈɑpstˌɪks",
    "close": "klˈOz",
    "colour": "kˈʌləɹ",
    "DVD": "dˌivˌidˈi",
    "Eva": "ˈivə",
    "every": "ˈɛvɹi",
    "favourite": "fˈAvəɹət",
    "February": "fˈɛbɹuˌɛɹi",
    "fries": "fɹˈIz",
    "get to": "ɡˈɛt tu",
    "Hugo": "hjˈuɡO",
    "in": "ˈɪn",
    "July": "ʤulˈI",
    "Katy": "kˈAɾi",
    "kilometre": "kˈɪləmˌiɾəɹ",
    "Kim": "kˈɪm",
    "live": "lˈɪv",
    "married": "mˈæɹid",
    "Matt": "mˈæt",
    "meatballs": "mˈitbˌɔlz",
    "moustache": "mˈʌstˌæʃ",
    "olives": "ˈɑləvz",
    "parrot": "pˈæɹət",
    "Paul": "pˈɔl",
    "practise": "pɹˈæktəs",
    "programme": "pɹˈOɡɹˌæm",
    "pyjamas": "pəʤˈɑməz",
    "sandcastle": "sˈændkˌæsᵊl",
    "Santa": "sˈæntə",
    "Sophia": "sOfˈiə",
    "sparkler": "spˈɑɹkləɹ",
    "take a photo": "tˈAk ə fˈOɾO",
    "temperature": "tˈɛmpɹəʧəɹ",
    "through": "θɹˈu",
    "turn on": "tˈɜɹn ˈɑn",
    "theatre": "θˈiəɾəɹ",
    "there": "ðˈɛɹ",
    "TV": "tˌivˈi",
    "Vicky": "vˈɪki",
    "while": "wˈIl",
    "wifi": "wˈIfˌI",
    "yoghurt": "jˈOɡəɹt",
    "Zoe": "zˈOi",
}

# Words that need another take: (copies spoken, which copy to keep, speed).
DEFAULT_TAKE = (2, 1, 0.9)
TAKES = {
    "afternoon": (3, 1, 0.75),
    "already": (3, 1, 0.75),
    "arrive": (3, 1, 0.75),
    "autumn": (2, 1, 0.75),
    "balcony": (3, 1, 0.75),
    "balloon": (3, 1, 0.75),
    "bath": (3, 1, 0.75),
    "bean": (3, 1, 0.75),
    "bee": (3, 1, 0.75),
    "bench": (3, 2, 0.9),
    "body": (3, 1, 0.75),
    "book": (3, 1, 0.75),
    "bottle": (3, 1, 0.6),
    "bowl": (2, 1, 0.6),
    "brave": (3, 1, 0.75),
    "breathe": (3, 1, 0.75),
    "brother": (3, 1, 0.75),
    "bus stop": (3, 1, 0.75),
    "change": (3, 2, 0.9),
    "chick": (3, 1, 0.75),
    "cloth": (3, 1, 0.75),
    "coconut": (3, 1, 0.75),
    "corner": (3, 1, 0.75),
    "cupboard": (3, 2, 0.9),
    "drawing": (2, 1, 0.75),
    "duck": (3, 1, 0.75),
    "DVD": (3, 1, 0.75),
    "end": (2, 1, 1.0),
    "fat": (3, 1, 0.75),
    "glove": (3, 1, 0.75),
    "granddaughter": (3, 1, 0.75),
    "grandmother": (3, 1, 0.75),
    "gym": (3, 1, 0.75),
    "high": (3, 2, 0.9),
    "Holly": (3, 1, 0.75),
    "home": (3, 2, 0.9),
    "hook": (3, 1, 0.75),
    "hop": (3, 1, 0.75),
    "horn": (2, 1, 0.75),
    "improve": (3, 1, 0.75),
    "in": (2, 1, 1.1),
    "jeans": (3, 1, 0.75),
    "Jill": (3, 1, 0.75),
    "Jim": (3, 1, 0.75),
    "key": (3, 1, 0.75),
    "kick": (3, 1, 0.9),
    "kid": (3, 1, 0.75),
    "library": (3, 1, 0.75),
    "living room": (3, 1, 0.75),
    "lorry": (3, 1, 0.75),
    "love": (3, 1, 0.9),
    "metal": (2, 1, 1.0),
    "microwave": (3, 1, 0.75),
    "minute": (3, 1, 0.75),
    "mix": (3, 1, 0.75),
    "month": (3, 1, 0.75),
    "mum": (2, 1, 1.0),
    "nest": (3, 2, 0.9),
    "onion": (3, 1, 0.75),
    "parent": (3, 1, 0.75),
    "part": (3, 1, 0.75),
    "path": (3, 1, 0.75),
    "pea": (3, 1, 0.75),
    "pear": (3, 2, 0.9),
    "penguin": (3, 1, 0.75),
    "pet": (3, 1, 0.75),
    "pick up": (3, 1, 0.75),
    "picnic": (2, 1, 1.0),
    "pig": (3, 1, 0.75),
    "pink": (3, 1, 0.75),
    "popular": (3, 1, 0.75),
    "pot": (3, 1, 0.75),
    "problem": (3, 1, 0.75),
    "purple": (3, 1, 0.75),
    "pyramid": (3, 1, 0.75),
    "quarter": (3, 1, 0.75),
    "rainbow": (3, 1, 0.75),
    "ready": (3, 1, 0.75),
    "ride": (3, 1, 0.75),
    "scarf": (3, 1, 0.75),
    "sea": (3, 1, 0.75),
    "seat": (3, 1, 0.75),
    "shark": (3, 1, 0.6),
    "shoe rack": (3, 1, 0.75),
    "shop": (3, 1, 0.75),
    "sing": (3, 1, 0.75),
    "sit": (4, 1, 0.7),
    "skate": (3, 1, 0.75),
    "skirt": (3, 1, 0.75),
    "snow": (3, 1, 0.75),
    "sock": (3, 2, 0.9),
    "spell": (3, 2, 0.9),
    "spend": (3, 2, 0.9),
    "sports centre": (2, 1, 0.75),
    "stair": (3, 1, 0.75),
    "stamp": (3, 1, 0.75),
    "star": (3, 1, 0.75),
    "stay": (3, 1, 0.75),
    "step": (3, 1, 0.75),
    "still": (3, 1, 0.75),
    "stomach": (3, 1, 0.75),
    "store": (3, 1, 0.75),
    "storm": (2, 1, 0.75),
    "strange": (3, 1, 0.75),
    "stream": (3, 1, 0.75),
    "Sue": (3, 1, 0.75),
    "team": (3, 1, 0.75),
    "thin": (4, 2, 0.8),
    "thousand": (3, 2, 0.9),
    "tongs": (3, 1, 0.9),
    "top corner": (3, 1, 0.75),
    "tortoise": (3, 1, 0.75),
    "umbrella": (3, 1, 0.75),
    "use": (3, 1, 0.75),
    "volleyball": (2, 1, 1.0),
    "walk": (2, 1, 0.6),
    "waterfall": (2, 1, 1.0),
    "weekend": (2, 1, 1.0),
    "wind": (2, 1, 0.75),
    "woman": (3, 1, 0.75),
    "wood": (3, 1, 0.9),
    "zip": (3, 1, 0.75),
}

# Words that only came out right at the end of a phrase: (phrase before, speed).
# The phrase is cut off again.
LEAD_INS = {
    "beetle": ("ðə wˈɜɹd ɪz: ", 0.9),
    "bit": ("lˈɪsᵊn, ænd ɹəpˈit ˈæftəɹ mˌi: ", 0.9),
    "CD": ("ðə wˈɜɹd ɪz: ", 0.9),
    "cheese": ("ðɪs ɪz ə ", 0.9),
    "chess": ("lˈɪsᵊn, ænd ɹəpˈit ˈæftəɹ mˌi: ", 0.9),
    "hall": ("ðə wˈɜɹd ɪz: ", 0.9),
    "hill": ("ðə wˈɜɹd ɪz: ", 0.9),
    "hole": ("lˈɪsᵊn, ænd ɹəpˈit ˈæftəɹ mˌi: ", 0.9),
    "knee": ("ðə nˈɛkst wˈɜɹd ɪz… ", 0.9),
    "lake": ("ðə wˈɜɹd ɪz: ", 0.9),
    "pancake": ("ðə wˈɜɹd ɪz: ", 0.9),
    "Paul": ("ðə wˈɜɹd ɪz: ", 0.9),
    "stocking": ("ðə wˈɜɹd ɪz: ", 0.9),
    "tick": ("lˈɪsᵊn, ænd ɹəpˈit ˈæftəɹ mˌi: ", 0.75),
    "windy": ("lˈɪsᵊn, ænd ɹəpˈit ˈæftəɹ mˌi: ", 0.9),
    "wreath": ("ðə wˈɜɹd ɪz: ", 0.9),
}


def slug(word):
    return re.sub(r"[^a-z0-9]+", "-", word.lower()).strip("-")


def load_words():
    levels = json.loads((ROOT / "vocab.json").read_text(encoding="utf-8"))
    return [entry["word"] for topics in levels.values() for entries in topics.values() for entry in entries]


class Recorder:
    def __init__(self, model_dir):
        model_dir = Path(model_dir)
        self.vocab = json.loads((model_dir / "tokenizer.json").read_text(encoding="utf-8"))["model"]["vocab"]
        self.style = np.fromfile(model_dir / f"{VOICE}.bin", np.float32).reshape(-1, 1, 256)
        self.lexicon = {}
        for name in ("us_silver.json", "us_gold.json"):
            self.lexicon.update(json.loads((model_dir / name).read_text(encoding="utf-8")))
        # Expose the token durations, so a word can be cut out exactly.
        model = onnx.load(str(model_dir / "model.onnx"))
        durations = next(n for n in model.graph.node if n.name == "/encoder/Clip").output[0]
        model.graph.output.append(onnx.helper.make_empty_tensor_value_info(durations))
        patched = model_dir / "model_durations.onnx"
        onnx.save(model, str(patched))
        self.session = ort.InferenceSession(str(patched), providers=["CPUExecutionProvider"])

    def look_up(self, word):
        for key in (word, word.lower(), word.capitalize()):
            found = self.lexicon.get(key)
            if found:
                return found["DEFAULT"] if isinstance(found, dict) else found
        return None

    def phonemes(self, word):
        found = OVERRIDES.get(word) or self.look_up(word)
        if found:
            return found
        parts = [self.look_up(part) for part in re.split(r"[ -]", word)]
        if not all(parts):
            raise ValueError(f"No pronunciation for {word!r}: add it to OVERRIDES")
        return " ".join(parts)

    def speak(self, phonemes, speed):
        tokens = [self.vocab[p] for p in phonemes]
        audio, durations = self.session.run(None, {
            "input_ids": np.array([[0] + tokens + [0]], np.int64),
            "style": self.style[len(tokens) - 1],
            "speed": np.array([speed], np.float32),
        })
        return audio.squeeze(), np.asarray(durations).squeeze()

    def record(self, word):
        """Kokoro adds a stray sound before a word spoken alone, so say the
        word several times in one go, or after a phrase, and keep the last part."""
        phonemes = self.phonemes(word)
        if word in LEAD_INS:
            lead_in, speed = LEAD_INS[word]
            copies, keep = 1, 0
        else:
            lead_in = ""
            copies, keep, speed = TAKES.get(word, DEFAULT_TAKE)
        audio, durations = self.speak(lead_in + ". ".join([phonemes] * copies) + ".", speed)
        bounds = np.concatenate([[0], np.cumsum(durations)]).astype(int) * SAMPLES_PER_FRAME
        loudness = np.convolve(audio ** 2, np.ones(240) / 240, "same")

        def quietest_point_before(copy):
            first = 1 + len(lead_in) + copy * (len(phonemes) + 2)
            low, high = bounds[first - 2], bounds[first]
            return low + int(loudness[low:high].argmin())

        start = quietest_point_before(keep)
        end = quietest_point_before(keep + 1) if keep + 1 < copies else len(audio)
        clip = audio[start:end].copy()
        level = np.sqrt(np.convolve(clip ** 2, np.ones(240) / 240, "same"))
        loud = np.where(level > level.max() * 0.02)[0]
        clip = clip[max(0, loud[0] - 240):loud[-1] + 720]
        clip[:120] *= np.linspace(0, 1, 120)
        clip[-480:] *= np.linspace(1, 0, 480)
        return clip / np.abs(clip).max() * 0.85


def save(clip, path):
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-",
        "-af", "adelay=60,apad=pad_dur=0.15", "-map_metadata", "-1", "-b:a", "48k", str(path),
    ], input=clip.astype(np.float32).tobytes(), check=True)


def main():
    model_dir, *names = sys.argv[1:]
    words = load_words()
    unknown = set(names) - set(words)
    if unknown:
        sys.exit(f"Not in vocab.json: {sorted(unknown)}")
    OUT.mkdir(parents=True, exist_ok=True)
    todo = names or [w for w in words if not (OUT / f"{slug(w)}.mp3").exists()]
    recorder = Recorder(model_dir)
    for word in todo:
        save(recorder.record(word), OUT / f"{slug(word)}.mp3")
        print(word)


if __name__ == "__main__":
    main()
