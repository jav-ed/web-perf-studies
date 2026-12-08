import { stat } from "node:fs/promises";
import { join } from "node:path";
import { quality_Log, reference_Dir, Width_Targets, type Paths } from "../Corpus/Experiment";
import { assert_File, prepare_Png_Reference, type Reference } from "../Corpus/Inputs";
import { load_Phone_Inputs } from "../Corpus/Phone_Inputs";
import { Csv_Log, read_Csv } from "../Results/Csv";
import { read_Samples } from "../Results/Charts";
import { require_Programs, Time_Program } from "./Host";
import { bracket_Score, Quality_Log, type Sample } from "./Quality";
import { time_Encode } from "./Timing";

export const Phone_Pairs = [
  { version: "0.33.5", avif: "site_Avif", webp: "site_Webp" },
  { version: "0.35.5", avif: "sharp_Avif", webp: "sharp_Webp" },
] as const;
export const Phone_Default_Quality = { avif: 50, webp: 80 };
const Phone_Profiles = Phone_Pairs.flatMap(({ avif, webp }) => [avif, webp]);
type Phone_Profile = typeof Phone_Profiles[number];

export function matched_Phone_Widths(native_Width: number) {
  return [640, 3840, 6016, native_Width].filter((width, index, widths) => width <= native_Width && widths.indexOf(width) === index);
}

export function verified_Sample(sample: Sample) {
  if (sample.status !== "ok" || sample.score === undefined || !sample.bytes) {
    throw new Error(`Missing phone score or bytes for ${sample.image} ${sample.width}px ${sample.profile}. Check the probe status ${sample.status}, the decoder, and available memory.`);
  }
  return { ...sample, score: sample.score, bytes: sample.bytes };
}

export async function sample_Phone_Curve(log: Quality_Log, ref: Reference, profile: Phone_Profile, source: string,
  baseline: ReturnType<typeof verified_Sample>, targets: number[]) {
  const is_Avif = profile.endsWith("Avif");
  const default_Quality = Phone_Default_Quality[is_Avif ? "avif" : "webp"];
  const samples = [{ ...baseline, quality: default_Quality }];
  const sample_Quality = async (quality: number) => {
    if (samples.some((sample) => sample.quality === quality)) return;
    const sample = verified_Sample(await log.sample(ref, profile, quality, "curve", source));
    samples.push({ ...sample, quality });
  };

  for (const quality of (is_Avif ? [65, 82] : [65, 94])) await sample_Quality(quality);
  for (const target of [...new Set(targets)].sort((a, b) => a - b)) {
    // Measure the edge of the scale before reporting that a target could not be bracketed.
    if (samples.every((sample) => sample.score < target)) await sample_Quality(100);
    if (samples.every((sample) => sample.score > target)) await sample_Quality(1);
    const [low, high] = bracket_Score(samples, target);
    if (!low || !high || Math.min(target - low.score!, high.score! - target) <= 1) continue;
    if (high.quality! - low.quality! <= 1) continue;
    const estimate = low.quality! + (target - low.score!) / (high.score! - low.score!) * (high.quality! - low.quality!);
    await sample_Quality(Math.max(low.quality! + 1, Math.min(high.quality! - 1, Math.round(estimate))));
  }
}

