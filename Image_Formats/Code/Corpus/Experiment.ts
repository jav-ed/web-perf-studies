import { join } from "node:path";
import { Defaults, Inputs, prepare_Input, prepare_Width_Input, type Input_Id, type Width_Input } from "./Inputs";
import { Lossless_Defaults, Native_Defaults, type Profile_Id } from "../Measure/Codecs";
import { Quality_Log } from "../Measure/Quality";
import { Csv_Log } from "../Results/Csv";

export type Paths = { images: string; data: string; charts: string; generated: string };
export const Quality_Targets = [70, 85, 90];
export const Width_Targets = [75, 85];

export function reference_Dir(paths: Paths, step: string) {
  return join(paths.generated, step, "References");
}

export function quality_Log(paths: Paths, step: string, file: string, reuse_Identical_Scores = false) {
  return new Quality_Log(join(paths.generated, step, "Encodes"), new Csv_Log(join(paths.data, file)), reuse_Identical_Scores);
}

export async function run_Core(paths: Paths) {
  const step = "Core";
  const log = quality_Log(paths, step, "quality.csv");
  const references = reference_Dir(paths, step);
  for (const id of Object.keys(Inputs) as Input_Id[]) {
    console.log(`Core ${id} ${Defaults.width}px`);
    const ref = await prepare_Input(id, Defaults.width, paths.images, references);
    for (const profile of Native_Defaults) {
      if (ref.alpha && profile === "jpeg") continue;
      await log.curve(ref, profile, Quality_Targets);
    }
    for (const profile of Lossless_Defaults) await log.sample(ref, profile, undefined, "lossless");
    if (["ui", "text", "flat"].includes(ref.kind)) {
      await log.sample(ref, "png_4", undefined, "web-media");
      await log.sample(ref, "webp_9", undefined, "web-media");
      for (const quality of [45, 60]) await log.sample(ref, "avif", quality, "web-media");
    }
    if (id === "text_Page" || id === "ui_Light") {
      for (const profile of ["jpeg_444", "avif_420", "webp_Sharp_Yuv"] as const) {
        await log.curve(ref, profile, Quality_Targets);
      }
    }
    Bun.gc(true);
  }
}

export async function run_Widths(paths: Paths) {
  const step = "Widths";
  const log = quality_Log(paths, step, "width_Quality.csv");
  const references = reference_Dir(paths, step);
  const photo_Ids = Object.keys(Defaults.width_Study) as Width_Input[];
  for (const id of photo_Ids) {
    const widths = Defaults.width_Study[id];
    for (const width of widths) {
      console.log(`Widths ${id} ${width}px`);
      const ref = await prepare_Width_Input(id, width, paths.images, references);
      const all_Formats = id === "lost_Horse_Valley" || id === "lost_Horse_Panorama";
      const profiles: Profile_Id[] = all_Formats ? Native_Defaults : ["webp", "avif"];
      for (const profile of profiles) await log.curve(ref, profile, Width_Targets, true);
      if (all_Formats) await log.sample(ref, "png", undefined, "lossless");
      Bun.gc(true);
    }
  }
}

export async function run_Smoke(paths: Paths) {
  const step = "Smoke";
  const log = quality_Log(paths, step, "smoke_Quality.csv");
  const ref = await prepare_Input("flat_Art", 640, paths.images, reference_Dir(paths, step));
  for (const profile of Native_Defaults) await log.sample(ref, profile, 80, "smoke");
  for (const profile of Lossless_Defaults) await log.sample(ref, profile, undefined, "smoke");
  await log.sample(ref, "sharp_Avif", 50, "smoke");
  console.log("Smoke run wrote nine quality measurements.");
}
