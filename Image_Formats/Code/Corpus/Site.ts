import { createHash } from "node:crypto";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import { basename, extname, join, relative } from "node:path";
import sharp from "sharp";
import { assert_File, prepare_Reference } from "./Inputs";
import { quality_Log, reference_Dir, type Paths } from "./Experiment";
import { interpolate_Bytes, nearest_Sample, score_Encoded } from "../Measure/Quality";
import { type Format, type Profile_Id, Profiles } from "../Measure/Codecs";
import { Csv_Log, show_Path, write_Csv } from "../Results/Csv";
import { time_Encode } from "../Measure/Timing";

const Release = "2026-11-27_p118_d551d238";
const Checkout = "c6d71b27";
const Historical_Checkout = "18b94c45";
export const Pictures = [
  { id: "avatar", stem: "avatar.BSDiTWKh", width: 255, avif: "1fCY8s", webp: "2taDwE", duplicate: "26M0Pb" },
  { id: "green_Landing", stem: "green_Landing.CDNcCwb7", width: 640, avif: "19h06z", webp: "Z2wdwNS", duplicate: "Z20vaTa" },
  { id: "green_Landing", stem: "green_Landing.CDNcCwb7", width: 800, avif: "1xTnHI", webp: "ZEe9WW", duplicate: "ZD6Xru" },
] as const;

const Variants = [
  ["avif", "site_Avif", "sharp_Avif", 50],
  ["webp", "site_Webp", "sharp_Webp", 80],
] as const;

const Alternatives: Profile_Id[] = ["sharp_Avif_2", "sharp_Webp", "sharp_Jpeg", "sharp_Png", "jxl"];

