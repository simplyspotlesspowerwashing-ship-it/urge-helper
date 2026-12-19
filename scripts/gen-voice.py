"""Voice-over for watch cards: one MP3 per caption, plus content/program/voice.json.

Uses Kokoro-82M (Apache-2.0), run locally through kokoro-onnx. Only captions that are new or
changed are generated; MP3s no caption uses any more are deleted.

  python3 -m venv .tts && .tts/bin/pip install kokoro-onnx soundfile
  Download onnx/model.onnx and voices/am_michael.bin from huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX
  UH_TTS_MODEL=<that folder> .tts/bin/python scripts/gen-voice.py
"""
import hashlib, json, os, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The same voice and pace as the Urge session's recorded lines (public/voice/), so the app has one voice.
VOICE = "am_michael"
SPEED = 0.9
OUT = os.path.join(ROOT, "public", "voice", "watch")
MANIFEST = os.path.join(ROOT, "content", "program", "voice.json")
# Words the voice reads better spelled out. Captions on screen stay as written.
SAY_AS = {"a 9 ": "a nine ", "'21 days'": "twenty-one days"}


def spoken(text: str) -> str:
    for a, b in SAY_AS.items():
        text = text.replace(a, b)
    return text


def key(text: str) -> str:
    return hashlib.sha1(f"{VOICE}|{SPEED}|{spoken(text)}".encode()).hexdigest()[:12]


def main() -> None:
    captions = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "scripts", "voice-captions.mjs")], cwd=ROOT))
    old = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    os.makedirs(OUT, exist_ok=True)
    todo = [c for c in captions if c not in old or old[c]["f"] != f"{key(c)}.mp3" or not os.path.exists(os.path.join(OUT, old[c]["f"]))]
    if todo:
        from kokoro_onnx import Kokoro
        import soundfile as sf

        model = os.environ.get("UH_TTS_MODEL")
        if not model:
            sys.exit("Set UH_TTS_MODEL to the folder with model.onnx and voices.bin")
        voices = os.path.join(tempfile.mkdtemp(), "voices.npz")
        np.savez(voices, **{VOICE: np.fromfile(os.path.join(model, f"{VOICE}.bin"), dtype=np.float32).reshape(-1, 1, 256)})
        tts = Kokoro(os.path.join(model, "model.onnx"), voices)
        for c in todo:
            audio, sr = tts.create(spoken(c), voice=VOICE, speed=SPEED, lang="en-us")
            with tempfile.NamedTemporaryFile(suffix=".wav") as w:
                sf.write(w.name, audio, sr)
                f = f"{key(c)}.mp3"
                # Mono speech at 64 kbps: small, and clear on a phone speaker.
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w.name, "-af", "apad=pad_dur=0.15", "-ac", "1", "-b:a", "64k", os.path.join(OUT, f)], check=True)
            print("voiced", f, c[:60])
    manifest = {}
    for c in captions:
        f = f"{key(c)}.mp3"
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(OUT, f)]))
        manifest[c] = {"f": f, "ms": round(dur * 1000)}
    for name in os.listdir(OUT):
        if name.endswith(".mp3") and name not in {v["f"] for v in manifest.values()}:
            os.remove(os.path.join(OUT, name))
            print("removed", name)
    with open(MANIFEST, "w") as fh:
        json.dump(dict(sorted(manifest.items())), fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print(len(manifest), "captions voiced")


if __name__ == "__main__":
    main()
