import { mkdir, stat, unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import sharp from "sharp";
import type { Reference } from "../Corpus/Inputs";
import { Csv_Log, show_Command, show_Path, type Row } from "../Results/Csv";
import { encoder_Command, Profiles, type Format, type Profile_Id } from "./Codecs";
import { load_Fields, require_Success, run_Command, run_Checked, Threads, type Run } from "./Host";

export type Sample = {
  profile: Profile_Id; quality?: number; image: string; width: number; height: number; kind: string; role: string;
  alpha: boolean; path: string; bytes?: number; score?: number; exact?: boolean; status: string;
};

const Seed_Qualities = [7, 25, 45, 65, 80, 92, 99];
const Wide_Qualities = [35, 65, 85, 97];

function sample_Tag(image: string, width: number, profile: Profile_Id, quality?: number) {
  return `${image}-${width}-${profile}-${quality ?? "auto"}`;
}

export async function decode_Pixels(input: string, format: Format, output: string) {
  if (format === "avif") {
    run_Checked(["avifdec", "-c", "dav1d", "-j", String(Threads), "-d", "8", "--png-compress", "1", input, output]);
  } else if (format === "jxl") {
    run_Checked(["djxl", input, output, "--quiet", `--num_threads=${Threads}`]);
  } else {
    await sharp(input).toColourspace("srgb").png({ compressionLevel: 1 }).toFile(output);
  }
  return output;
}

async function compare_Pixels(a: string, b: string) {
  const first = await sharp(a).toColourspace("srgb").raw().toBuffer();
  const second = await sharp(b).toColourspace("srgb").raw().toBuffer();
  return first.equals(second);
}

export function metric_Command(ref: string, pixels: string) {
  return ["ssimulacra2", ref, pixels];
}

export function read_Score(run: Run) {
  const printed = run.stdout.trim();
  const score = Number(printed);
  if (!printed || !Number.isFinite(score) || score > 100.000001) {
    throw new Error(`SSIMULACRA2 printed an invalid score ${JSON.stringify(printed)}.`);
  }
  return score;
}

export async function score_Encoded(ref: Reference, input: string, format: Format, exact_Expected = false) {
  const needs_Png = format === "avif" || format === "webp" || (format === "jxl" && exact_Expected);
  const decoded = join(dirname(ref.path), `decoded-${basename(input)}.png`);
  const pixels = needs_Png ? await decode_Pixels(input, format, decoded) : input;
  try {
    const exact = exact_Expected ? await compare_Pixels(ref.path, pixels) : undefined;
    const command = metric_Command(ref.path, pixels);
    const run = run_Command(command);
    if (!run.oom) require_Success(run, command);
    return { exact, score: run.oom ? undefined : read_Score(run), run };
  } finally {
    if (needs_Png) await unlink(pixels);
  }
}

function score_Load(run: Run | undefined) {
  return {
    score_load_1m_before: run?.load_before[0], score_load_5m_before: run?.load_before[1], score_load_15m_before: run?.load_before[2],
    score_load_1m_after: run?.load_after[0], score_load_5m_after: run?.load_after[1], score_load_15m_after: run?.load_after[2],
  };
}

export class Quality_Log {
  private readonly dir: string;
  private readonly log: Csv_Log;
  private readonly samples = new Map<string, Sample>();
  private readonly scores: Map<string, { path: string; scored: Awaited<ReturnType<typeof score_Encoded>> }> | undefined;

  constructor(dir: string, log: Csv_Log, reuse_Identical_Scores = false, previous: Sample[] = []) {
    this.dir = dir;
    this.log = log;
    this.scores = reuse_Identical_Scores ? new Map() : undefined;
    for (const sample of previous) {
      const tag = sample_Tag(sample.image, sample.width, sample.profile, sample.quality);
      if (this.samples.has(tag)) throw new Error(`Duplicate scored encode ${tag} in the checkpoint. Check the source log.`);
      this.samples.set(tag, sample);
    }
  }

  async sample(ref: Reference, profile: Profile_Id, quality?: number, role = "curve", source?: string): Promise<Sample> {
    const codec = Profiles[profile];
    if (quality === undefined && !codec.lossless && !source) {
      throw new Error(`Give ${profile} a quality value or a source for the Sharp default replay.`);
    }
    const tag = sample_Tag(ref.id, ref.width, profile, quality);
    const existing = this.samples.get(tag);
    if (existing) return existing;
    await mkdir(this.dir, { recursive: true });
    const path = join(this.dir, `${tag}.${codec.format}`);
    const command = encoder_Command(profile, ref, path, quality, source);
    const run = run_Command(command);
    if (!run.oom) require_Success(run, command);
    // Both Sharp versions still encode. A byte-identical result against the same reference needs one metric run.
    const identity = this.scores && !run.oom
      ? JSON.stringify([ref.path, codec.format, codec.lossless, Bun.SHA256.hash(await Bun.file(path).bytes(), "hex")])
      : undefined;
    const reused = identity === undefined ? undefined : this.scores!.get(identity);
    const scored = run.oom ? undefined : reused?.scored ?? await score_Encoded(ref, path, codec.format, codec.lossless);
    if (identity !== undefined && !reused && scored && !scored.run.oom) this.scores!.set(identity, { path, scored });
    const status = run.oom ? "encoder_oom" : scored?.run.oom ? "metric_oom" : "ok";
    const bytes = run.oom ? undefined : (await stat(path)).size;
    if (bytes === 0) throw new Error(`Encoder ${codec.encoder} wrote an empty file for ${tag}.`);
    const sample = {
      profile, quality, image: ref.id, width: ref.width, height: ref.height, kind: ref.kind, role,
      alpha: ref.alpha, path, bytes, score: scored?.score, exact: scored?.exact, status,
    };
    const row: Row = {
      ...sample, path: show_Path(path), format: codec.format, encoder: codec.encoder, preset: codec.preset,
      lossless_mode: codec.lossless, effort: codec.effort, chroma: codec.chroma,
      source: show_Path(source ?? ref.path), command: show_Command(command),
      ...load_Fields(run), ...score_Load(reused ? undefined : scored?.run),
      ...(this.scores ? { score_reused_from: reused ? show_Path(reused.path) : "" } : {}),
    };
    this.log.add(row);
    this.samples.set(tag, sample);
    if (status !== "ok") console.log(`  ${tag} ${status}`);
    return sample;
  }

  async curve(ref: Reference, profile: Profile_Id, targets: number[], wide = false, source?: string) {
    const values: Sample[] = [];
    const add_Sample = async (q: number) => {
      const sample = await this.sample(ref, profile, q, "curve", source);
      if (!values.includes(sample)) values.push(sample);
    };
    for (const quality of (wide ? Wide_Qualities : Seed_Qualities)) {
      await add_Sample(quality);
      if (values.at(-1)?.status !== "ok") return values;
    }
    // Sample both sides of the target and refine only where an observed candidate can improve the bracket.
    for (const target of targets) {
      if (values.every((sample) => sample.score! < target)) await add_Sample(profile.startsWith("jxl") ? 99 : 100);
      if (values.every((sample) => sample.score! > target)) await add_Sample(1);
      for (let attempt = 0; attempt < (wide ? 2 : 3); attempt++) {
        const [low, high] = bracket_Score(values, target);
        if (!low || !high || Math.min(target - low.score!, high.score! - target) < 0.6) break;
        const min = Math.min(low.quality!, high.quality!);
        const max = Math.max(low.quality!, high.quality!);
        if (max - min < 2) break;
        const q = low.quality! + (target - low.score!) / (high.score! - low.score!) * (high.quality! - low.quality!);
        const next = Math.max(min + 1, Math.min(max - 1, Math.round(q)));
        if (values.some((sample) => sample.quality === next)) break;
        await add_Sample(next);
      }
    }
    return values;
  }
}

export function pareto_Samples(values: Sample[]) {
  const sorted = values
    .filter((row) => row.status === "ok" && row.score !== undefined && row.bytes !== undefined)
    .sort((a, b) => a.bytes! - b.bytes! || b.score! - a.score!);
  const front: Sample[] = [];
  for (const sample of sorted) {
    if (!front.length || sample.score! > front.at(-1)!.score!) front.push(sample);
  }
  return front;
}

export function bracket_Score(values: Sample[], target: number) {
  const front = pareto_Samples(values);
  return [front.findLast((s) => s.score! <= target), front.find((s) => s.score! >= target)];
}

export function interpolate_Bytes(values: Sample[], target: number) {
  const [low, high] = bracket_Score(values, target);
  if (!low || !high) return { low, high, bytes: undefined };
  if (low === high) return { low, high, bytes: low.bytes };
  const part = (target - low.score!) / (high.score! - low.score!);
  const log_Bytes = Math.log(low.bytes!) + part * (Math.log(high.bytes!) - Math.log(low.bytes!));
  return { low, high, bytes: Math.round(Math.exp(log_Bytes)) };
}

export function nearest_Sample(values: Sample[], target: number, at_Least = false) {
  const available = pareto_Samples(values).filter((sample) => !at_Least || sample.score! >= target);
  return available.sort((a, b) => Math.abs(a.score! - target) - Math.abs(b.score! - target) || a.bytes! - b.bytes!)[0];
}