export async function run_Phones(paths: Paths, resume = false) {
  require_Programs(["nice", "ionice", "bun", "avifdec", "ssimulacra2"]);
  const inputs = await load_Phone_Inputs(paths);
  const raw = join(paths.data, "phone_Quality.csv");
  const checkpoints = resume ? read_Samples(raw) : [];
  for (const sample of checkpoints) {
    const { bytes, path } = verified_Sample(sample);
    if ((await stat(path)).size !== bytes) throw new Error(`Checkpoint byte count changed for ${path}. Restore the encode or run phones from the start.`);
  }
  const columns = resume ? Object.keys(read_Csv(raw)[0]) : undefined;
  const log = new Quality_Log(join(paths.generated, "Phones", "Encodes"), new Csv_Log(raw, columns), true, checkpoints);
  const refs = reference_Dir(paths, "Phones");
  const matches = [];
  // Keep the scorer and encoder serial. At native dimensions the reference metric alone can use 7 GiB.
  for (const phone of inputs) {
    for (const width of phone.widths) {
      console.log(`Phone defaults ${phone.id} ${width}px`);
      const previous = checkpoints.find((sample) => sample.image === phone.id && sample.width === width);
      const ref = previous
        ? { id: phone.id, kind: phone.kind, width, height: previous.height, alpha: false, path: join(refs, `${phone.id}-${width}.png`) }
        : await prepare_Png_Reference(phone.id, phone.kind, refs, phone.source, width);
      if (previous) await assert_File(ref.path);
      for (const pair of Phone_Pairs) {
        const avif = verified_Sample(await log.sample(ref, pair.avif, undefined, "default", phone.source));
        const webp = verified_Sample(await log.sample(ref, pair.webp, undefined, "default", phone.source));
        if (matched_Phone_Widths(phone.width).includes(width)) matches.push({ ref, pair, source: phone.source, avif, webp });
      }
      Bun.gc(true);
    }
  }
  for (const { ref, pair, source, avif, webp } of matches) {
    console.log(`Phone matched quality ${ref.id} ${ref.width}px Sharp ${pair.version}`);
    await sample_Phone_Curve(log, ref, pair.avif, source, avif, [...Width_Targets, webp.score]);
    await sample_Phone_Curve(log, ref, pair.webp, source, webp, Width_Targets);
    Bun.gc(true);
  }
}

export async function probe_Sevenfold(paths: Paths) {
  require_Programs(["nice", "ionice", "bun", "avifdec", "ssimulacra2"]);
  // Hold a 13 MB-plus photo at the site's widest rung and change only AVIF quality.
  const image = "tagaytay";
  const width = 6016;
  const profile = Phone_Pairs[1];
  const photo = (await load_Phone_Inputs(paths)).find(({ id }) => id === image);
  if (!photo) throw new Error(`Missing phone input ${image}. Restore it in Phone_Inputs.ts and run phone-inputs.`);
  const rows = read_Csv(join(paths.data, "phone_Quality.csv"));
  const baseline = rows.find((row) => row.image === image && row.width === String(width)
    && row.role === "default" && row.profile === profile.webp);
  const webp_Bytes = Number(baseline?.bytes);
  if (baseline?.status !== "ok" || !Number.isSafeInteger(webp_Bytes) || webp_Bytes <= 0) {
    throw new Error(`Missing the WebP default for ${image}, ${width}px, Sharp ${profile.version}. Run phones before phone-sevenfold.`);
  }
  const step = "Phones/Sevenfold";
  const ref = await prepare_Png_Reference(image, photo.kind, reference_Dir(paths, step), photo.source, width);
  const log = quality_Log(paths, step, "phone_Sevenfold.csv");
  for (const quality of [30, 20, 10, 1]) {
    const sample = verified_Sample(await log.sample(ref, profile.avif, quality, "sevenfold_probe", photo.source));
    if (webp_Bytes / sample.bytes >= 7) break;
  }
}

export async function time_Phones(paths: Paths) {
  require_Programs(["nice", "ionice", "bun", Time_Program]);
  const inputs = await load_Phone_Inputs(paths);
  const log = new Csv_Log(join(paths.data, "phone_Timings.csv"));
  const output = join(paths.generated, "Phones", "Timed");
  for (const phone of inputs) {
    const ref = { ...phone, path: phone.source, alpha: false };
    for (const profile of Phone_Profiles) {
      await time_Encode(log, output, ref, profile, "phone_native_defaults", { source: phone.source, require_Completion: true });
    }
  }
}
