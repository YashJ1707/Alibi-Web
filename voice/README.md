# Suspect voices and listening

Optional. With it, suspects say their lines aloud, and the game can write down what you say into the
microphone, both using models that run on this computer. Without it the game is the same, in text,
with the browser's own speech to text. Nothing here sends anything anywhere, and after setup nothing
is downloaded.

## Set up

```bash
npm run voice:setup
```

64-bit Windows only for now. It downloads about 900 MB and uses about 1.8 GB of disk, all inside
`.voice/` in this folder: a portable Python, CPU-only PyTorch, the voice model and the
speech-to-text model. Nothing is installed system-wide and no administrator rights are needed. If it
stops part way, run it again. Voices that are already installed are kept as they are, so running it
again after an update only adds what is missing. Then start the game as usual.

To remove both, delete the `.voice` folder. To keep them installed but switched off, set
`ALIBI_VOICE=0` (the suspects' voices) or `ALIBI_LISTEN=0` (listening) before starting the game.

While the game runs, a helper process holds the model in about 1.5 GB of memory. It takes some
seconds to load; until then, and if it fails, lines are shown without sound.

## Listening

The browser's speech service is used first. If it cannot be reached, is refused or does not exist,
the page records you instead (16 kHz mono, 30 seconds at most), sends that to the game server on this
computer, and puts the words in the text box for you to edit. The page remembers this; to try the
browser's service again, remove `alibi.listen` from the page's local storage.

The recording is held in memory only: it is not saved or logged. A second helper process (`listen.py`,
[Whisper base.en](https://huggingface.co/openai/whisper-base.en) at a pinned revision, each file
checked by sha256) does the writing down, one recording at a time. It understands English; Hindi and
Marathi words and names may need correcting.

## Pronunciation

Suspects write Hindi and Marathi in Latin letters. `words.ts` is the list of words that are turned
into Devanagari for the voice; anything not listed is read as English. The text on screen is never
changed. To fix a word the voice says badly, add it to that list.

## Checking the real models

`npm test` needs neither Python nor the models. To time the real voice, and optionally keep the audio:

```bash
node voice/check.ts some-folder
```

To time listening, with the suspect voices standing in for you:

```bash
node voice/check-listen.ts
```

## Licences

- Voice model [goonj-1-82M](https://huggingface.co/BH-Builds/goonj-1-82M): Apache 2.0 according to
  its model card. Note that its training audio is synthetic, made with ElevenLabs and Fish Audio S2
  Pro. Fish Audio's [research licence](https://huggingface.co/fishaudio/s2-pro/blob/main/LICENSE.md)
  allows non-commercial use only, and the
  [dataset card](https://huggingface.co/datasets/BH-Builds/mac-audio) asks that those services'
  terms be reviewed before commercial use. Treat these voices as fine for personal play, and check
  properly before selling anything that uses them.
- Base model [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and the `kokoro` and `misaki`
  packages: Apache 2.0.
- Speech-to-text model [Whisper base.en](https://huggingface.co/openai/whisper-base.en): Apache 2.0
  according to its model card. `transformers`: Apache 2.0.
- [espeak-ng](https://github.com/espeak-ng/espeak-ng) (pronunciation, installed with the packages):
  GPL-3.0.
- PyTorch: BSD 3-clause. spaCy and `en_core_web_sm`: MIT. uv: MIT or Apache 2.0.
- The other Python packages in `requirements.lock` have their own licences, installed with them
  under `.voice/venv`.
