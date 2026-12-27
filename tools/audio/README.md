# Word recordings

Every word in `vocab.json` has one MP3 per voice. Both voices are synthetic, not
people:

| Folder | Voice | Made with |
| --- | --- | --- |
| `audio/words/` | American female, `af_heart` | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). Pronunciations come from the [misaki](https://github.com/hexgrad/misaki) dictionary, with corrections in `OVERRIDES` |
| `audio/words-gb/` | British male, `charles` | [Pocket TTS](https://huggingface.co/kyutai/pocket-tts-without-voice-cloning) by Kyutai (CC BY 4.0). The voice follows speaker p254 (21, Surrey) of the [CSTR VCTK Corpus](https://datashare.ed.ac.uk/handle/10283/3443) (CC BY 4.0) |

After adding a word to `vocab.json`, record it in both voices:

1. `pip install numpy onnx onnxruntime pocket-tts`, and install `ffmpeg`.
2. For the American voice, put these in one folder:
   - `model.onnx` (from `onnx/`), `tokenizer.json` and `af_heart.bin` (from
     `voices/`) of [onnx-community/Kokoro-82M-v1.0-ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
   - `us_gold.json` and `us_silver.json` from `misaki/data` in the `misaki` package
3. `python tools/audio/build_words.py THAT_FOLDER`
4. `python tools/audio/build_words_gb.py` (downloads its model by itself)
5. Listen to the new files. If one sounds wrong, add another take to `TAKES` in
   its script and run the command again with the word at the end.

## 動詞變化

The changed verbs (`studied`) and the sentences of 動詞變化 are in both folders
too. After changing a verb or a sentence in `verbs.js` or a story in
`verbstories.js`, run `python tools/audio/build_verbs.py THAT_FOLDER` for the
American voice and `python tools/audio/build_verbs_gb.py` for the British one.
Both ask `list_verb_audio.js` (Node.js) what the app plays and record what has no
file yet.

## 節日短文

The sentences of 讀一讀 on the holiday pages are in both folders, one file per
sentence. After changing a text in `holidaystories.js`, run
`python tools/audio/build_holidays.py us THAT_FOLDER` and
`python tools/audio/build_holidays.py gb`. They record what has no file yet: the
Lunar New Year sentences cover every year of the table in `zodiac.js`.

A word without a British recording plays the American one. A word without any
recording falls back to browser speech.

## 日常生活

The new words and all sentences of `routinestories.js` are recorded by
`build_routines.py`, into the same two folders:

- `python tools/audio/build_routines.py us FOLDER_OF_STEP_2`: the American voice above.
- `python tools/audio/build_routines.py gb`: the voice `charles` of
  [Pocket TTS](https://github.com/kyutai-labs/pocket-tts), a British man of the
  CSTR VCTK Corpus. It needs `pip install pocket-tts`.

Texts at the end of the command limit it to those. The comic pictures are drawn
by `tools/routines/draw.py` and turned into WebP files by `tools/routines/render.js`.
Run `tools/build-phonetics.js` after adding a word.