function hash(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

async function file_Data(path: string) {
  await assert_File(path);
  const contents = await readFile(path);
  return { bytes: contents.length, sha256: hash(contents) };
}

async function* walk(dir: string): AsyncGenerator<string> {
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

export async function inventory_Site(paths: Paths, dist: string) {
  const root = await realpath(dist);
  const release = basename(root);
  const rows = [];
  for await (const path of walk(root)) {
    const extension = extname(path).toLowerCase();
    if (![".avif", ".webp", ".jpeg", ".jpg", ".png", ".jxl"].includes(extension)) continue;
    const file = relative(root, path);
    rows.push({ release, file, format: extension.slice(1), folder: file.split("/")[0], ...(await file_Data(path)),
      mtime_utc: (await stat(path)).mtime.toISOString() });
  }
  write_Csv(join(paths.data, "site_Deploy_Inventory.csv"), rows);
  console.log(`Read ${rows.length} raster files from ${release}.`);
}

async function inventory_Pictures(paths: Paths) {
  const dir = join(paths.images, "Site");
  const rows = [];
  for (const file of (await readdir(dir)).sort()) {
    const variant = Pictures.find((picture) => file.startsWith(picture.stem));
    if (!variant) throw new Error(`The site snapshot contains an undeclared file ${file}.`);
    const original = file === `${variant.stem}.webp`;
    const duplicate = Pictures.some((picture) => file === `${picture.stem}_${picture.duplicate}.webp`);
    const path = join(dir, file);
    const size = await sharp(path).metadata();
    rows.push({ release: Release, file, asset: variant.id, role: original ? "source" : duplicate ? "duplicate" : "picture",
      width: size.width, height: size.height, format: extname(file).slice(1), ...(await file_Data(path)) });
  }
  write_Csv(join(paths.data, "site_Picture_Files.csv"), rows);
}

export async function run_Site(paths: Paths) {
  const step = "Site";
  await inventory_Pictures(paths);
  const refs = reference_Dir(paths, step);
  const quality = quality_Log(paths, step, "site_Quality.csv");
  const timings = new Csv_Log(join(paths.data, "site_Timings.csv"));
  const replay = new Csv_Log(join(paths.data, "site_Replay.csv"));
  const alternatives = new Csv_Log(join(paths.data, "site_Alternatives.csv"));
  const dir = join(paths.images, "Site");
  for (const picture of Pictures) {
    const source = join(dir, `${picture.stem}.webp`);
    const ref = await prepare_Reference(picture.id, "site_photo", refs, source, picture.width);
    let target: { score: number; bytes: number } | undefined;
    for (const [format, profile, current_Profile, default_Quality] of Variants) {
      const actual = join(dir, `${picture.stem}_${picture[format]}.${format}`);
      const actual_Data = await file_Data(actual);
      const actual_Pixels = await sharp(actual).metadata();
      if (actual_Pixels.width !== ref.width || actual_Pixels.height !== ref.height) {
        throw new Error(`Shipped ${actual} does not match the source-only resize dimensions.`);
      }
      const shipped = await score_Encoded(ref, actual, format as Format);
      if (shipped.score === undefined) throw new Error(`Could not score shipped asset ${actual}.`);
      if (format === "avif") target = { score: shipped.score, bytes: actual_Data.bytes };
      const replica = await quality.sample(ref, profile, undefined, "site_default", source);
      if (!replica.bytes || replica.score === undefined) throw new Error(`Could not replay ${actual}.`);
      const replica_Bytes = await readFile(replica.path);
      const replica_Hash = hash(replica_Bytes);
      const current = await quality.sample(ref, current_Profile, undefined, "checkout_default", source);
      if (!current.bytes || current.score === undefined) throw new Error(`Could not replay ${actual} using current Sharp.`);
      const current_Hash = hash(await readFile(current.path));
      replay.add({
        release: Release, checkout: Checkout, historical_checkout: Historical_Checkout, asset: picture.id,
        width: ref.width, height: ref.height, replay_sharp: "0.33.5", current_sharp: "0.35.5",
        format, default_quality: default_Quality, effort: Profiles[profile].effort, chroma: Profiles[profile].chroma,
        shipped: show_Path(actual), shipped_bytes: actual_Data.bytes, shipped_score: shipped.score,
        shipped_sha256: actual_Data.sha256, replay: show_Path(replica.path), replay_bytes: replica.bytes,
        replay_sha256: replica_Hash, replay_score: replica.score, byte_match: actual_Data.sha256 === replica_Hash,
        current_bytes: current.bytes, current_sha256: current_Hash, current_score: current.score,
        current_byte_match: actual_Data.sha256 === current_Hash,
        source: show_Path(source), source_bytes: (await stat(source)).size,
        load_1m_before_score: shipped.run.load_before[0], load_5m_before_score: shipped.run.load_before[1],
        load_15m_before_score: shipped.run.load_before[2], load_1m_after_score: shipped.run.load_after[0],
        load_5m_after_score: shipped.run.load_after[1], load_15m_after_score: shipped.run.load_after[2],
      });
      await time_Encode(timings, join(paths.generated, step, "Timed"), ref, profile, "site_default",
        { score: replica.score, source });
    }
    if (!target) throw new Error(`No shipped AVIF score is available for ${picture.id} at ${ref.width}px.`);
    for (const profile of Alternatives) {
      const codec = Profiles[profile];
      const samples = codec.lossless
        ? [await quality.sample(ref, profile, undefined, "site_lossless", source)]
        : await quality.curve(ref, profile, [target.score], false, codec.encoder === "sharp" ? source : undefined);
      const match = interpolate_Bytes(samples, target.score);
      const nearest = nearest_Sample(samples, target.score);
      const bytes = codec.lossless ? nearest?.bytes : match.bytes;
      alternatives.add({
        asset: picture.id, width: ref.width, height: ref.height, profile, format: codec.format, encoder: codec.encoder,
        effort: codec.effort, chroma: codec.chroma, lossless_mode: codec.lossless, shipped_avif_score: target.score,
        shipped_avif_bytes: target.bytes, bytes, size_delta_percent: bytes === undefined ? undefined : (bytes / target.bytes - 1) * 100,
        low_score: match.low?.score, low_quality: match.low?.quality, high_score: match.high?.score, high_quality: match.high?.quality,
        nearest_quality: nearest?.quality, nearest_score: nearest?.score, nearest_bytes: nearest?.bytes,
        status: codec.lossless ? "lossless_reference" : bytes === undefined ? "unbracketed" : "interpolated",
      });
    }
  }
}
