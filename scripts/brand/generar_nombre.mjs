// Genera la imagen para redes (Open Graph) con el nombre completo en la letra del logo ACJ (Saira italic 900, de
// Google Fonts) y las iniciales en verde. La portada y la intro ya usan texto vivo con esa letra, no imágenes.
//   node scripts/brand/generar_nombre.mjs      (necesita conexión para la fuente)
// Salida: app/opengraph-image.png (1200 × 630)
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
    `--window-size=${ancho},${alto}`, "--virtual-time-budget=6000", `--screenshot=${salida}`, pathToFileURL(f).href];
  if (transparente) args.splice(3, 0, "--default-background-color=00000000");
  execFileSync(CHROME, args, { stdio: "ignore" });
}

const css = `@font-face{font-family:Bebas;src:url("${FUENTE}")}html,body{margin:0;background:transparent}`;

const SAIRA = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira:ital,wght@1,900&display=block">';
const NOMBRE_HTML = NOMBRE.split(" ").map((p) => "<b>" + p[0] + "</b>" + p.slice(1)).join(" ");
const og = path.join(tmp, "og.png");
captura(`<!doctype html>${SAIRA}<style>${css}
  body{width:1200px;height:630px;background:#070807;display:flex;flex-direction:column;align-items:center;justify-content:center;
       background-image:radial-gradient(ellipse 70% 55% at 50% 58%,rgba(90,202,134,.16),transparent 70%),
                        radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.6) 100%);overflow:hidden}
  h1{font:italic 900 84px/1 Saira;letter-spacing:.04em;color:#f4f4f2;margin:0;white-space:nowrap;
     text-shadow:0 0 40px rgba(90,202,134,.25)}
  h1 b{font-weight:900;color:#5aca86}
  .linea{width:220px;height:2px;margin:26px 0 22px;background:linear-gradient(90deg,transparent,#5aca86,transparent)}
  .rol{font:400 46px/1 Bebas;letter-spacing:.38em;color:#5aca86;margin-left:.38em}
  .tec{font:400 26px/1 "Segoe UI",Arial,sans-serif;color:#8a8f8c;margin-top:30px;letter-spacing:.02em}
  </style><h1>${NOMBRE_HTML}</h1><div class="linea"></div><div class="rol">VFX ARTIST</div>
  <div class="tec">Destruction · Pyro · FLIP Water — Houdini · Karma · Nuke</div>`, 1200, 630, og, false);
const ogDestino = path.join(RAIZ, "app/opengraph-image.png");
const r = await sharp(og).resize(1200, 630).png({ compressionLevel: 9 }).toFile(ogDestino);
console.log(ogDestino, r.width + "x" + r.height, r.size + " B");

rmSync(tmp, { recursive: true, force: true });
