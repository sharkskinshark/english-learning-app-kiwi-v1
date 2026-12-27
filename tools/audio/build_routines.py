"""Record what 日常生活 plays: its new words and whole sentences, in both voices.

They go into audio/words/ and audio/words-gb/ like every other word. See README.md
in this folder for the setup. Run from the repository root:

    python tools/audio/build_routines.py us MODEL_DIR [text ...]
    python tools/audio/build_routines.py gb [text ...]

With no text it records only what has no file yet.
"""
import json
import re
import subprocess
import sys

import numpy as np

from build_words import OUT as US_OUT, RATE, ROOT, SAMPLES_PER_FRAME, Recorder, save, slug

GB_OUT = ROOT / "audio" / "words-gb"
GB_VOICE = "charles"  # Pocket TTS, after VCTK speaker p254: male, 21, Surrey
SENTENCE_SPEED = 0.85
VOWEL_SOUNDS = "aeiouAIOWYæɑɔəɛɜɪʊʌ"
# Kokoro phonemes that the dictionary lacks, and how little words sound inside a sentence.
US_READINGS = {
    "muesli": "mjˈuzli", "hairdryer": "hˈɛɹdɹˌIəɹ", "miss a shot": "mˈɪs ə ʃˈɑt", "score a goal": "skˈɔɹ ə ɡˈOl",
    "animals": "ˈænəməlz", "bookshelves": "bˈʊkʃˌɛlvz", "classmates": "klˈæsmˌAts", "defenders": "dəfˈɛndəɹz",
    "bottles": "bˈɑɾəlz", "minutes": "mˈɪnəts", "opens": "ˈOpᵊnz",
    "puts": "pˌʊts", "shoelaces": "ʃˈulˌAsᵻz", "teacher's": "tˈiʧəɹz", "textbooks": "tˈɛkstbˌʊks",
    "That's": "ðˈæts", "wants": "wˈɑnts", "workbooks": "wˈɜɹkbˌʊks",
}
US_WEAK = {"a": "ə", "to": "tə", "in": "ɪn", "at": "æt", "for": "fɔɹ", "and": "ænd", "but": "bʌt", "some": "sʌm", "the": "ðə"}
SAID = {"7-ELEVEN": "Seven Eleven", "FamilyMart": "Family Mart", "EasyCard": "Easy Card"}
# (text, seed) for a British take that needs another try.
GB_TAKES = {
    "bench": ("Bench!", 1),
    "broom": ("Broom.", 1),
    "choose": ("Choose!", 1),
    "dustpan": ("Dustpan.", 3),
    "faucet": ("Faucet!", 1),
    "lid": ("Lid.", 2),
    "muesli": ("Muesli!", 1),
    "pass": ("Pass!", 2),
    "purse": ("Purse!", 1),
    "rubber": ("Rubber!", 3),
    "shoe rack": ("Shoe rack!", 1),
    "slippers": ("Slippers!", 1),
    "stairs": ("Stairs!", 2),
    "tea egg": ("Tea egg!", 1),
}


def plain(text):
    """The text without its printed quotes and dashes, for the voices, and shop names as they are said."""
    for name, said in SAID.items():
        text = text.replace(name, said)
    return re.sub("[“”]", "", text).replace("’", "'").replace("–", " ")


def tidy(clip, quiet):
    level = np.sqrt(np.convolve(clip ** 2, np.ones(240) / 240, "same"))
    loud = np.where(level > level.max() * quiet)[0]
    clip = clip[max(0, loud[0] - 240):loud[-1] + 1200].copy()
    clip[:120] *= np.linspace(0, 1, 120)
    clip[-480:] *= np.linspace(1, 0, 480)
    return clip / np.abs(clip).max() * 0.85


class AmericanRecorder(Recorder):
    def phonemes(self, word):
        return US_READINGS.get(word) or super().phonemes(word)

    def record(self, text):
        return self.record_sentence(text) if text[-1] in ".!?" else super().record(text)

    def record_sentence(self, text):
        found = re.findall(r"([A-Za-z'-]+)([,.!?]?)", text)
        sounds = [US_WEAK.get(word.lower()) or self.phonemes(word) for word, _ in found]
        for i, (word, _) in enumerate(found[:-1]):
            if word.lower() == "the" and sounds[i + 1].lstrip("ˈˌ")[0] in VOWEL_SOUNDS:
                sounds[i] = "ði"
        audio, durations = self.speak(" ".join(sound + mark for sound, (_, mark) in zip(sounds, found)), SENTENCE_SPEED)
        # The first duration is the silence before the sentence.
        return tidy(audio[max(0, int(durations[0]) * SAMPLES_PER_FRAME - 1200):], 0.02)


class BritishRecorder:
    def __init__(self):
        import torch
        from pocket_tts import TTSModel
        self.torch = torch
        self.model = TTSModel.load_model()
        assert self.model.sample_rate == RATE
        self.voice = self.model.get_state_for_audio_prompt(GB_VOICE)

    def record(self, text, take=None):
        spoken, seed = take or GB_TAKES.get(text) or (text if text[-1] in ".!?" else text + ".", 0)
        self.torch.manual_seed(seed)
        return tidy(self.model.generate_audio(self.voice, spoken).numpy().astype(float), 0.004)


def main():
    voice, *rest = sys.argv[1:]
    listed = json.loads(subprocess.run(["node", str(ROOT / "tools/routines/list.js")], capture_output=True, check=True, text=True).stdout)
    texts = listed["words"] + listed["sentences"]
    if voice == "us":
        out, recorder, names = US_OUT, AmericanRecorder(rest[0]), rest[1:]
    else:
        out, recorder, names = GB_OUT, BritishRecorder(), rest
    unknown = set(names) - set(texts)
    if unknown:
        sys.exit(f"Not played by the app: {sorted(unknown)}")
    for text in names or [text for text in texts if not (out / f"{slug(text)}.mp3").exists()]:
        save(recorder.record(plain(text)), out / f"{slug(text)}.mp3")
        print(text)


if __name__ == "__main__":
    main()
