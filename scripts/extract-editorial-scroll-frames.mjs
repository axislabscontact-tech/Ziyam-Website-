/**
 * Extract frames from Home page second section.mp4 for homepage editorial scroll scrub.
 * Run: npm run extract:editorial-frames
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ffmpegPath from 'ffmpeg-static';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const video = path.join(root, 'Home page second section.mp4');
const outDir = path.join(root, 'public', 'editorial-scroll-frames');

if (!ffmpegPath) {
  console.error('ffmpeg-static binary not found');
  process.exit(1);
}

if (!fs.existsSync(video)) {
  console.error(`Video not found: ${video}`);
  process.exit(1);
}

fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

const fps = 24;
const maxWidth = 1600;

console.log(`Extracting from ${path.basename(video)}…`);
execFileSync(
  ffmpegPath,
  [
    '-y',
    '-i',
    video,
    '-vf',
    `fps=${fps},scale='min(${maxWidth},iw)':-2:flags=lanczos`,
    '-q:v',
    '3',
    path.join(outDir, 'frame_%04d.jpg'),
  ],
  {stdio: 'inherit'},
);

const frames = fs
  .readdirSync(outDir)
  .filter((f) => /^frame_\d+\.jpg$/i.test(f))
  .sort();

const manifest = {
  source: path.basename(video),
  fps,
  count: frames.length,
  pattern: 'editorial-scroll-frames/frame_%04d.jpg',
  pad: 4,
};

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

console.log(`Done — ${frames.length} frames → public/editorial-scroll-frames/`);
