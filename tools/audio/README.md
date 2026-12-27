# Word recordings

Every word in `vocab.json` has one MP3 per voice. Both voices are synthetic, not
people:

| Folder | Voice | Made with |
| --- | --- | --- |
| `audio/words/` | American female, `af_heart` | [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). Pronunciations come from the [misaki](https://github.com/hexgrad/misaki) dictionary, with corrections in `OVERRIDES` |
| `audio/words-gb/` | British male, speaker p243 (22, London) | [Piper](https://github.com/OHF-Voice/piper1-gpl) with the [en_GB-vctk-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/vctk/medium) voice, trained on the [CSTR VCTK Corpus](https://datashare.ed.ac.uk/handle/10283/3443) (CC BY 4.0). Pronunciations come from eSpeak NG, with corrections in `OVERRIDES` |

After adding a word to `vocab.json`, record it in both voices:

1. `pip install numpy onnx onnxruntime piper-tts`, and install `ffmpeg`.
2. For the American voice, put these in one folder:
   - `model.onnx` (from `onnx/`), `tokenizer.json` and `af_heart.bin` (from
     `voices/`) of [onnx-community/Kokoro-82M-v1.0-ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
   - `us_gold.json` and `us_silver.json` from `misaki/data` in the `misaki` package
3. `python tools/audio/build_words.py THAT_FOLDER`
4. For the British voice, put `en_GB-vctk-medium.onnx` and
   `en_GB-vctk-medium.onnx.json` in a folder and run
   `python tools/audio/build_words_gb.py THAT_FOLDER`
5. Listen to the new files. If one sounds wrong, add another take to `TAKES` in
   its script and run the command again with the word at the end.

## 動詞變化

The changed verbs (`studied`) and the sentences of 動詞變化 are in `audio/words/`
too. They exist in the American voice only. After changing a verb or a
sentence in `verbs.js` or a story in `verbstories.js`, run
`python tools/audio/build_verbs.py THAT_FOLDER`. It asks `list_verb_audio.js`
(Node.js) what the app plays and records what has no file yet.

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
