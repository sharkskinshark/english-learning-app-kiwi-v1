"""Record the texts of the holiday pages (讀一讀), one file per sentence, in both voices.

They go into audio/words/ and audio/words-gb/ like every other word. See README.md
in this folder for the setup. Run from the repository root:

    python tools/audio/build_holidays.py us MODEL_DIR [sentence ...]
    python tools/audio/build_holidays.py gb [sentence ...]

With no sentence it records only what has no file yet.
"""
import json
import re
import subprocess
import sys

from build_words import OUT as US_OUT, ROOT, save, slug

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = {2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety"}
ORDINALS = {"one": "first", "two": "second", "three": "third", "five": "fifth", "eight": "eighth", "nine": "ninth", "twelve": "twelfth", "twenty": "twentieth", "thirty": "thirtieth"}
# Kokoro phonemes where the dictionary has none, or another reading.
US_READINGS = {"A": "ə", "yang": "jˈɑŋ", "Teng": "tˈʌŋ", "Hui": "hwˈA"}
# (text, seed) for a British sentence that needs another try.
GB_TAKES = {
    "A baby who is born in the Year of the Monkey is a Monkey.": ("A baby who is born in the Year of the Monkey is a Monkey.", 1),
    "On that day, the Year of the Rat begins!": ("On that day, the Year of the Rat begins!", 1),
}


def number(n):
    if n < 20:
        return ONES[n]
    return TENS[n // 10] + (f" {ONES[n % 10]}" if n % 10 else "")


def ordinal(n):
    *first, last = number(n).split()
    return " ".join([*first, ORDINALS.get(last, last + "th")])


def spoken(text):
    """February 27, 1947 -> February twenty seventh, nineteen forty seven."""
    text = re.sub(r"\b(\d\d)(\d\d)\b", lambda m: f"{number(int(m[1]))} {number(int(m[2]))}", text)
    text = re.sub(r"\b\d{1,2}\b", lambda m: ordinal(int(m[0])), text)
    return text.replace("half-mast", "half mast").replace("羊", "yang").replace("Teng-hui", "Teng Hui")


def make_american(model_dir):
    from build_verbs import VerbRecorder

    class Recorder(VerbRecorder):
        def phonemes(self, word):
            return US_READINGS.get(word) or super().phonemes(word)

    recorder = Recorder(model_dir)
    return lambda text: recorder.record_sentence(spoken(text))


def make_british():
    from build_words_gb import Recorder
    recorder = Recorder()
    return lambda text: recorder.record(text, GB_TAKES.get(text) or (spoken(text).replace("yang", "yahng").replace("Teng Hui", "Tung Hway"), 0))


def main():
    voice, *names = sys.argv[1:]
    listed = json.loads(subprocess.run(["node", str(ROOT / "tools/audio/list_holiday_audio.js")], capture_output=True, check=True, text=True).stdout)
    if voice == "us":
        out, record = US_OUT, make_american(names.pop(0))
    else:
        out, record = ROOT / "audio" / "words-gb", make_british()
    unknown = set(names) - set(listed)
    if unknown:
        sys.exit(f"Not played by the app: {sorted(unknown)}")
    for text in names or [text for text in listed if not (out / f"{slug(text)}.mp3").exists()]:
        save(record(text), out / f"{slug(text)}.mp3")
        print(text, flush=True)


if __name__ == "__main__":
    main()
