# Word recordings

`audio/words/` holds one MP3 for every word in `vocab.json`. The voice is
synthetic, not a person: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)
(Apache 2.0), American voice `af_heart`. American pronunciations come from the
[misaki](https://github.com/hexgrad/misaki) dictionary, with corrections in
`OVERRIDES`.

After adding a word to `vocab.json`, record it:

1. `pip install numpy onnx onnxruntime`, and install `ffmpeg`.
2. Put these in one folder:
   - `model.onnx` (from `onnx/`), `tokenizer.json` and `af_heart.bin` (from
     `voices/`) of [onnx-community/Kokoro-82M-v1.0-ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
   - `us_gold.json` and `us_silver.json` from `misaki/data` in the `misaki` package
3. `python tools/audio/build_words.py THAT_FOLDER`
4. Listen to the new file. If it sounds wrong, add another take to `TAKES` and
   run the command again with the word at the end.

## 動詞變化

The changed verbs (`studied`) and the sentences of 動詞變化 are in `audio/words/`
too. After changing a verb or a sentence in `verbs.js`, run
`python tools/audio/build_verbs.py THAT_FOLDER`. It asks `list_verb_audio.js`
(Node.js) what the app plays and records what has no file yet.

A word without a recording still works: the app falls back to browser speech.
