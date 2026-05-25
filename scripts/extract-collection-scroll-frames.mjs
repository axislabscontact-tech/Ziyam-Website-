/**
 * Extract frames from Collection hero section 2.mp4 for scroll-scrub hero.
 * Run: npm run extract:collection-frames
 */
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ffmpegPath from 'ffmpeg-static';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const videoCandidates = [
  'Collection hero section 2.mp4',
  'Collection scroll down animation.mp4',
];

const video = videoCandidates
  .map((name) => path.join(root, name))
  .find((p) => fs.existsSync(p));

const outDir = path.join(root, 'public', 'collections-scroll-frames');

if (!ffmpegPath) {
  console.error('ffmpeg-static binary not found');
  process.exit(1);
}

if (!video) {
  console.error(`Video not found. Expected one of:\n${videoCandidates.join('\n')}`);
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

/** Scroll progress (0–1) when each copy block should appear — tuned for hero v2. */
const reveals = {
  catalogue: 0.04,
  titleMain: 0.12,
  collections: 0.38,
  intro: 0.52,
  explore: 0.68,
};

const manifest = {
  source: path.basename(video),
  fps,
  count: frames.length,
  pattern: 'collections-scroll-frames/frame_%04d.jpg',
  pad: 4,
  reveals,
};

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));

console.log(`Done — ${frames.length} frames → public/collections-scroll-frames/`);
