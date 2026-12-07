import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import type { Paths } from "../Corpus/Experiment";
import { decode_Pixels, nearest_Sample, type Sample } from "../Measure/Quality";
import { type Format, Native_Defaults, Profiles } from "../Measure/Codecs";
import { write_Csv, type Row } from "./Csv";

const Plates = [
  { id: "lost_Horse_Valley", target: 85, left: 524, top: 335, width: 256, height: 224 },
  { id: "ui_Light", target: 85, left: 900, top: 205, width: 310, height: 175 },
  { id: "ui_Dark", target: 85, left: 900, top: 2425, width: 310, height: 175 },
  { id: "text_Page", target: 85, left: 826, top: 106, width: 256, height: 217 },
  { id: "text_Page", target: 70, left: 826, top: 106, width: 256, height: 217 },
  { id: "gradient", target: 85, left: 385, top: 222, width: 256, height: 203 },
  { id: "transparency", target: 85, left: 385, top: 385, width: 256, height: 202 },
] as const;

export async function build_Crops(paths: Paths, samples: Sample[]) {
  const scratch = join(paths.generated, "Crops");
  await mkdir(scratch, { recursive: true });
  const rows: Row[] = [];
  for (const { id, target, ...area } of Plates) {
    const begin = join(paths.generated, "Core", "References", `${id}-1280.png`);
    const profiles = id === "text_Page"
      ? [...Native_Defaults, "jpeg_444", "avif_420", "webp_Sharp_Yuv"] as const : Native_Defaults;
    const choices = profiles.map((profile) => nearest_Sample(samples.filter((row) => row.image === id && row.profile === profile), target))
      .filter((sample) => sample && Math.abs(sample.score! - target) <= 2);
    if (choices.length < 2) {
      throw new Error(`Need two actual encodes within 2 SSIMULACRA2 points of ${target} to render the ${id} crop.`);
    }
    const pretty = [];
    const file = `crop_${id}_${target}.png`;
    for (const [index, sample] of [undefined, ...choices].entries()) {
      const profile = sample?.profile ?? "reference";
      const format = (sample ? Profiles[sample.profile].format : "png") as Format;
      const output = join(scratch, `${id}-${profile}.png`);
      const image = sample ? await decode_Pixels(sample.path, format, output) : begin;
      const tile = await sharp(image).extract(area).ensureAlpha().png().toBuffer();
      pretty.push({ input: tile, left: index * area.width, top: 0 });
      rows.push({ file, panel: index + 1, image: id, width_px: 1280, ...area, profile, format, target_score: target,
        quality: sample?.quality, score: sample?.score ?? 100, encoded_bytes: sample?.bytes });
    }
    await sharp({ create: { width: pretty.length * area.width, height: area.height, channels: 4, background: "#00000000" } })
      .composite(pretty).png().toFile(join(paths.charts, file));
  }
  write_Csv(join(paths.charts, "crop_Panels.csv"), rows);
}
