"""Persistent local CPU neural lip-sync worker powered by myned-ai/wav2arkit_cpu (Apache-2.0).

Protocol: newline-delimited JSON on stdin/stdout (UTF-8, no BOM).
Request:  {"id": 1, "b64": "<base64 float32le 16kHz mono>", "gain": true}
Response: {"id": 1, "fps": 30, "frames": N, "b64": "<base64 float32le N*52>", "ms": 23.4}
"""

from __future__ import annotations

import base64
import json
import os
import sys
import time
import numpy as np
import onnxruntime as ort

# Exact mouth/jaw indices matching ARKit 52-blendshape ordering in wav2arkit_cpu
MOUTH_INDICES = (
    22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32,
    33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43,
    44, 45, 46, 47, 48,
)
# Empirically tuned saturation curve for LAM 3D Gaussian Splat heads (avoids soft-tissue lip blur)
MOUTH_GAIN = 10.0
MOUTH_MAX = 0.40
LOWER_DOWN_INDICES = (33, 34)  # mouthLowerDownLeft / mouthLowerDownRight
LOWER_DOWN_MULT = 0.40
# Suppress tiny resting mouth floor noise during silence
SILENCE_PEAK = 0.004


def apply_mouth_gain(frames: np.ndarray) -> np.ndarray:
    """frames: float32 [N, 52]. Mutates and returns saturated blendshapes."""
    out = np.clip(frames, 0.0, 1.0).astype(np.float32, copy=True)
    for idx in MOUTH_INDICES:
        vals = out[:, idx]
        pos = vals > 0.0
        if not np.any(pos):
            continue
        ceil = MOUTH_MAX * (LOWER_DOWN_MULT if idx in LOWER_DOWN_INDICES else 1.0)
        vals[pos] = ceil * (1.0 - np.exp(-MOUTH_GAIN * vals[pos]))
        out[:, idx] = vals
    return out


def main() -> None:
    model_path = os.environ.get("WAV2ARKIT_MODEL_PATH", "")
    if not model_path or not os.path.isfile(model_path):
        local_app = os.environ.get("LOCALAPPDATA", "")
        model_path = os.path.join(
            local_app, "DeutschDeck", "models", "wav2arkit", "wav2arkit_cpu.onnx"
        )
    if not os.path.isfile(model_path):
        sys.stderr.write(f"Model not found: {model_path}\n")
        sys.stderr.flush()
        sys.exit(2)

    threads = max(1, min(8, int(os.environ.get("WAV2ARKIT_THREADS", "6"))))
    so = ort.SessionOptions()
    so.intra_op_num_threads = threads
    so.inter_op_num_threads = 1
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

    t0 = time.perf_counter()
    session = ort.InferenceSession(model_path, sess_options=so, providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name
    # Warm up JIT kernels with 0.5s silence
    session.run([output_name], {input_name: np.zeros((1, 8000), dtype=np.float32)})
    load_ms = (time.perf_counter() - t0) * 1000.0

    # Announce readiness
    sys.stdout.write(json.dumps({"ready": True, "loadMs": round(load_ms, 1), "threads": threads}) + "\n")
    sys.stdout.flush()

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req_id = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            if req.get("cmd") == "quit":
                break
            b64 = req.get("b64", "")
            raw = base64.b64decode(b64)
            usable = len(raw) - (len(raw) % 4)
            if usable < 640:  # < 10ms of 16kHz float32
                sys.stdout.write(
                    json.dumps({"id": req_id, "fps": 30, "frames": 0, "b64": "", "ms": 0.0}) + "\n"
                )
                sys.stdout.flush()
                continue

            audio = np.frombuffer(raw[:usable], dtype=np.float32)
            # Peak check to suppress model floor jitter during pauses
            if float(np.max(np.abs(audio))) < SILENCE_PEAK:
                n_frames = max(1, int(np.ceil(30.0 * (len(audio) / 16000.0))))
                zeros = np.zeros((n_frames, 52), dtype=np.float32)
                sys.stdout.write(
                    json.dumps({
                        "id": req_id,
                        "fps": 30,
                        "frames": n_frames,
                        "b64": base64.b64encode(zeros.tobytes()).decode("ascii"),
                        "ms": 0.0,
                        "silent": True,
                    }) + "\n"
                )
                sys.stdout.flush()
                continue

            t_start = time.perf_counter()
            audio_batch = np.ascontiguousarray(audio.reshape(1, -1), dtype=np.float32)
            pred = session.run([output_name], {input_name: audio_batch})[0][0]  # [N, 52]
            if req.get("gain", True):
                pred = apply_mouth_gain(pred)
            else:
                pred = np.clip(pred, 0.0, 1.0).astype(np.float32)
            elapsed_ms = (time.perf_counter() - t_start) * 1000.0

            payload = base64.b64encode(np.ascontiguousarray(pred, dtype=np.float32).tobytes()).decode("ascii")
            sys.stdout.write(
                json.dumps({
                    "id": req_id,
                    "fps": 30,
                    "frames": int(pred.shape[0]),
                    "b64": payload,
                    "ms": round(elapsed_ms, 1),
                }) + "\n"
            )
            sys.stdout.flush()
        except Exception as exc:
            sys.stdout.write(
                json.dumps({"id": req_id, "error": str(exc)}) + "\n"
            )
            sys.stdout.flush()


if __name__ == "__main__":
    main()
