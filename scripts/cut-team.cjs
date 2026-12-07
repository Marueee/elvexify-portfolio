/**
 * Cuts each team portrait out of its studio backdrop and frames it the same way
 * (same head size, same head line), so the six can stand together on one stage.
 *
 * The face and body are never generated or retouched: pixels inside the figure
 * are copied as they are; only the backdrop is removed and its colour spill is
 * cleaned off the edge. Run: node scripts/cut-team.cjs
 */
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

// Source coordinates: top of hair, chin, and the head's centre line.
const PEOPLE = [
  { id: "haikal", src: "haikal.jpeg", top: 130, chin: 750, cx: 690 },
  { id: "aiman-hakimi", src: "aiman-hakimi.jpeg", top: 40, chin: 275, cx: 325 },
  { id: "azim", src: "azim.jpeg", top: 32, chin: 749, cx: 910 },
  { id: "ilyas", src: "ilyas.jpeg", top: 120, chin: 535, cx: 500 },
  { id: "luqmanul", src: "luqmanul.jpeg", top: 203, chin: 984, cx: 963 },
  { id: "aiman-junaidih", src: "aiman-junaidih.png", top: 215, chin: 580, cx: 305 },
];

const W = 720; // output frame
const H = 600;
const TOP = 64; // where the hair starts
const HEAD = 250; // hair-to-chin height in the output

const dir = path.join(__dirname, "..", "public", "team");
const out = path.join(dir, "cut");
fs.mkdirSync(out, { recursive: true });

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Colour-weighted distance: the backdrops are saturated (blue) or flat grey,
// while suits and hair are near-neutral, so hue separates them better than
// brightness does. Chroma differences count three times as much as luminance.
const key = (a, b) => {
  const dl = (a[0] + a[1] + a[2] - b[0] - b[1] - b[2]) / 3;
  const d1 = a[0] - a[1] - (b[0] - b[1]);
  const d2 = a[2] - a[1] - (b[2] - b[1]);
  return Math.hypot(1.5 * d1, 1.5 * d2, 0.5 * dl);
};

async function cut(p) {
  const meta = await sharp(path.join(dir, p.src)).metadata();
  const s = HEAD / (p.chin - p.top);
  const rw = Math.round(meta.width * s);
  const rh = Math.round(meta.height * s);
  const { data } = await sharp(path.join(dir, p.src))
    .resize(rw, rh, { kernel: "lanczos3" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const px = (i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];

  // backdrop reference: the top strip, which is always backdrop
  let ref = [0, 0, 0];
  let n = 0;
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < rw; x += 3) {
      const c = px(y * rw + x);
      ref[0] += c[0]; ref[1] += c[1]; ref[2] += c[2]; n++;
    }
  ref = ref.map((v) => v / n);

  // grow the backdrop from the frame edges through smoothly-changing colour
  const bg = new Uint8Array(rw * rh);
  const stack = [];
  const seed = (x, y) => {
    const i = y * rw + x;
    if (!bg[i] && key(px(i), ref) < 60) { bg[i] = 1; stack.push(i); }
  };
  for (let x = 0; x < rw; x++) { seed(x, 0); seed(x, rh - 1); }
  for (let y = 0; y < rh; y++) { seed(0, y); seed(rw - 1, y); }
  while (stack.length) {
    const i = stack.pop();
    const x = i % rw;
    const y = (i - x) / rw;
    const c = px(i);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= rw || ny >= rh) continue;
      const j = ny * rw + nx;
      if (bg[j]) continue;
      const d = px(j);
      if (dist(d, c) < 16 && key(d, ref) < 60) { bg[j] = 1; stack.push(j); }
    }
  }

  // soft alpha + despill along the edge band
  const rgba = Buffer.alloc(rw * rh * 4);
  const R = 3;
  for (let y = 0; y < rh; y++)
    for (let x = 0; x < rw; x++) {
      const i = y * rw + x;
      const c = px(i);
      let a = bg[i] ? 0 : 1;
      let out = c;
      // local backdrop colour from nearby backdrop pixels
      let lb = [0, 0, 0];
      let ln = 0;
      for (let yy = Math.max(0, y - R); yy <= Math.min(rh - 1, y + R); yy++)
        for (let xx = Math.max(0, x - R); xx <= Math.min(rw - 1, x + R); xx++) {
          const j = yy * rw + xx;
          if (bg[j]) { const b = px(j); lb[0] += b[0]; lb[1] += b[1]; lb[2] += b[2]; ln++; }
        }
      if (ln && !bg[i]) {
        lb = lb.map((v) => v / ln);
        a = Math.min(1, Math.max(0, (key(c, lb) - 8) / 52));
        if (a > 0.04) out = c.map((v, k) => Math.min(255, Math.max(0, lb[k] + (v - lb[k]) / a)));
        // pull any remaining backdrop tint toward neutral
        const spill = Math.max(0, out[2] - Math.max(out[0], out[1])) * (1 - a);
        out = [out[0], out[1], out[2] - spill];
      }
      rgba[i * 4] = out[0];
      rgba[i * 4 + 1] = out[1];
      rgba[i * 4 + 2] = out[2];
      rgba[i * 4 + 3] = Math.round(a * 255);
    }

  // place into the shared frame
  const frame = Buffer.alloc(W * H * 4);
  const ox = Math.round(W / 2 - p.cx * s);
  const oy = Math.round(TOP - p.top * s);
  for (let y = 0; y < H; y++) {
    const sy = y - oy;
    if (sy < 0 || sy >= rh) continue;
    for (let x = 0; x < W; x++) {
      const sx = x - ox;
      if (sx < 0 || sx >= rw) continue;
      rgba.copy(frame, (y * W + x) * 4, (sy * rw + sx) * 4, (sy * rw + sx) * 4 + 4);
    }
  }

  await sharp(frame, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 84, alphaQuality: 92, effort: 6 })
    .toFile(path.join(out, `${p.id}.webp`));
  // bottom edge of the source in frame space, so the stage can fade above it
  console.log(p.id, "source ends at y", Math.min(H, oy + rh), "of", H);
}

(async () => {
  for (const p of PEOPLE) await cut(p);
})();
