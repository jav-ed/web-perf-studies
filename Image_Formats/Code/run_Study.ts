import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { run_Core, run_Smoke, run_Widths, type Paths } from "./Corpus/Experiment";
import { check_Tools, Threads } from "./Measure/Host";
import { Study_Dir } from "./Results/Csv";

const [step = "all", ...extra] = process.argv.slice(2);
const Steps = ["all", "browser", "core", "widths", "timing", "site", "inventory", "charts", "crops", "smoke",
  "phone-inputs", "phones", "phone-timing", "phone-charts", "phone-crop", "phone-sevenfold", "own-phones", "own-phone-crop",
  "avif-quality", "avif-quality-timing"];
const valid_Args = ["inventory", "own-phones", "avif-quality-timing"].includes(step) ? extra.length === 1
  : extra.length === 0 || (extra.length === 1 && ((["phones", "avif-quality"].includes(step) && extra[0] === "--resume")
    || (step === "phone-inputs" && extra[0] === "--download")));
if (!Steps.includes(step) || !valid_Args) {
  throw new Error(`Run bun Code/run_Study.ts with one of ${Steps.join(", ")}. See Code/readme.md for accepted step arguments.`);
}

const generated = join(Study_Dir, "Generated");
const paths: Paths = {
  images: join(Study_Dir, "Images"),
  data: step === "smoke" ? join(generated, "Smoke", "Data") : join(Study_Dir, "Data"),
  charts: join(Study_Dir, "Charts"),
  generated,
};
for (const output of [paths.generated, paths.data, paths.charts]) await mkdir(output, { recursive: true });

sharp.cache(false);
sharp.concurrency(Threads);
if (["all", "core", "widths", "timing", "site", "smoke", "charts", "crops"].includes(step)) {
  check_Tools(step === "all" || step === "timing" || step === "site");
}
if (step === "smoke") await run_Smoke(paths);
if (step === "all" || step === "browser") await (await import("./Corpus/Browser")).run_Browser(paths);
if (step === "all" || step === "core") await run_Core(paths);
if (step === "all" || step === "widths") await run_Widths(paths);
if (step === "all" || step === "timing") await (await import("./Measure/Timing")).run_Timing(paths);
if (step === "all" || step === "site") await (await import("./Corpus/Site")).run_Site(paths);
if (step === "inventory") await (await import("./Corpus/Site")).inventory_Site(paths, extra[0]);
if (step === "phone-inputs") {
  const { fetch_Phone_Inputs, load_Phone_Inputs } = await import("./Corpus/Phone_Inputs");
  if (extra[0] === "--download") await fetch_Phone_Inputs(paths);
  else console.log(`Verified ${(await load_Phone_Inputs(paths)).length} committed phone originals.`);
}
if (step === "phones") await (await import("./Measure/Phones")).run_Phones(paths, extra[0] === "--resume");
if (step === "phone-timing") await (await import("./Measure/Phones")).time_Phones(paths);
if (step === "phone-sevenfold") await (await import("./Measure/Phones")).probe_Sevenfold(paths);
if (step === "phone-charts") (await import("./Results/Phone_Charts")).build_Phone_Charts(paths);
if (step === "phone-crop") await (await import("./Results/Phone_Crop")).build_Phone_Crop(paths);
if (step === "own-phones") await (await import("./Measure/Own_Photos")).run_Own_Photos(paths, extra[0]);
if (step === "own-phone-crop") await (await import("./Results/Phone_Crop")).build_Phone_Crop(paths, "own");
if (step === "avif-quality") await (await import("./Measure/Avif_Quality")).run_Avif_Quality(paths, extra[0] === "--resume");
if (step === "avif-quality-timing") await (await import("./Measure/Avif_Quality")).time_Avif_Quality(paths, extra[0]);
if (step === "all" || step === "charts") await (await import("./Results/Charts")).build_Charts(paths);
if (step === "crops") {
  const { read_Samples } = await import("./Results/Charts");
  await (await import("./Results/Crops")).build_Crops(paths, read_Samples(join(paths.data, "quality.csv")));
}
