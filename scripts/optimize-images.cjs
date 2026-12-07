/**
 * Builds the light WebP copies the site actually serves, next to their sources.
 * The originals stay in public/ as the masters; nothing on the page points at them.
 *
 *   - logos: scaled to ~3x their largest on-screen height
 *   - eX icon: 640px wide (the particle engine samples it at 300px)
 *   - project screenshots: native size, re-encoded as WebP
 *
 * Run after adding or replacing an image: node scripts/optimize-images.cjs
 */
/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const pub = path.join(__dirname, "..", "public");

const JOBS = [
  // wordmark lockups: shown at 32–40px tall
  { src: "logo/elvexify-logo.png", height: 120, quality: 90 },
  { src: "logo/elvexify-logo-light.png", height: 120, quality: 90 },
  { src: "logo/elvexify-logo-stacked.png", width: 480, quality: 88 },
  // eX icon: engine sampling + the no-WebGL fallback mark (≤320px wide)
  { src: "logo/elvexify-icon.png", width: 640, quality: 88 },
];

// every project screenshot and logo, at native size
for (const f of fs.readdirSync(path.join(pub, "projects"))) {
  if (!/\.(png|jpe?g)$/i.test(f)) continue;
  const logo = /-logo\./.test(f);
  // logos sit at 28px tall; screenshots keep their pixels and get a high quality for UI text
  JOBS.push(logo ? { src: `projects/${f}`, height: 96, quality: 90 } : { src: `projects/${f}`, quality: 86 });
}

(async () => {
  let before = 0;
  let after = 0;
  for (const job of JOBS) {
    const input = path.join(pub, job.src);
    const output = input.replace(/\.(png|jpe?g)$/i, ".webp");
    const meta = await sharp(input).metadata();
    let img = sharp(input);
    if (job.width && meta.width > job.width) img = img.resize({ width: job.width });
    if (job.height && meta.height > job.height) img = img.resize({ height: job.height });
    await img.webp({ quality: job.quality, effort: 6, smartSubsample: true }).toFile(output);
    const a = fs.statSync(input).size;
    const b = fs.statSync(output).size;
    before += a;
    after += b;
    console.log(`${job.src.padEnd(40)} ${(a / 1024).toFixed(0).padStart(5)} KB → ${(b / 1024).toFixed(0).padStart(4)} KB`);
  }
  console.log(`\ntotal ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB`);
})();
