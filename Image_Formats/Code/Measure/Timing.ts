import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { Defaults, prepare_Input, prepare_Width_Input, type Reference } from "../Corpus/Inputs";
import { quality_Log, reference_Dir, type Paths } from "../Corpus/Experiment";
import { encoder_Command, Profiles, type Format, type Profile_Id } from "./Codecs";
import { load_Fields, require_Success, run_Command, type Run } from "./Host";
import { nearest_Sample, type Sample } from "./Quality";
import { Csv_Log, show_Command, show_Path } from "../Results/Csv";

const Repetitions = 5;
const Decode_Frames = 8;
const Match_Score = 85;

const Photo_Profiles: Profile_Id[] = [
  "jpeg", "jpeg_Optimize", "webp", "webp_6", "avif", "avif_8", "jxl", "jxl_4", "png", "png_4",
  "sharp_Jpeg", "sharp_Mozjpeg", "sharp_Webp", "sharp_Webp_6", "sharp_Avif", "sharp_Avif_2", "sharp_Png", "sharp_Png_9",
];
const Ui_Profiles: Profile_Id[] = [
  "png", "png_4", "webp_Lossless", "webp_9", "avif_Lossless", "avif_Lossless_8",
  "jxl_Lossless", "jxl_Lossless_4", "sharp_Png", "sharp_Png_9", "sharp_Webp_Lossless",
  "sharp_Webp_Lossless_6", "sharp_Avif_Lossless",
];
const Decoders: Record<Format, string> = { jpeg: "mjpeg", png: "png", avif: "libdav1d", jxl: "libjxl", webp: "webp" };

