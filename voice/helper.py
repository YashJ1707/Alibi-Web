"""Speaks one request at a time for the game server. Offline; no network port.

stdin:  one JSON object per line  {"id": 1, "voice": "en_priya", "speed": 1.0, "text": "..."}
stdout: {"ready": true} once loaded, then one line per request {"id": 1, "wav": "<base64>"} or
        {"id": 1, "error": "..."}. Exits when stdin closes, so it cannot outlive the server.
"""
import base64
import io
import json
import os
import queue
import re
import sys
import threading
import warnings
import wave

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"
warnings.filterwarnings("ignore")

# Keep stdout for the protocol: anything a library prints goes to stderr instead.
protocol = os.fdopen(os.dup(1), "w", encoding="utf-8", newline="\n")
os.dup2(2, 1)
sys.stdout = sys.stderr

VOICES = ("en_priya", "hi_shivani", "en_arjun", "en_dev")
RATE = 24000
DEVANAGARI = re.compile(r"[\u0900-\u097F]")


def send(message):
    protocol.write(json.dumps(message) + "\n")
    protocol.flush()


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


def read_requests(requests):
    for line in sys.stdin.buffer:
        requests.put(line)
    os._exit(0)  # the server has gone, even in the middle of a sentence


def main():
    speak = load(sys.argv[1], int(sys.argv[2]))
    requests = queue.Queue()
    # Started only now: on Windows a thread blocked on stdin can hang the imports above.
    threading.Thread(target=read_requests, args=(requests,), daemon=True).start()
    send({"ready": True})
    while True:
        line = requests.get()
        ident = None
        try:
            request = json.loads(line.decode("utf-8"))
            ident = request["id"]
            if request["voice"] not in VOICES:
                raise ValueError("unknown voice")
            wav = speak(request["voice"], float(request["speed"]), str(request["text"]))
            send({"id": ident, "wav": base64.b64encode(wav).decode("ascii")})
        except Exception as error:  # one bad request must not stop the helper
            send({"id": ident, "error": f"{type(error).__name__}: {error}"[:200]})


if __name__ == "__main__":
    main()
