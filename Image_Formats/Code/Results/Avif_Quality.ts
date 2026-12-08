import { join } from "node:path";
import type { Paths } from "../Corpus/Experiment";
import { median } from "../Measure/Timing";
import { write_Csv } from "./Csv";

export const Avif_Qualities = [50, 55, 60, 65, 70] as const;
export const Public_Phones = "Public phone photos";
export const Site_Pictures = "Site pictures";
export const Own_Phones = "Author's own phone photos";
const Sets = [Public_Phones, Site_Pictures, Own_Phones, "Overall"] as const;

type Measurement = { bytes: number; score: number };
export type Frame_Scores = {
  set: (typeof Sets)[0 | 1 | 2]; image: string; requested_Width: number; width: number; height: number;
  webp: Measurement; avif: (Measurement & { quality: number })[];
};

export function write_Avif_Quality(paths: Paths, frames: Frame_Scores[]) {
  // Keep the published rows independent of the local source paths and score log.
  const rows = frames.flatMap(({ set, image, requested_Width, width, height, webp, avif }) => {
    const frame = { set, image, requested_width_px: requested_Width, width_px: width, height_px: height,
      sharp_version: "0.35.5", effort: 4 };
    return [
      { ...frame, format: "webp", quality: 80, chroma: "4:2:0", bytes: webp.bytes, score: webp.score },
      ...avif.map(({ quality, bytes, score }) => ({ ...frame, format: "avif", quality, chroma: "4:4:4", bytes, score })),
    ];
  });
  const summary = Sets.flatMap((set) => {
    const selected = set === "Overall" ? frames : frames.filter((frame) => frame.set === set);
    return Avif_Qualities.map((quality) => {
      const pairs = selected.map(({ image, requested_Width, avif, webp }) => {
        const row = avif.find((sample) => sample.quality === quality);
        if (!row) throw new Error(`Missing AVIF q${quality} for ${image} at requested width ${requested_Width}px.`);
        return { ratio: row.bytes / webp.bytes, gap: row.score - webp.score };
      });
      const equal = pairs.filter(({ gap }) => gap >= 0).length;
      const within_One = pairs.filter(({ gap }) => gap >= -1).length;
      return { set, avif_quality: quality, pairs: pairs.length,
        median_avif_bytes_over_webp: median(pairs.map(({ ratio }) => ratio)),
        median_avif_score_minus_webp: median(pairs.map(({ gap }) => gap)),
        equal_or_higher_pairs: equal, equal_or_higher_percent: 100 * equal / pairs.length,
        within_one_or_higher_pairs: within_One, within_one_or_higher_percent: 100 * within_One / pairs.length };
    });
  });
  write_Csv(join(paths.data, "avif_Quality_Sweep.csv"), rows);
  write_Csv(join(paths.charts, "avif_Quality_Sweep.csv"), summary);
}
