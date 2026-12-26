"""Writes down one recording at a time for the game server (protocol in helper_loop.py).

request: {"id": 1, "wav": "<base64 16 kHz mono 16-bit WAV, 30 s at most>"}
reply:   {"id": 1, "text": "..."}
Nothing it hears is saved or printed.
"""
import base64
import io
import os
import sys
import wave

# -I leaves this folder off the path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from helper_loop import serve  # noqa: E402

RATE = 16000
# Quieter than this is silence, which the model would fill with words nobody said.
SILENCE = 0.01


def load(model_dir, threads):
    import numpy
    import torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor

    torch.set_num_threads(threads)
    processor = WhisperProcessor.from_pretrained(model_dir, local_files_only=True)
    model = WhisperForConditionalGeneration.from_pretrained(model_dir, local_files_only=True, use_safetensors=True).eval()

    def write_down(samples):
        features = processor(samples, sampling_rate=RATE, return_tensors="pt").input_features
        with torch.inference_mode():
            tokens = model.generate(features)
        return processor.batch_decode(tokens, skip_special_tokens=True)[0].strip()

    def handle(request):
        with wave.open(io.BytesIO(base64.b64decode(request["wav"])), "rb") as w:
            if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, RATE) or w.getnframes() > 30 * RATE:
                raise ValueError("not a 16 kHz mono recording of 30 s or less")
            samples = numpy.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(numpy.float32) / 32768
        if not samples.size or float(numpy.abs(samples).max()) < SILENCE:
            return {"text": ""}
        return {"text": write_down(samples)}

    # Warm up everything that loads on first use, before anything is waiting.
    write_down(numpy.zeros(RATE, dtype=numpy.float32))
    return handle


if __name__ == "__main__":
    serve(lambda: load(sys.argv[1], int(sys.argv[2])))
