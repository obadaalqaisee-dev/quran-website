"""English narration for scripts/render_narrated_reels.mjs, spoken offline by Kokoro (Apache-2.0).

    pip install sherpa-onnx numpy
    python3 scripts/narrate_reels.py <model dir> <lines.json> <out dir>

<model dir> is the unpacked kokoro-en-v0_19 of https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models.
<lines.json> comes from `node scripts/render_narrated_reels.mjs --lines <file>`. For each clip this writes <name>.wav and
<name>.json (the start and end of each line, in seconds).
"""

import json
import sys
import wave
from pathlib import Path

import numpy as np
import sherpa_onnx

VOICE = 9  # bm_george
LEAD, GAP, TAIL = 0.7, 0.55, 1.6

model, lines, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True)
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
        model=str(model / "model.onnx"), voices=str(model / "voices.bin"),
        tokens=str(model / "tokens.txt"), data_dir=str(model / "espeak-ng-data")),
    num_threads=4)))

for name, texts in json.loads(lines.read_text("utf-8")).items():
    parts, times, at = [np.zeros(int(LEAD * tts.sample_rate), np.float32)], [], LEAD
    for text in texts:
        sound = np.asarray(tts.generate(text, sid=VOICE, speed=0.92).samples, np.float32)
        loud = np.flatnonzero(np.abs(sound) > 0.01)
        sound = sound[max(0, loud[0] - 600): loud[-1] + 2400]
        times.append([at, at + len(sound) / tts.sample_rate])
        gap = np.zeros(int(GAP * tts.sample_rate), np.float32)
        parts += [sound, gap]
        at += (len(sound) + len(gap)) / tts.sample_rate
    sound = np.concatenate([*parts, np.zeros(int(TAIL * tts.sample_rate), np.float32)])
    with wave.open(str(out / f"{name}.wav"), "wb") as f:
        f.setparams((1, 2, tts.sample_rate, 0, "NONE", ""))
        f.writeframes((np.clip(sound, -1, 1) * 32767).astype(np.int16).tobytes())
    (out / f"{name}.json").write_text(json.dumps({"lines": times, "total": len(sound) / tts.sample_rate}))
    print(name, round(len(sound) / tts.sample_rate, 1), "s")
