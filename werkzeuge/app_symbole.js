// Erzeugt die App-Symbole (Home-Bildschirm, Web-App-Manifest) aus spiel/assets/icons/app-icon.svg.
// Das SVG übernimmt die Hammer-Scheibe unverändert aus logo.svg. Aufruf: node werkzeuge/app_symbole.js
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { chromium } from "playwright-core";

const ORDNER = fileURLToPath(new URL("../spiel/assets/icons/", import.meta.url));
const svg = await readFile(join(ORDNER, "app-icon.svg"), "utf8");
// Maskierbar (Android): Motiv in der inneren sicheren Zone (80 %), Rand nur Hintergrund.
const maskierbar = svg.replace("scale(.8)", "scale(.62)");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
for (const [name, groesse, quelle] of [["app-icon-180.png", 180, svg], ["app-icon-192.png", 192, svg], ["app-icon-512.png", 512, svg], ["app-icon-maskierbar-512.png", 512, maskierbar]]) {
  await page.setViewportSize({ width: groesse, height: groesse });
  await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${groesse}px;height:${groesse}px}</style>${quelle}`);
  await page.screenshot({ path: join(ORDNER, name), omitBackground: false });
  console.log(`${name} (${groesse} px)`);
}
await browser.close();
