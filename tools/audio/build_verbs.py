"""Record what 動詞變化 plays: the changed verbs and whole sentences.

They go into audio/words/ like every other word. See README.md in this folder
for the setup. Run from the repository root:

    python tools/audio/build_verbs.py MODEL_DIR [text ...]

With no text it records only what has no file yet.
"""
import json
import re
import subprocess
import sys

import numpy as np

from build_words import OUT, OVERRIDES, ROOT, SAMPLES_PER_FRAME, Recorder, save, slug

SENTENCE_SPEED = 0.85
VOICELESS = "pkfθsʃʧ"
HISSING = "szʃʒʧʤ"
VOWEL_SOUNDS = "aeiouAIOWYæɑɔəɛɜɪʊʌ"

# The verb, where the dictionary has the noun or another word.
VERB_READINGS = {"lives": "lˈɪvz", "lived": "lˈɪvd", "Pete": "pˈit"}
# How little words sound inside a sentence.
WEAK = {"a": "ə", "an": "ən", "to": "tə", "in": "ɪn", "at": "æt", "on": "ˌɑn", "us": "ʌs", "me": "mi", "its": "ɪts", "it": "ɪt", "It": "ɪt"}


def with_ending(recorder, word):
    """studied -> study + d. The dictionary lacks some of the regular forms."""
    def base_sound(bases):
        for base in bases:
            found = OVERRIDES.get(base) or recorder.look_up(base)
            if found:
                return found
        return None

    if word.endswith("ing"):
        sound = base_sound([word[:-3], word[:-3] + "e", word[:-4]])
        return sound and sound + "ɪŋ"
    if word.endswith("ed"):
        sound = base_sound([word[:-3] + "y"] if word.endswith("ied") else [word[:-2], word[:-1], word[:-3]])
        return sound and sound + ("ɪd" if sound[-1] in "td" else "t" if sound[-1] in VOICELESS else "d")
    if word.endswith("s"):
        sound = base_sound([word[:-3] + "y"] if word.endswith("ies") else [word[:-1], word[:-2]])
        return sound and sound + ("ɪz" if sound[-1] in HISSING else "s" if sound[-1] in VOICELESS else "z")
    return None


class VerbRecorder(Recorder):
    def phonemes(self, word):
        if word in VERB_READINGS:
            return VERB_READINGS[word]
        try:
            return super().phonemes(word)
        except ValueError:
            sound = with_ending(self, word)
            if not sound:
                raise
            return sound

    def record_sentence(self, text):
        words = re.findall(r"[A-Za-z']+", text)
        sounds = [WEAK.get(word) or self.phonemes(word) for word in words]
        for i, word in enumerate(words):
            if word.lower() == "the":
                following = sounds[i + 1].lstrip("ˈˌ")[0]
                sounds[i] = "ði" if following in VOWEL_SOUNDS else "ðə"
        phonemes = " ".join(sounds) + "."
        audio, durations = self.speak(phonemes, SENTENCE_SPEED)
        # The first and the last duration are silence around the sentence.
        start = max(0, int(durations[0]) * SAMPLES_PER_FRAME - 1200)
        clip = audio[start:].copy()
        level = np.sqrt(np.convolve(clip ** 2, np.ones(240) / 240, "same"))
        loud = np.where(level > level.max() * 0.02)[0]
        clip = clip[max(0, loud[0] - 240):loud[-1] + 720]
        clip[:120] *= np.linspace(0, 1, 120)
        clip[-480:] *= np.linspace(1, 0, 480)
        return clip / np.abs(clip).max() * 0.85


def main():
    model_dir, *texts = sys.argv[1:]
    listed = json.loads(subprocess.run(["node", str(ROOT / "tools/audio/list_verb_audio.js")], capture_output=True, check=True, text=True).stdout)
    todo = texts or [text for text in listed["words"] + listed["sentences"] if not (OUT / f"{slug(text)}.mp3").exists()]
    unknown = set(todo) - set(listed["words"]) - set(listed["sentences"])
    if unknown:
        sys.exit(f"Not played by the app: {sorted(unknown)}")
    recorder = VerbRecorder(model_dir)
    for text in todo:
        save(recorder.record_sentence(text) if " " in text else recorder.record(text), OUT / f"{slug(text)}.mp3")
        print(text, flush=True)


if __name__ == "__main__":
    main()
