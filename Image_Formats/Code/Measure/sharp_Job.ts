import { readFile } from "node:fs/promises";
import { Threads } from "./Host";

const [input, output, format, options_Json, width_Text, runtime] = process.argv.slice(2);
if (!input || !output || !options_Json || !["jpeg", "png", "webp", "avif"].includes(format)
  || !/^\d+$/.test(width_Text) || !["current", "deployed"].includes(runtime)) {
  throw new Error("sharp_Job requires an input, output, format, JSON encoder options, target width, and Sharp runtime.");
}

// Load one native libvips stack per process so the two pinned builds never share a process.
const package_Name = runtime === "deployed" ? "sharp-site" : "sharp";
const { default: sharp }: typeof import("sharp") = await import(package_Name);
sharp.cache(false);
sharp.concurrency(Threads);
const pixels = await readFile(input);
const start = performance.now();
const pipeline = sharp(pixels, { failOn: "none", pages: -1 }).rotate().resize({
  width: Number(width_Text), withoutEnlargement: true,
});
const options = JSON.parse(options_Json);
switch (format) {
  case "jpeg": pipeline.jpeg(options); break;
  case "png": pipeline.png(options); break;
  case "webp": pipeline.webp(options); break;
  case "avif": pipeline.avif(options); break;
}
const result = await pipeline.toBuffer({ resolveWithObject: true });
const pipeline_Ms = performance.now() - start;
if (result.info.width !== Number(width_Text)) {
  throw new Error(`Sharp produced width ${result.info.width} for ${input}. Expected ${width_Text}.`);
}
await Bun.write(output, result.data);
console.log(`SHARP_PIPELINE_MS ${pipeline_Ms}`);
