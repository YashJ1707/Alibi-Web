# Suspect voices

Optional. With it, suspects say their lines aloud, using a voice model that runs on this computer.
Without it the game is the same, in text. Nothing is sent anywhere, and after setup nothing is
downloaded.

## Set up

```bash
npm run voice:setup
```

64-bit Windows only for now. It downloads about 600 MB and uses about 1.4 GB of disk, all inside
`.voice/` in this folder: a portable Python, CPU-only PyTorch and the voice model. Nothing is
installed system-wide and no administrator rights are needed. If it stops part way, run it again.
Then start the game as usual.

To remove the voices, delete the `.voice` folder. To keep them installed but switched off, set
`ALIBI_VOICE=0` before starting the game.

While the game runs, a helper process holds the model in about 1.5 GB of memory. It takes some
seconds to load; until then, and if it fails, lines are shown without sound.

## Pronunciation

Suspects write Hindi and Marathi in Latin letters. `words.ts` is the list of words that are turned
into Devanagari for the voice; anything not listed is read as English. The text on screen is never
changed. To fix a word the voice says badly, add it to that list.

## Checking the real voice

`npm test` needs neither Python nor the model. To time the real voice, and optionally keep the audio:

```bash
node voice/check.ts some-folder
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
- [espeak-ng](https://github.com/espeak-ng/espeak-ng) (pronunciation, installed with the packages):
  GPL-3.0.
- PyTorch: BSD 3-clause. spaCy and `en_core_web_sm`: MIT. uv: MIT or Apache 2.0.
- The other Python packages in `requirements.lock` have their own licences, installed with them
  under `.voice/venv`.
