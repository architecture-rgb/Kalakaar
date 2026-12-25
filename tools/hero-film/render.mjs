// Renders film.html to video.
//   node tools/hero-film/render.mjs --stills     -> still frames + build/contact-sheet.jpg
//   node tools/hero-film/render.mjs              -> build/kalakaar-film.mp4 + poster
//   node tools/hero-film/render.mjs --serve      -> live preview in your own browser
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const build = path.join(here, "build");
fs.mkdirSync(path.join(build, "stills"), { recursive: true });

// Brand fonts come from the @fontsource packages installed by npm.
fs.mkdirSync(path.join(here, "fonts"), { recursive: true });
for (const [name, family] of [["SpaceGrotesk.woff2", "space-grotesk"], ["Manrope.woff2", "manrope"]]) {
  const target = path.join(here, "fonts", name);
  if (fs.existsSync(target)) continue;
  const dir = path.join(here, "node_modules/@fontsource-variable", family, "files");
  const file = fs.existsSync(dir) && fs.readdirSync(dir).find((f) => f.endsWith("-latin-wght-normal.woff2"));
  if (!file) throw new Error(`Font missing: run "npm install" in ${here}, or put ${name} in its fonts/ folder`);
  fs.copyFileSync(path.join(dir, file), target);
}
// Line the site photo up with the render (needs Python with Pillow and numpy).
const aligned = path.join(build, "meera-site-aligned.jpg");
if (!fs.existsSync(aligned)) execFileSync("python3", [path.join(here, "prep_site.py"), root, aligned], { stdio: "inherit" });

const FPS = 30, SECONDS = 12, CRF = Number(process.env.CRF ?? 29);
const STILLS = [0, 2.4, 3.6, 4.6, 6.1, 6.7, 7.5, 8.45, 9.6, 11.9];

const types = { ".html": "text/html", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end("not found");
    res.writeHead(200, { "content-type": types[path.extname(file).toLowerCase()] ?? "application/octet-stream" }).end(data);
  });
});
await new Promise((ok) => server.listen(process.argv.includes("--serve") ? 4600 : 0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/tools/hero-film/film.html`;

if (process.argv.includes("--serve")) {
  console.log(`Preview: ${url}?play   (Ctrl+C to stop)`);
} else {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const problems = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto(url);
  await page.evaluate(() => window.ready).catch((e) => problems.push(e.message));
  if (problems.length) throw new Error("Page failed to load:\n" + problems.join("\n"));

  const shot = async (t, opts) => {
    await page.evaluate((s) => window.renderFrame(s), t);
    return page.screenshot(opts);
  };

  if (process.argv.includes("--stills")) {
    for (const [i, t] of STILLS.entries()) {
      await shot(t, { type: "jpeg", quality: 92, path: path.join(build, "stills", `s${String(i).padStart(2, "0")}.jpg`) });
    }
    execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "1", "-i", path.join(build, "stills", "s%02d.jpg"),
      "-vf", "scale=720:450,tile=2x5:padding=8:color=white", "-frames:v", "1", "-q:v", "3", path.join(build, "contact-sheet.jpg")]);
    console.log("wrote", path.join(build, "contact-sheet.jpg"), "| frame times (s):", STILLS.join(", "));
  } else {
    const tmp = path.join(build, "kalakaar-film.part.mp4");
    const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
      "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
      "-c:v", "libx264", "-preset", "veryslow", "-crf", String(CRF), "-profile:v", "high", "-g", "90",
      "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1",
      "-movflags", "+faststart", "-an", tmp], { stdio: ["pipe", "inherit", "inherit"] });
    const done = once(ff, "close");
    for (let i = 0; i < FPS * SECONDS; i++) {
      const frame = await shot(i / FPS, { type: "jpeg", quality: 95 });
      if (!ff.stdin.write(frame)) await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    const [code] = await done;
    if (code !== 0) throw new Error("ffmpeg exited with code " + code);
    fs.renameSync(tmp, path.join(build, "kalakaar-film.mp4"));
    await shot(0, { type: "jpeg", quality: 74, path: path.join(build, "kalakaar-film-poster.jpg") });
    for (const f of ["kalakaar-film.mp4", "kalakaar-film-poster.jpg"]) {
      console.log(f, (fs.statSync(path.join(build, f)).size / 1024).toFixed(0), "KB");
    }
  }
  await browser.close();
  server.close();
}
