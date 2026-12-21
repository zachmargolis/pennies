import { readFile, writeFile, access, constants } from "node:fs/promises";
import { render, renderSVG, currentYear } from "../dist/server/render-server.js";
import path from "node:path";
import sharp from "sharp";

const outDir = process.argv[2];
if (!outDir) {
  console.error("error, no outDir provided");
  process.exit(1);
}

try {
  await access(outDir, constants.W_OK);
} catch (e) {
  console.error(`error, could not write outDir=${outDir}, error=${e}`);
  process.exit(1);
}

const template = await readFile("./dist/client/index.html", "utf-8");

const rendered = render();

const imageFilename = `screenshot-${String(currentYear())}.jpg`;

const html = template
  .replace(`<!--ssr-outlet-->`, `<!--prerendered-->${rendered.html}`)
  .replace("SSR_CURRENT_YEAR_IMAGE", imageFilename);

const width = 500;
const height = 300;
const svgBuffer = Buffer.from(renderSVG({ width, height }).svg);

const indexPath = path.join(outDir, "index.html");
const imagePath = path.join(outDir, imageFilename);

await writeFile(indexPath, html).then(() => console.log(`wrote ${indexPath}`));

await sharp({
  create: { width, height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
})
  .composite([{ input: svgBuffer }])
  .resize(width, height)
  .jpeg()
  .toFile(imagePath, (err, _info) => {
    if (err) {
      console.log(`error writing ${imagePath} ${err}`);
    } else {
      console.log(`wrote ${imagePath}`);
    }
  });

console.log("OK");
