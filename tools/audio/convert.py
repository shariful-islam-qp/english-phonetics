# /// script
# requires-python = ">=3.11,<3.12"
# dependencies = ["chatterbox-tts", "setuptools<81", "soundfile"]
# ///
"""Gives every clip in a folder the voice in voice.wav, keeping the exact speech sounds and timing.

Usage: convert.py IN OUT SEED. Also writes OUT/pitch.json: the middle pitch of each clip in Hz (0 = none found).
"""
import json, sys, warnings
from pathlib import Path

warnings.filterwarnings("ignore")
import librosa, numpy as np, soundfile as sf, torch
from chatterbox.vc import ChatterboxVC

RATE = 24000
GAP = int(0.35 * RATE)
TOTAL = 10 * RATE  # clips are converted in groups of one fixed length: much faster, and a steadier pitch than one by one

src, out, seed = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
device = "mps" if torch.backends.mps.is_available() else "cpu"
model = ChatterboxVC.from_pretrained(device)
model.set_target_voice(str(Path(__file__).with_name("voice.wav")))

groups, at = [[]], GAP
for path in sorted(src.glob("*.wav")):
    x, _ = librosa.load(path, sr=RATE)
    if at + len(x) + GAP > TOTAL:
        groups.append([])
        at = GAP
    groups[-1].append((path.name, at, x))
    at += len(x) + GAP

pitch = {}
for group in groups:
    joined = np.zeros(TOTAL, np.float32)
    for _, start, x in group:
        joined[start:start + len(x)] = x
    sf.write(out / "joined.tmp", joined, RATE, format="WAV")
    torch.manual_seed(seed)
    y = model.generate(str(out / "joined.tmp")).squeeze().numpy()
    for name, start, x in group:
        clip = y[start - int(0.03 * RATE):start + len(x) + int(0.06 * RATE)].copy()
        for n, side in ((int(0.01 * RATE), 1), (int(0.04 * RATE), -1)):
            clip[::side][:n] *= np.linspace(0, 1, n)
        sf.write(out / name, clip, RATE, subtype="PCM_16")
        f0, voiced, _ = librosa.pyin(clip, fmin=100, fmax=800, sr=RATE)
        pitch[Path(name).stem] = float(np.median(f0[voiced])) if voiced.any() else 0
(out / "joined.tmp").unlink(missing_ok=True)
(out / "pitch.json").write_text(json.dumps(pitch))
