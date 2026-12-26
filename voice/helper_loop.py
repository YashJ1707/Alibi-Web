"""The protocol both helpers speak with the game server. Offline; no network port.

stdin:  one JSON object per line  {"id": 1, ...}
stdout: {"ready": true} once loaded, then one line per request with the same id, or
        {"id": 1, "error": "..."}. Exits when stdin closes, so it cannot outlive the server.
"""
import json
import os
import queue
import sys
import threading
import warnings


def serve(load):
    """load() returns handle(request) -> dict of what to send back."""
    os.environ["HF_HUB_OFFLINE"] = "1"
    os.environ["TRANSFORMERS_OFFLINE"] = "1"
    warnings.filterwarnings("ignore")

    # Keep stdout for the protocol: anything a library prints goes to stderr instead.
    protocol = os.fdopen(os.dup(1), "w", encoding="utf-8", newline="\n")
    os.dup2(2, 1)
    sys.stdout = sys.stderr

    def send(message):
        protocol.write(json.dumps(message) + "\n")
        protocol.flush()

    requests = queue.Queue()

    def read_requests():
        for line in sys.stdin.buffer:
            requests.put(line)
        os._exit(0)  # the server has gone, even in the middle of a request

    handle = load()
    # Started only now: on Windows a thread blocked on stdin can hang the imports above.
    threading.Thread(target=read_requests, daemon=True).start()
    send({"ready": True})
    while True:
        line = requests.get()
        ident = None
        try:
            request = json.loads(line.decode("utf-8"))
            ident = request["id"]
            send({"id": ident, **handle(request)})
        except Exception as error:  # one bad request must not stop the helper
            send({"id": ident, "error": f"{type(error).__name__}: {error}"[:200]})
