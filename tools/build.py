"""Build the offline studio from local sources. Python 3.10+, no packages."""
import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def b64(path):
    return base64.b64encode((ROOT / path).read_bytes()).decode("ascii")


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", r"<\/")


def scene(key):
    """Inline readable GLSL sources into the original JavaScript scene factory."""
    if not re.fullmatch(r"[a-zA-Z]\w*", key):
        raise ValueError(f"Invalid scene ID: {key}")
    code = read(f"film/scenes/{key}.js").rstrip()
    if not code.startswith(f"function {key}(canvas)"):
        raise ValueError(f"Expected a factory named {key}")

    def shader(match):
        return js(read("film/scenes/" + match[1]))

    return re.sub(r'/\*@shader\*/"([\w.]+)"', shader, code)


def build():
    items = json.loads(read("src/themes.json"))
    keys = [row["id"] for row in items]
    if not keys or len(set(keys)) != len(keys):
        raise ValueError("Expected a non-empty list of unique scene IDs")
    if not all(0 <= row["start"] < 15 for row in items):
        raise ValueError("Greeting start must be within the film")

    # Keep factories, previews and time cues in the same order.
    engines = ",\n".join(map(scene, keys))
    thumbs = [b64(f"film/thumbs/{key}.jpg") for key in keys]
    metadata = json.loads(read("film/music.json"))
    song = b64("film/song.m4a")
    if len(metadata["audio"]) != 705:
        raise ValueError("Unexpected AAC sample count")
    app = read("src/app.js").replace("/*@titles*/[]", js([r["title"] for r in items]))
    app = app.replace("/*@starts*/[]", js([r["start"] for r in items]))
    code = "\n".join([
        f"const engines=[\n{engines}\n];",
        f"const thumbs={js(thumbs)};",
        f'const names={js([r["name"] for r in items])};',
        f"let index={js(metadata)};",
        read("src/movie.js").rstrip(),
        read("src/letter.js").rstrip(),
        app.rstrip(),
        f'boot("{song}");',
    ])
    if "</script" in code.lower() or "/*@shader*/" in code:
        raise ValueError("Unresolved shader or unsafe script boundary")
    template = read("src/studio.html").replace("@@CSS@@", read("src/style.css"))
    return template.replace("@@SCRIPT@@", code)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "build" / "index.html")
    target = parser.parse_args().output
    html = build()
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(html.encode("utf-8"))
    print(f"Wrote {target} ({target.stat().st_size:,} bytes)")
