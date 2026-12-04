// Genera el título de la portada con el nombre completo (sustituye al logo ACJ STUDIOS con el tigre)
// y la imagen para redes. Chrome headless pinta el HTML con Bebas Neue (app/fonts) y sharp recorta y exporta.
//   node scripts/brand/generar_nombre.mjs
// Salida:
//   public/brand/nombre_hero_oscuro.webp  (claro sobre el tema oscuro)
//   public/brand/nombre_hero_claro.webp   (oscuro sobre el tema claro)
//   app/opengraph-image.png               (1200 × 630)
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FUENTE = pathToFileURL(path.join(RAIZ, "app/fonts/BebasNeue-Regular.ttf")).href;
const NOMBRE = "ALVARO CAVERO JARNE";
const tmp = mkdtempSync(path.join(tmpdir(), "nombre-"));

function captura(html, ancho, alto, salida, transparente) {
  const f = path.join(tmp, "p.html");
  writeFileSync(f, html, "utf8");
  const args = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    `--window-size=${ancho},${alto}`, `--screenshot=${salida}`, pathToFileURL(f).href];
  if (transparente) args.splice(3, 0, "--default-background-color=00000000");
  execFileSync(CHROME, args, { stdio: "ignore" });
}

const css = `@font-face{font-family:Bebas;src:url("${FUENTE}")}html,body{margin:0;background:transparent}`;

// 1) Título de la portada, a 2× del tamaño máximo en pantalla (~1000 px)
for (const [tema, color] of [["oscuro", "#f4f4f2"], ["claro", "#10151c"]]) {
  const png = path.join(tmp, `${tema}.png`);
  captura(`<!doctype html><style>${css}
    body{display:flex;align-items:center;justify-content:center;height:100vh}
    h1{font:400 300px/1 Bebas;letter-spacing:.045em;color:${color};margin:0;white-space:nowrap}
    </style><h1>${NOMBRE}</h1>`, 2800, 600, png, true);
  const recorte = await sharp(png).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const pad = Math.round(recorte.info.height * 0.08);
  const destino = path.join(RAIZ, `public/brand/nombre_hero_${tema}.webp`);
  const r = await sharp(recorte.data)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(destino);
  console.log(destino, r.width + "x" + r.height, r.size + " B");
}

// 2) Imagen para redes (Open Graph), sin el tigre
const og = path.join(tmp, "og.png");
captura(`<!doctype html><style>${css}
  body{width:1200px;height:630px;background:#070807;display:flex;flex-direction:column;align-items:center;justify-content:center;
       background-image:radial-gradient(ellipse 70% 55% at 50% 58%,rgba(90,202,134,.16),transparent 70%),
                        radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.6) 100%);overflow:hidden}
  h1{font:400 150px/1 Bebas;letter-spacing:.045em;color:#f4f4f2;margin:0;white-space:nowrap;
     text-shadow:0 0 40px rgba(90,202,134,.25)}
  .linea{width:220px;height:2px;margin:26px 0 22px;background:linear-gradient(90deg,transparent,#5aca86,transparent)}
  .rol{font:400 46px/1 Bebas;letter-spacing:.38em;color:#5aca86;margin-left:.38em}
  .tec{font:400 26px/1 "Segoe UI",Arial,sans-serif;color:#8a8f8c;margin-top:30px;letter-spacing:.02em}
  </style><h1>${NOMBRE}</h1><div class="linea"></div><div class="rol">VFX ARTIST</div>
  <div class="tec">Destruction · Pyro · FLIP Water — Houdini · Karma · Nuke</div>`, 1200, 630, og, false);
const ogDestino = path.join(RAIZ, "app/opengraph-image.png");
const r = await sharp(og).resize(1200, 630).png({ compressionLevel: 9 }).toFile(ogDestino);
console.log(ogDestino, r.width + "x" + r.height, r.size + " B");

rmSync(tmp, { recursive: true, force: true });
