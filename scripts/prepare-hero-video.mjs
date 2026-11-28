import { spawnSync } from 'node:child_process';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Prepare the user's reviewed clip for ordinary, silent looping playback.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2];
if (!input) throw new Error('Usage: npm run hero:prepare -- /absolute/path/to/hero-loop.mp4');

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed: ${result.stderr}`);
  return result.stdout;
}

function probe(path) {
  return JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]));
}

const source = probe(input);
const stream = source.streams.find(item => item.codec_type === 'video');
const duration = Number(source.format.duration);
if (!stream || !Number.isFinite(duration) || duration < 2 || duration > 30) throw new Error('Expected a valid 2–30 second video.');
if (stream.width < 640 || stream.height < 360) throw new Error('The source is too small for the hero.');

const media = join(root, 'public/media');
await mkdir(media, { recursive: true });

for (const [variant, width, crf] of [['desktop', 1920, 21], ['mobile', 720, 23]]) {
  const output = join(media, `pottery-hero-loop-${variant}-v1.mp4`);
  const staging = output.replace('.mp4', '.staging.mp4');
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-map', '0:v:0', '-an',
    '-vf', `scale='min(${width},iw)':-2,fps=24`, '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf),
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', staging]);
  const outputInfo = probe(staging);
  if (outputInfo.streams.some(item => item.codec_type === 'audio')) throw new Error('The hero must be silent.');
  if (!outputInfo.streams.some(item => item.codec_type === 'video' && item.codec_name === 'h264')) throw new Error('Expected H.264 video.');
  await rename(staging, output);
  console.log(`${variant}: ${outputInfo.streams[0].width}×${outputInfo.streams[0].height}, ${outputInfo.format.size} bytes, no audio`);
}

run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', input, '-frames:v', '1', '-q:v', '3', join(media, 'pottery-hero-loop-poster-v1.jpg')]);
const config = `/** User-provided hero clip, optimized for silent looping playback. */\nexport const heroMedia = {\n  poster: '/media/pottery-hero-loop-poster-v1.jpg',\n  video: '/media/pottery-hero-loop-desktop-v1.mp4',\n  mobileVideo: '/media/pottery-hero-loop-mobile-v1.mp4',\n  duration: ${duration},\n};\n`;
const configPath = join(root, 'lib/hero-media.ts');
await writeFile(`${configPath}.tmp`, config);
await rename(`${configPath}.tmp`, configPath);
console.log('Looping hero media enabled. Verify autoplay, looping and mobile playback.');
