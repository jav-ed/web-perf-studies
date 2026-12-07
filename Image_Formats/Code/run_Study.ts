import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { run_Core, run_Smoke, run_Widths, type Paths } from "./Corpus/Experiment";
import { check_Tools, Threads } from "./Measure/Host";
import { Study_Dir } from "./Results/Csv";

const [step = "all", ...extra] = process.argv.slice(2);
const Steps = ["all", "browser", "core", "widths", "timing", "site", "inventory", "charts", "crops", "smoke"];
if (!Steps.includes(step) || (step === "inventory" ? extra.length !== 1 : extra.length > 0)) {
  throw new Error("Run bun Code/run_Study.ts [all|browser|core|widths|timing|site|charts|crops|smoke], or inventory <live-dist>.");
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
if (step === "all" || step === "charts") await (await import("./Results/Charts")).build_Charts(paths);
if (step === "crops") {
  const { read_Samples } = await import("./Results/Charts");
  await (await import("./Results/Crops")).build_Crops(paths, read_Samples(join(paths.data, "quality.csv")));
}
