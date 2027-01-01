/**
 * Persistent Node bridge to the local ARM64 CPU `wav2arkit_cpu` neural lip-sync worker.
 * Converts raw 16 kHz mono float32 audio into exact 30 fps 52-blendshape ARKit motion
 * (~23 ms per 200 ms live chunk, ~250 ms per 5 s sentence on Snapdragon X Elite).
 */

import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKER_SCRIPT = path.resolve(__dirname, "wav2arkitWorker.py");

export interface Wav2ArkitResult {
  fps: number;
  frames: number;
  b64: string;
  ms: number;
  silent?: boolean;
}

interface PendingReq {
  resolve: (res: Wav2ArkitResult) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

function resolvePaths(): { pythonPath: string; modelPath: string } | null {
  const localAppData = process.env.LOCALAPPDATA || "";
  const modelPath =
    process.env.WAV2ARKIT_MODEL_PATH ||
    path.join(localAppData, "DeutschDeck", "models", "wav2arkit", "wav2arkit_cpu.onnx");
  if (!fs.existsSync(modelPath) || !fs.existsSync(WORKER_SCRIPT)) {
    return null;
  }
  const venvPy = path.join(localAppData, "DeutschDeck", "wav2arkit-venv", "Scripts", "python.exe");
  const pythonPath =
    process.env.WAV2ARKIT_PYTHON_PATH ||
    (fs.existsSync(venvPy) ? venvPy : "");
  if (!pythonPath) return null;
  return { pythonPath, modelPath };
}

class Wav2ArkitService {
  private proc: ChildProcessWithoutNullStreams | null = null;
  private startPromise: Promise<void> | null = null;
  private ready = false;
  private nextId = 1;
  private pending = new Map<number, PendingReq>();

  isAvailable(): boolean {
    return resolvePaths() !== null;
  }

  private async ensureStarted(): Promise<void> {
    if (this.proc && this.ready && !this.proc.killed) return;
    if (this.startPromise) return this.startPromise;

    const resolved = resolvePaths();
    if (!resolved) {
      throw new Error("Local wav2arkit neural lip-sync model is not installed.");
    }

    this.startPromise = new Promise<void>((resolve, reject) => {
      const child = spawn(resolved.pythonPath, ["-u", WORKER_SCRIPT], {
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true,
        env: {
          ...process.env,
          WAV2ARKIT_MODEL_PATH: resolved.modelPath,
          PYTHONUTF8: "1",
        },
      });
      this.proc = child;
      this.ready = false;

      let settled = false;
      const rl = readline.createInterface({ input: child.stdout });
      const startupTimer = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.startPromise = null;
          this.shutdown();
          reject(new Error("wav2arkit worker startup timed out."));
        }
      }, 20_000);

      rl.on("line", (line) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(line) as Record<string, unknown>;
        } catch {
          return;
        }
        if (msg.ready && !settled) {
          settled = true;
          this.ready = true;
          clearTimeout(startupTimer);
          resolve();
          return;
        }
        const id = typeof msg.id === "number" ? msg.id : -1;
        const p = this.pending.get(id);
        if (!p) return;
        this.pending.delete(id);
        clearTimeout(p.timer);
        if (typeof msg.error === "string") {
          p.reject(new Error(msg.error));
        } else {
          p.resolve({
            fps: Number(msg.fps ?? 30),
            frames: Number(msg.frames ?? 0),
            b64: String(msg.b64 ?? ""),
            ms: Number(msg.ms ?? 0),
            silent: Boolean(msg.silent),
          });
        }
      });

      child.stderr.on("data", () => {
        // Suppress noisy ONNX Runtime C++ info chatter
      });

      const onExit = () => {
        clearTimeout(startupTimer);
        this.ready = false;
        this.proc = null;
        this.startPromise = null;
        for (const [, p] of this.pending) {
          clearTimeout(p.timer);
          p.reject(new Error("wav2arkit worker exited."));
        }
        this.pending.clear();
        if (!settled) {
          settled = true;
          reject(new Error("wav2arkit worker exited before ready."));
        }
      };

      child.on("error", onExit);
      child.on("exit", onExit);
    });

    return this.startPromise;
  }

  /** Pre-warms the local model asynchronously so the first sentence feels instant. */
  warmup(): void {
    if (process.env.NODE_ENV === "test" || process.env.NODE_TEST_CONTEXT) return;
    if (!this.isAvailable()) return;
    void this.ensureStarted().catch(() => {});
  }

  async infer(audio16kBytes: Buffer, gain = true): Promise<Wav2ArkitResult> {
    await this.ensureStarted();
    const proc = this.proc;
    if (!proc || !proc.stdin.writable) {
      throw new Error("wav2arkit worker stdin is unavailable.");
    }
    const id = this.nextId++;
    const payload = JSON.stringify({
      id,
      b64: audio16kBytes.toString("base64"),
      gain,
    });

    return new Promise<Wav2ArkitResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("wav2arkit inference timed out."));
      }, 15_000);
      this.pending.set(id, { resolve, reject, timer });
      proc.stdin.write(`${payload}\n`, "utf8");
    });
  }

  shutdown(): void {
    const p = this.proc;
    this.proc = null;
    this.ready = false;
    this.startPromise = null;
    if (p) {
      try {
        p.stdin.write('{"cmd":"quit"}\n', "utf8");
        p.stdin.end();
      } catch {
        // ignore
      }
      setTimeout(() => {
        try {
          if (!p.killed) p.kill();
        } catch {
          // ignore
        }
      }, 300).unref();
    }
  }
}

export const wav2ArkitService = new Wav2ArkitService();

process.once("exit", () => {
  wav2ArkitService.shutdown();
});
