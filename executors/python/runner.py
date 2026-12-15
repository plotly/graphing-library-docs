"""Run plotly.py tutorial examples for the plotly_py executor.

Protocol: one JSON request per line on stdin and one JSON reply per line on stdout.

  request: {"id": 1, "code": "...", "seed": "page#example", "timeout": 60}
  reply:   {"id": 1, "ok": true, "figure": {...}} or {"id": 1, "ok": false, "error": "..."}

The daemon imports the heavy packages once. Then it forks a child for each example, so one example
cannot change the state of the next. A child fails when the example never shows a figure or shows more
than one, because an artifact holds a single figure.
"""
import ast
import email.message
import hashlib
import io
import json
import os
import random
import signal
import sys
import traceback
import urllib.request
import urllib.response
from pathlib import Path

import numpy as np
import pandas as pd  # noqa: F401  imported once so that every child inherits it
import plotly
import plotly.basedatatypes as basedatatypes
import plotly.graph_objects as go  # noqa: F401
import plotly.io as pio

# Downloads go to a cache, so repeated runs work offline and give the same data
CACHE = Path(os.environ.get("PLOTLY_EXAMPLES_CACHE", ".cache/python-http")).resolve()
REAL_URLOPEN = urllib.request.urlopen


def cached_urlopen(target, *args, **kwargs):
    """urlopen that stores the body of every http(s) GET on disk"""
    url = target if isinstance(target, str) else target.full_url
    method = "GET" if isinstance(target, str) else target.get_method()
    if not url.startswith(("http://", "https://")) or method != "GET":
        return REAL_URLOPEN(target, *args, **kwargs)
    file = CACHE / hashlib.sha256(url.encode()).hexdigest()
    if not file.exists():
        with REAL_URLOPEN(target, *args, **kwargs) as response:
            body = response.read()
        CACHE.mkdir(parents=True, exist_ok=True)
        file.write_bytes(body)
    return urllib.response.addinfourl(io.BytesIO(file.read_bytes()), email.message.Message(), url, 200)


urllib.request.urlopen = cached_urlopen


class ExampleError(Exception):
    """An example broke a rule of the artifact format"""


def seed_everything(seed: str) -> None:
    """Seed the generators that examples use, from the page and example name and never from the code"""
    value = int(hashlib.sha256(seed.encode()).hexdigest()[:8], 16)
    random.seed(value)
    np.random.seed(value)
    # default_rng() with no seed would draw new data on every run. RandomState stays as it is, because libraries
    # test objects with isinstance(x, np.random.RandomState), and a replacement would break that test.
    real_default_rng = np.random.default_rng
    np.random.default_rng = lambda s=None: real_default_rng(value if s is None else s)


def run_example(code: str, seed: str, setup: list | None = None) -> dict:
    seed_everything(seed)
    setup = setup or []
    shown: list = []

    def capture(figure, *args, **kwargs):
        config = kwargs.get("config")
        shown.append((figure, config))

    # Showing a figure records it. A figure never opens a browser or a renderer here.
    basedatatypes.BaseFigure.show = lambda self, *a, **k: capture(self, *a, **k)
    pio.show = lambda fig, *a, **k: capture(fig if isinstance(fig, basedatatypes.BaseFigure) else go.Figure(fig), *a, **k)

    namespace: dict = {"__name__": "__main__"}
    # The earlier fences of the page run first, as the cells of a notebook do. Their figures are ignored.
    # A fence that fails is skipped. It is reported as failing in its own right, and an example that needs
    # what it defined fails with its own error.
    for cell in setup:
        try:
            exec(compile(ast.parse(cell, "setup.py"), "setup.py", "exec"), namespace)
        except BaseException:  # noqa: BLE001
            pass
        shown.clear()
    tree = ast.parse(code, "example.py")
    # A notebook shows the value of the last expression, so a bare `fig` at the end counts as showing it
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    exec(compile(tree, "example.py", "exec"), namespace)
    if last is not None:
        value = eval(compile(ast.Expression(last.value), "example.py", "eval"), namespace)
        if isinstance(value, basedatatypes.BaseFigure):
            shown.append((value, None))
    if not shown:
        raise ExampleError("the example never shows a figure; end it with fig.show()")
    if len(shown) > 1:
        raise ExampleError(f"the example shows {len(shown)} figures. An artifact holds one, so split the example into one fence for each figure")
    figure, config = shown[0]
    spec = json.loads(pio.to_json(figure))
    out = {"data": spec.get("data", []), "layout": spec.get("layout", {})}
    if config:
        out["config"] = config
    if spec.get("frames"):
        out["frames"] = spec["frames"]
    return out


def describe(error: BaseException) -> str:
    """The error with the line of the example that raised it"""
    line = None
    for frame in traceback.extract_tb(error.__traceback__):
        if frame.filename == "example.py":
            line = frame.lineno
    where = f" (line {line} of the example)" if line else ""
    return f"{type(error).__name__}: {error}{where}"


def child(request: dict, write_fd: int) -> None:
    """Run one example in a forked process and write the reply to the pipe"""
    devnull = os.open(os.devnull, os.O_WRONLY)
    os.dup2(devnull, 1)
    os.dup2(devnull, 2)

    def on_timeout(*_):
        raise TimeoutError(f"the example took longer than {request['timeout']} seconds")

    signal.signal(signal.SIGALRM, on_timeout)
    signal.alarm(int(request["timeout"]))
    try:
        reply = {"id": request["id"], "ok": True, "figure": run_example(request["code"], request["seed"], request.get("setup", []))}
    except BaseException as error:  # noqa: BLE001  every failure becomes a reply
        reply = {"id": request["id"], "ok": False, "error": describe(error)}
    with os.fdopen(write_fd, "w") as pipe:
        pipe.write(json.dumps(reply))
    os._exit(0)


def main() -> None:
    out = sys.stdout
    out.write(json.dumps({"ready": True, "python": sys.version.split()[0], "plotly": plotly.__version__}) + "\n")
    out.flush()
    for line in sys.stdin:
        if not line.strip():
            continue
        request = json.loads(line)
        read_fd, write_fd = os.pipe()
        pid = os.fork()
        if pid == 0:
            os.close(read_fd)
            child(request, write_fd)
        os.close(write_fd)
        with os.fdopen(read_fd) as pipe:
            text = pipe.read()
        os.waitpid(pid, 0)
        reply = text or json.dumps({"id": request["id"], "ok": False, "error": "the example process crashed"})
        out.write(reply + "\n")
        out.flush()


if __name__ == "__main__":
    main()