export function median(values: number[]) {
  if (!values.length) throw new Error("Cannot compute the median of an empty series.");
  const sorted = values.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function ffmpeg_Command(sample: Sample) {
  const { format } = Profiles[sample.profile];
  const demuxer = format === "jpeg" ? ["-f", "image2", "-pattern_type", "none"] : [];
  return ["ffmpeg", "-hide_banner", "-loglevel", "info", "-benchmark", "-progress", "pipe:1", "-nostats",
    "-stream_loop", String(Decode_Frames - 1), "-threads", "4", "-filter_threads", "1",
    ...demuxer, "-c:v", Decoders[format], "-i", sample.path, "-map", "0:v:0", "-an",
    "-frames:v", String(Decode_Frames), "-pix_fmt", "rgba", "-threads", "1", "-f", "rawvideo", "-y", "/dev/null"];
}

function work_Ms(run: Run, phase: string, encoder: string) {
  if (phase === "decode") {
    const time = /\brtime=([\d.]+)s/.exec(run.stderr)?.[1];
    if (!time || !run.stdout.includes(`frame=${Decode_Frames}\n`)) {
      throw new Error(`FFmpeg did not report a timing for ${Decode_Frames} decoded frames.\n${run.stderr}`);
    }
    return 1000 * Number(time) / Decode_Frames;
  }
  if (encoder !== "sharp") return run.wall_ms;
  const time = /^SHARP_PIPELINE_MS ([\d.]+)$/m.exec(run.stdout)?.[1];
  if (!time) throw new Error(`Sharp did not print a pipeline timing.\n${run.stdout}`);
  return Number(time);
}

type Timing_Group = {
  phase: string; scenario: string; ref: Reference; profile: Profile_Id; command: string[];
  quality?: number; score?: number; target?: number; source: string; output?: string; bytes?: number;
  require_Completion?: boolean;
};

async function time_Group(log: Csv_Log, group: Timing_Group) {
  const { phase, scenario, ref, profile, command, quality, score, target, source, output } = group;
  const codec = Profiles[profile];
  const runs: Run[] = [];
  const record = async (run: Run, attempt: number, status: string) => {
    const usage = /^PERF_RUSAGE (\d+) ([\d.]+) ([\d.]+)$/m.exec(run.stderr);
    if (!run.oom && !usage) throw new Error(`GNU time did not report resource usage.\n${run.stderr}`);
    const bytes = output && !run.oom ? (await stat(output)).size : group.bytes;
    log.add({
      scenario, phase, image: ref.id, kind: ref.kind, width: ref.width, height: ref.height,
      profile, format: codec.format, encoder: codec.encoder, preset: codec.preset, effort: codec.effort,
      chroma: codec.chroma, lossless_mode: codec.lossless, decoder: phase === "decode" ? Decoders[codec.format] : "",
      quality, target, score, bytes, attempt, status,
      wall_ms: run.wall_ms, work_ms: run.oom ? undefined : work_Ms(run, phase, codec.encoder),
      peak_rss_kib: usage?.[1], user_s: usage?.[2], sys_s: usage?.[3],
      frames_per_run: phase === "decode" ? Decode_Frames : 1,
      source: show_Path(source), command: show_Command(command), ...load_Fields(run),
    });
  };
  console.log(`Timing ${scenario} ${phase} ${ref.id} ${ref.width}px ${profile}`);
  for (let index = 0; index < Repetitions; index++) {
    const run = run_Command(command, true);
    if (run.oom) {
      if (group.require_Completion) require_Success(run, command);
      for (const [previous, good] of runs.entries()) await record(good, previous + 1, "aborted_oom");
      await record(run, index + 1, "oom");
      return;
    }
    require_Success(run, command);
    runs.push(run);
  }
  const quiet_Before = median(runs.map((run) => run.load_before[0]));
  const quiet_After = median(runs.map((run) => run.load_after[0]));
  let accepted = 0;
  for (let index = 0; accepted < Repetitions; index++) {
    if (index >= Repetitions * 4) {
      throw new Error(`Load stayed elevated while timing ${profile} at ${ref.width}px. Rerun the timing step under a stable load.`);
    }
    const run = index < runs.length ? runs[index] : run_Command(command, true);
    if (run.oom) {
      if (group.require_Completion) require_Success(run, command);
      await record(run, index + 1, "oom");
      return;
    }
    require_Success(run, command);
    const elevated = run.load_before[0] > quiet_Before + 0.75 || run.load_after[0] > quiet_After + 0.75;
    await record(run, index + 1, elevated ? "rejected_load" : "accepted");
    if (!elevated) accepted++;
    if (elevated && index + 1 >= runs.length) await Bun.sleep(4000);
  }
}

export async function time_Encode(log: Csv_Log, output_Dir: string, ref: Reference, profile: Profile_Id, scenario: string,
  config: { quality?: number; score?: number; target?: number; source?: string; require_Completion?: boolean } = {},
) {
  await mkdir(output_Dir, { recursive: true });
  const output = join(output_Dir, `${ref.id}-${ref.width}-${profile}.${Profiles[profile].format}`);
  const command = encoder_Command(profile, ref, output, config.quality, config.source);
  await time_Group(log, {
    ...config, phase: "encode", scenario, ref, profile, command, output, source: config.source ?? ref.path,
  });
}

export async function run_Timing(paths: Paths) {
  const step = "Timing";
  const refs = reference_Dir(paths, step);
  const raw = new Csv_Log(join(paths.data, "timings.csv"));
  const quality = quality_Log(paths, step, "timing_Quality.csv");
  const output = join(paths.generated, step, "Timed");
  const photo = await prepare_Input("lost_Horse_Valley", 1280, paths.images, refs);
  const decode_Inputs: Sample[] = [];
  for (const profile of Photo_Profiles) {
    const codec = Profiles[profile];
    const sample = codec.lossless
      ? await quality.sample(photo, profile, undefined, "lossless")
      : nearest_Sample(await quality.curve(photo, profile, [Match_Score], true), Match_Score);
    if (!sample || sample.status !== "ok") {
      throw new Error(`Unable to find a valid ${profile} timing input at ${photo.width}px.`);
    }
    await time_Encode(raw, output, photo, profile, "photo_prepared", {
      quality: sample.quality, score: sample.score, target: codec.lossless ? 100 : Match_Score,
    });
    if (["jpeg", "png", "webp", "avif", "jxl"].includes(profile)) decode_Inputs.push(sample);
  }
  for (const sample of decode_Inputs) {
    await time_Group(raw, { phase: "decode", scenario: "photo_prepared", ref: photo, profile: sample.profile,
      command: ffmpeg_Command(sample), quality: sample.quality, score: sample.score, bytes: sample.bytes, source: sample.path,
      target: Profiles[sample.profile].lossless ? 100 : Match_Score });
  }
  const ui = await prepare_Input("ui_Light", 1280, paths.images, refs);
  for (const profile of Ui_Profiles) {
    const sample = await quality.sample(ui, profile, undefined, "lossless");
    await time_Encode(raw, output, ui, profile, "ui_lossless", { score: sample.score, target: 100 });
  }

  // Use one original JPEG and time the full rotate, resize, and encode path for each width and format.
  const photo_Source = join(paths.images, "lost_Horse_Valley.jpg");
  for (const width of Defaults.width_Study.lost_Horse_Valley) {
    const ref = width === photo.width ? photo : await prepare_Input("lost_Horse_Valley", width, paths.images, refs);
    for (const profile of ["sharp_Jpeg", "sharp_Png", "sharp_Webp", "sharp_Avif"] as const) {
      await time_Encode(raw, output, ref, profile, "sharp_build_defaults", { source: photo_Source });
    }
    Bun.gc(true);
  }
  const wide = await prepare_Width_Input("lost_Horse_Panorama", 6016, paths.images, refs);
  for (const profile of ["sharp_Jpeg", "sharp_Png", "sharp_Webp", "sharp_Avif"] as const) {
    await time_Encode(raw, output, wide, profile, "sharp_wide_crop", { source: wide.path });
  }
}
