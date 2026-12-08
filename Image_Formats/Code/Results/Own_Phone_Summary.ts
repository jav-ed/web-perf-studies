import { join } from "node:path";
import { Width_Targets, type Paths } from "../Corpus/Experiment";
import { Astro_Breakpoints } from "../Corpus/Phone_Inputs";
import type { load_Own_Photos } from "../Corpus/Own_Photo_Inputs";
import { interpolate_Bytes, type Sample } from "../Measure/Quality";
import { Phone_Pairs, verified_Sample } from "../Measure/Phones";
import { median } from "../Measure/Timing";
import { write_Csv } from "./Csv";

type Photo = Awaited<ReturnType<typeof load_Own_Photos>>[number];
const Set_Label = "Author's own phone photos";
const Min_Photos = 3;

function numeric_Summary(values: number[]) {
  return { min: Math.min(...values), median: median(values), max: Math.max(...values) };
}

function sample_Set(samples: Sample[], photo: Photo, width: number, profile: string) {
  const rows = samples.filter((row) => row.image === photo.id && row.width === width && row.profile === profile);
  const baselines = rows.filter((row) => row.role === "default");
  if (baselines.length !== 1) throw new Error(`Expected one private default for ${photo.id}, ${width}px, ${profile}. Run own-phones.`);
  return { baseline: verified_Sample(baselines[0]), rows };
}

export function write_Own_Phone_Summary(paths: Paths, photos: Photo[], selection: number[], samples: Sample[]) {
  const by_Version = Phone_Pairs.flatMap((pair) => {
    const frames = photos.flatMap((photo) => photo.widths.map((width) => {
      const { baseline: avif } = sample_Set(samples, photo, width, pair.avif);
      const { baseline: webp } = sample_Set(samples, photo, width, pair.webp);
      return { photo, width, avif, webp, ratio: webp.bytes / avif.bytes, gap: webp.score - avif.score };
    }));
    const sections = [{ width: undefined, frames },
      ...Astro_Breakpoints.map((width) => ({ width, frames: frames.filter((frame) => frame.width === width) }))];
    return sections.filter((section) => new Set(section.frames.map((frame) => frame.photo.id)).size >= Min_Photos)
      .map(({ width, frames }) => {
        const sizes = numeric_Summary(frames.map((frame) => frame.ratio));
        const gaps = numeric_Summary(frames.map((frame) => frame.gap));
        return { set: Set_Label, sharp_version: pair.version, width_px: width, pairs: frames.length,
          photos: new Set(frames.map((frame) => frame.photo.id)).size,
          median_avif_bytes: median(frames.map((frame) => frame.avif.bytes)),
          median_webp_bytes: median(frames.map((frame) => frame.webp.bytes)),
          min_webp_bytes_over_avif: sizes.min, median_webp_bytes_over_avif: sizes.median, max_webp_bytes_over_avif: sizes.max,
          min_webp_score_minus_avif: gaps.min, median_webp_score_minus_avif: gaps.median, max_webp_score_minus_avif: gaps.max,
          avif_smaller_pairs: frames.filter((frame) => frame.ratio > 1).length,
          sevenfold_pairs: frames.filter((frame) => frame.ratio >= 7).length,
          avif_higher_score_pairs: frames.filter((frame) => frame.gap < 0).length };
      });
  });
  const matched = Phone_Pairs.flatMap((pair) => Width_Targets.map((target) => {
    const values = photos.filter((photo) => selection.includes(photo.position)).flatMap((photo) => {
      const { rows: avif } = sample_Set(samples, photo, photo.width, pair.avif);
      const { rows: webp } = sample_Set(samples, photo, photo.width, pair.webp);
      if (!avif.some((row) => row.role === "curve") || !webp.some((row) => row.role === "curve")) {
        throw new Error(`Missing the native quality sweep for ${photo.id}, Sharp ${pair.version}. Complete own-phones.`);
      }
      const a = interpolate_Bytes(avif, target).bytes;
      const w = interpolate_Bytes(webp, target).bytes;
      return a && w ? [{ ratio: w / a, avif: a, webp: w }] : [];
    });
    // An undersized group could expose individual measurements. Publish its coverage only.
    const complete = values.length >= Min_Photos;
    const ratio = complete ? numeric_Summary(values.map((value) => value.ratio)) : undefined;
    return { set: Set_Label, sharp_version: pair.version, width: "native", target_score: target, photos: selection.length,
      matched_photos: values.length, min_webp_bytes_over_avif: ratio?.min, median_webp_bytes_over_avif: ratio?.median,
      max_webp_bytes_over_avif: ratio?.max, median_avif_bytes: complete ? median(values.map((value) => value.avif)) : undefined,
      median_webp_bytes: complete ? median(values.map((value) => value.webp)) : undefined };
  }));
  const widths = photos.map((photo) => photo.width);
  const sizes = photos.map((photo) => photo.source_Bytes);
  write_Csv(join(paths.data, "own_Phone_Corpus.csv"), [{ set: Set_Label, photos: photos.length,
    jpeg_photos: photos.filter((photo) => photo.format === "jpeg").length,
    png_photos: photos.filter((photo) => photo.format === "png").length,
    photos_below_6016_px: widths.filter((width) => width < 6016).length, max_native_width_px: Math.max(...widths),
    min_source_bytes: Math.min(...sizes), max_source_bytes: Math.max(...sizes),
    measured_breakpoint_frames: photos.reduce((count, photo) => count + photo.widths.length, 0), matched_photos: selection.length }]);
  write_Csv(join(paths.charts, "own_Phone_Defaults.csv"), by_Version);
  write_Csv(join(paths.charts, "own_Phone_Matched.csv"), matched);
}
