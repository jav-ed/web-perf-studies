import { stat } from "node:fs/promises";
import { join } from "node:path";
import type { Paths } from "../Corpus/Experiment";
import { prepare_Png_Reference, type Reference } from "../Corpus/Inputs";
import { load_Own_Photos } from "../Corpus/Own_Photo_Inputs";
import { load_Phone_Inputs } from "../Corpus/Phone_Inputs";
import { Pictures } from "../Corpus/Site";
import { Avif_Qualities, Own_Phones, Public_Phones, Site_Pictures, write_Avif_Quality,
  type Frame_Scores } from "../Results/Avif_Quality";
import { read_Samples } from "../Results/Charts";
import { Csv_Log, read_Csv } from "../Results/Csv";
import { require_Programs, Time_Program } from "./Host";
import { verified_Sample } from "./Phones";
import { Quality_Log } from "./Quality";
import { time_Encode } from "./Timing";

const Step = "Avif_Quality";
const Webp_Quality = 80;
const Avif_Profile = "sharp_Avif";
const Webp_Profile = "sharp_Webp";

export type Frame = { set: Frame_Scores["set"]; image: string; source: string;
  requested_Width: number; width: number; alpha?: boolean };

async function public_Frames(paths: Paths): Promise<Frame[]> {
  const photos = await load_Phone_Inputs(paths);
  return photos.flatMap(({ id, source }) => [640, 1280, 1920, 2560].map((width) => ({
    set: Public_Phones, image: id, source, requested_Width: width, width,
  })));
}

function site_Frames(paths: Paths): Frame[] {
  return Pictures.map(({ id, stem, width }) => ({ set: Site_Pictures, image: id,
    source: join(paths.images, "Site", `${stem}.webp`), requested_Width: width, width }));
}

async function own_Frames(paths: Paths): Promise<Frame[]> {
  const photos = await load_Own_Photos(paths);
  // Astro caps requested widths at the oriented source width.
  return photos.flatMap((photo) => [1280, 1920].map((requested_Width) => ({
    set: Own_Phones, image: photo.id, source: photo.source, alpha: photo.alpha,
    requested_Width, width: Math.min(requested_Width, photo.width),
  })));
}

function prepare_Frame(work: string, frame: Frame): Promise<Reference> {
  return prepare_Png_Reference(frame.image, frame.set, join(work, "References"), frame.source, frame.width, frame.alpha);
}

export async function avif_Frames(paths: Paths) {
  return [...await public_Frames(paths), ...site_Frames(paths), ...await own_Frames(paths)];
}

export async function score_Avif_Frames(work: string, inputs: Frame[], resume = false) {
  require_Programs(["nice", "ionice", "bun", "avifdec", "ssimulacra2"]);
  const raw = join(work, "quality.csv");
  const previous = resume ? read_Samples(raw) : [];
  const columns = resume ? Object.keys(read_Csv(raw)[0]) : undefined;
  for (const sample of previous) {
    const { path, bytes } = verified_Sample(sample);
    if ((await stat(path)).size !== bytes) throw new Error(`Checkpoint changed for ${path}. Rebuild the AVIF sweep.`);
  }
  const log = new Quality_Log(join(work, "Encodes"), new Csv_Log(raw, columns), true, previous);
  const frames: Frame_Scores[] = [];
  for (const frame of inputs) {
    console.log(`Scoring ${frame.image} at ${frame.width}px (requested ${frame.requested_Width}px)`);
    const ref = await prepare_Frame(work, frame);
    const webp = verified_Sample(await log.sample(ref, Webp_Profile, Webp_Quality, "webp_q80", frame.source));
    const avif = [];
    for (const quality of Avif_Qualities) {
      const sample = verified_Sample(await log.sample(ref, Avif_Profile, quality, "avif_sweep", frame.source));
      avif.push({ ...sample, quality });
    }
    if ([webp, ...avif].some((sample) => sample.height !== ref.height)) {
      throw new Error(`Reference and encode heights disagree for ${frame.image} at ${frame.width}px.`);
    }
    frames.push({ set: frame.set, image: frame.image, requested_Width: frame.requested_Width,
      width: ref.width, height: ref.height, webp, avif });
    Bun.gc(true);
  }
  return frames;
}

export async function run_Avif_Quality(paths: Paths, resume = false) {
  const frames = await score_Avif_Frames(join(paths.generated, Step), await avif_Frames(paths), resume);
  write_Avif_Quality(paths, frames);
}

export async function time_Avif_Quality(paths: Paths, quality_Text: string) {
  require_Programs(["nice", "ionice", "bun", Time_Program]);
  const quality = Number(quality_Text);
  if (!Avif_Qualities.some((candidate) => candidate === quality && candidate > 50)) {
    throw new Error("Choose one measured AVIF quality above q50 to time: 55, 60, 65 or 70.");
  }
  const work = join(paths.generated, Step);
  const chosen = [...await public_Frames(paths), ...site_Frames(paths)].filter(({ image, width }) => (
    (image === "tagaytay" && width === 1920) || (image === "green_Landing" && width === 800)
  ));
  if (chosen.length !== 2) throw new Error("Expected the Tagaytay 1920px and landing 800px timing cases.");
  const raw = new Csv_Log(join(paths.data, "avif_Quality_Timings.csv"));
  for (const frame of chosen) {
    const ref = await prepare_Frame(work, frame);
    for (const candidate of [50, quality]) {
      await time_Encode(raw, join(work, "Timed"), ref, Avif_Profile, "avif_quality",
        { quality: candidate, source: frame.source, require_Completion: true });
    }
  }
}
