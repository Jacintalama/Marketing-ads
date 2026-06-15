// Generates per-scene voiceover MP3s with edge-tts and writes public/voiceover.json.
// Duration is read from edge-tts WebVTT output (last cue end time); the per-scene
// padding in the timeline guarantees the audio is never clipped.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdir, writeFile, readFile, rm, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { SCENES, VOICE, RATE } from "./script.mjs";

const exec = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AUDIO_DIR = path.join(ROOT, "public", "audio");
const MANIFEST = path.join(ROOT, "public", "voiceover.json");
// Resume cache: id -> { text, seconds }. Lets a re-run skip scenes already voiced
// with the current text, so a flaky TTS network doesn't force re-fetching everything.
const CACHE = path.join(ROOT, "scripts", ".vo-cache.json");
const PER_CALL_TIMEOUT_MS = 150000; // kill a hung stream so the retry can fire

function lastVttEnd(vtt) {
  // edge-tts emits SRT-style cues ("HH:MM:SS,mmm"); accept "." or "," separators.
  // Return the max end time in seconds.
  const re = /-->\s*(\d{2}):(\d{2}):(\d{2})[.,](\d{3})/g;
  let m;
  let max = 0;
  while ((m = re.exec(vtt)) !== null) {
    const s = +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000;
    if (s > max) max = s;
  }
  return max;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// edge-tts streams over a WebSocket to a public Microsoft endpoint, which
// occasionally drops/timeouts mid-stream. Retry a few times before giving up so a
// transient blip doesn't waste the whole (multi-minute) run.
async function ttsWithRetry(args, id, attempts = 5) {
  for (let i = 1; i <= attempts; i++) {
    try {
      await exec("py", args, { timeout: PER_CALL_TIMEOUT_MS, killSignal: "SIGKILL", maxBuffer: 8 * 1024 * 1024 });
      return;
    } catch (err) {
      if (i === attempts) throw err;
      const wait = 2500 * i;
      process.stdout.write(`(retry ${i}/${attempts - 1} after ${id} blip) `);
      await sleep(wait);
    }
  }
}

async function nonEmpty(file) {
  try {
    return (await stat(file)).size > 0;
  } catch {
    return false;
  }
}

await mkdir(AUDIO_DIR, { recursive: true });
let cache = {};
try {
  cache = JSON.parse(await readFile(CACHE, "utf8"));
} catch {
  cache = {};
}
const manifest = [];

for (const scene of SCENES) {
  const file = `audio/vo-${scene.id}.mp3`;
  const mp3 = path.join(ROOT, "public", file);
  const vtt = path.join(AUDIO_DIR, `vo-${scene.id}.vtt`);

  // reuse a cached take when the text is unchanged and the audio is present
  const hit = cache[scene.id];
  if (hit && hit.text === scene.text && (await nonEmpty(mp3))) {
    manifest.push({ id: scene.id, file, seconds: hit.seconds, text: scene.text });
    console.log(`Reusing VO: ${scene.id} ... ${hit.seconds.toFixed(2)}s (cached)`);
    continue;
  }

  process.stdout.write(`Generating VO: ${scene.id} ... `);
  const args = ["-m", "edge_tts", "--voice", VOICE, "--text", scene.text, "--write-media", mp3, "--write-subtitles", vtt];
  if (RATE) args.push(`--rate=${RATE}`); // single token so argparse doesn't read "-6%" as a flag
  await ttsWithRetry(args, scene.id);
  const seconds = lastVttEnd(await readFile(vtt, "utf8"));
  await rm(vtt, { force: true }); // keep public/ clean; manifest holds the duration
  manifest.push({ id: scene.id, file, seconds, text: scene.text });
  cache[scene.id] = { text: scene.text, seconds };
  await writeFile(CACHE, JSON.stringify(cache, null, 2)); // persist progress after each scene
  console.log(`${seconds.toFixed(2)}s`);
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
const total = manifest.reduce((a, b) => a + b.seconds, 0);
console.log(`\nWrote ${path.relative(ROOT, MANIFEST)} — total VO ${total.toFixed(1)}s`);
