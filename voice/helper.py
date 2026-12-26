"""Speaks one request at a time for the game server (protocol in helper_loop.py).

request: {"id": 1, "voice": "en_priya", "speed": 1.0, "text": "..."}
reply:   {"id": 1, "wav": "<base64>"}
"""
import base64
import io
import os
import re
import sys
import wave

# -I leaves this folder off the path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helper_loop import serve  # noqa: E402

VOICES = ("en_priya", "hi_shivani", "en_arjun", "en_dev")
RATE = 24000
DEVANAGARI = re.compile(r"[\u0900-\u097F]")


def load(model_dir, threads):
    import torch
    from kokoro import KModel
    from misaki import en, espeak

    torch.set_num_threads(threads)
    model = KModel(repo_id="hexgrad/Kokoro-82M", config=os.path.join(model_dir, "config.json"),
                   model=os.path.join(model_dir, "kokoro_hindi_final.pth")).eval()
    packs = {v: torch.load(os.path.join(model_dir, "voices", v + ".pt"), map_location="cpu", weights_only=True)
             for v in VOICES}
    english = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))
    hindi = espeak.EspeakG2P(language="hi")

    def phonemes(text):
        """Devanagari words go to the Hindi reader, everything else to the English one."""
        runs = []  # [is_hindi, words, sound added after]
        for token in text.split():
            hi = bool(DEVANAGARI.search(token))
            suffix = ""
            if hi and "'s" in token.lower():  # an English possessive on a Hindi word
                token, suffix = re.sub(r"'[sS]", "", token), "z"
            if runs and runs[-1][0] == hi and not runs[-1][2]:
                runs[-1][1].append(token)
                runs[-1][2] = suffix
            else:
                runs.append([hi, [token], suffix])
        out = []
        for hi, words, suffix in runs:
            ps = (hindi if hi else english)(" ".join(words))[0].strip()
            if suffix:
                body = ps.rstrip(".,!?;:")
                ps = body + suffix + ps[len(body):]
            out.append(ps)
        return " ".join(out)

    def synthesize(ps, pack, speed):
        # The model takes at most 510 sounds at once.
        if len(ps) > 500:
            cut = ps.rfind(" ", 0, 500)
            cut = cut if cut > 0 else 500
            return torch.cat([synthesize(ps[:cut], pack, speed), synthesize(ps[cut:].strip(), pack, speed)])
        known = sum(1 for p in ps if p in model.vocab)
        if not known:
            return torch.zeros(RATE // 10)
        with torch.inference_mode():
            return model(ps, pack[known - 1], speed=speed)

    def speak(voice, speed, text):
        audio = synthesize(phonemes(text), packs[voice], speed)
        data = io.BytesIO()
        with wave.open(data, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes((audio.clamp(-1, 1) * 32767).short().numpy().tobytes())
        return data.getvalue()

    # Warm up everything that loads on first use, before anything is waiting.
    speak("en_priya", 1.0, "Hello, साहेब. It is 2019.")
    return speak


def main():
    speak = load(sys.argv[1], int(sys.argv[2]))

    def handle(request):
        if request["voice"] not in VOICES:
            raise ValueError("unknown voice")
        wav = speak(request["voice"], float(request["speed"]), str(request["text"]))
        return {"wav": base64.b64encode(wav).decode("ascii")}

    return handle


if __name__ == "__main__":
    serve(main)
