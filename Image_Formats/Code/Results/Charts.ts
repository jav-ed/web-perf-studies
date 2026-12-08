import { join } from "node:path";
import { Quality_Targets, Width_Targets, type Paths } from "../Corpus/Experiment";
import { Lossless_Defaults, Native_Defaults, Profiles, type Profile_Id } from "../Measure/Codecs";
import { interpolate_Bytes, nearest_Sample, type Sample } from "../Measure/Quality";
import { median } from "../Measure/Timing";
import { read_Csv, Study_Dir, write_Csv, type Row } from "./Csv";
import { build_Crops } from "./Crops";

export function read_Samples(path: string): Sample[] {
  return read_Csv(path).map((row) => ({
    profile: row.profile as Profile_Id,
    image: row.image, kind: row.kind, width: Number(row.width), height: Number(row.height),
    path: join(Study_Dir, row.path), status: row.status, role: row.role, alpha: row.alpha === "true",
    bytes: row.bytes === "" ? undefined : Number(row.bytes), score: row.score === "" ? undefined : Number(row.score),
    exact: row.exact === "" ? undefined : row.exact === "true",
    quality: row.quality === "" ? undefined : Number(row.quality),
  }));
}

function group_By<T>(rows: T[], key: (row: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const tag = key(row);
    if (!groups.has(tag)) groups.set(tag, []);
    groups.get(tag)!.push(row);
  }
  return [...groups.values()];
}

function match_Row(group: Sample[], target: number) {
  const { profile, image, kind, width, height } = group[0];
  const codec = Profiles[profile];
  const match = interpolate_Bytes(group, target);
  const nearest = nearest_Sample(group, target);
  const lossless = codec.lossless && nearest?.exact;
  const oom = group.find((sample) => sample.status.endsWith("_oom"));
  return {
    image, kind, width, height, profile, format: codec.format, chroma: codec.chroma, target,
    bytes: lossless ? nearest?.bytes : match.bytes, nearest_quality: nearest?.quality, nearest_score: nearest?.score,
    nearest_bytes: nearest?.bytes, low_quality: match.low?.quality, low_score: match.low?.score,
    low_bytes: match.low?.bytes, high_quality: match.high?.quality, high_score: match.high?.score, high_bytes: match.high?.bytes,
    status: lossless ? "pixel_exact" : match.bytes !== undefined ? "matched" : oom?.status ?? "unbracketed",
  };
}

function match_Samples(samples: Sample[], targets: number[]) {
  return group_By(samples, (sample) => [sample.image, sample.width, sample.profile].join(":"))
    .flatMap((group) => targets.map((target) => match_Row(group, target)));
}

function quality_Charts(paths: Paths, core: Sample[], widths: Sample[]) {
  const chart = (name: string, rows: Row[]) => write_Csv(join(paths.charts, name + ".csv"), rows);
  const by_Kind = core.filter((row) => Native_Defaults.includes(row.profile) || row.profile === "png");
  chart("quality_Curves", by_Kind.filter((row) => row.status === "ok").map((row) => ({
    image: row.image, kind: row.kind, width: row.width, height: row.height, profile: row.profile,
    format: Profiles[row.profile].format, quality: row.quality, bytes: row.bytes, score: row.score, exact: row.exact,
  })));
  chart("quality_By_Kind", match_Samples(by_Kind, Quality_Targets));
  const compare_Widths = match_Samples(widths, Width_Targets);
  chart("width_Effect", compare_Widths.map((row) => {
    const webp = compare_Widths.find((other) =>
      other.image === row.image && other.width === row.width && other.target === row.target && other.profile === "webp");
    const ratio = webp?.bytes && row.bytes ? webp.bytes / row.bytes : undefined;
    return { ...row, webp_bytes_divided_by_this: ratio };
  }));

  const chroma = core.filter((row) => ["ui_Light", "text_Page"].includes(row.image)
    && ["jpeg", "jpeg_444", "webp", "webp_Sharp_Yuv", "avif", "avif_420", "jxl"].includes(row.profile));
  chart("chroma_Text", match_Samples(chroma, Quality_Targets));
  const graphics = core.filter((row) => ["ui", "text", "flat"].includes(row.kind));
  const lossless = graphics.filter((row) => Lossless_Defaults.includes(row.profile) || ["png_4", "webp_9"].includes(row.profile));
  const lossless_Rows: Row[] = lossless.map((row) => ({
    image: row.image, kind: row.kind, width: row.width, height: row.height, format: Profiles[row.profile].format,
    profile: row.profile, quality: row.quality, score: row.score, bytes: row.bytes, pixel_exact: row.exact,
    comparison: "pixel_exact", target: 100,
  }));
  for (const group of group_By(graphics.filter((row) => row.profile === "avif"), (row) => row.image)) {
    const best = nearest_Sample(group, 90, true);
    const chosen: { sample: Sample; target?: number; label: string }[] = group.filter((row) => row.quality === 45 || row.quality === 60)
      .map((sample) => ({ sample, target: undefined, label: "historical_setting" }));
    if (best) chosen.push({ sample: best, target: 90, label: "first_at_or_above_90" });
    for (const { sample: row, label, target } of chosen) {
      lossless_Rows.push({
        image: row.image, kind: row.kind, width: row.width, height: row.height, format: "avif",
        profile: row.profile, quality: row.quality, score: row.score, bytes: row.bytes, pixel_exact: false,
        comparison: label, target,
      });
    }
  }
  chart("lossless_UI", lossless_Rows);
}

const numeric = (row: Record<string, string>, field: string) => {
  const value = Number(row[field]);
  if (!row[field] || !Number.isFinite(value)) throw new Error(`Invalid ${field} in timing row ${JSON.stringify(row)}.`);
  return value;
};

export function summarize_Timings(rows: Record<string, string>[]) {
  return group_By(rows, (row) => [row.scenario, row.phase, row.image, row.width, row.profile].join(":")).map((group) => {
    const clean = group.filter((row) => row.status === "accepted");
    const first = clean[0] ?? group[0];
    const { scenario, phase, image, profile, format, encoder, preset, effort, chroma, lossless_mode, decoder, quality, target, score } = first;
    if (clean.length !== 5 && !group.some((row) => row.status === "oom")) {
      throw new Error(`Expected five accepted timings for ${scenario} ${image} ${profile} ${first.width}px. Rerun its timing step.`);
    }
    const median_Field = (field: string) => clean.length === 5 ? median(clean.map((row) => numeric(row, field))) : undefined;
    const load = clean.flatMap((row) => [numeric(row, "load_1m_before"), numeric(row, "load_1m_after")]);
    return {
      scenario, phase, image, width: Number(first.width), height: Number(first.height), profile, format, encoder,
      preset, effort, chroma, lossless_mode, decoder, quality, target, score,
      bytes: median_Field("bytes"), accepted_runs: clean.length, attempts: group.length,
      median_time_ms: median_Field("work_ms"), median_shell_wall_ms: median_Field("wall_ms"),
      median_peak_rss_kib: median_Field("peak_rss_kib"),
      max_peak_rss_kib: clean.length ? Math.max(...clean.map((row) => numeric(row, "peak_rss_kib"))) : undefined,
      min_load_1m: load.length ? Math.min(...load) : undefined, max_load_1m: load.length ? Math.max(...load) : undefined,
      status: clean.length === 5 ? "complete" : "oom",
    };
  });
}

function timing_Charts(paths: Paths) {
  const combined = summarize_Timings(read_Csv(join(paths.data, "timings.csv")));
  const build = combined.filter((row) => row.scenario === "sharp_build_defaults");
  write_Csv(join(paths.charts, "encode_Cost.csv"), combined.filter((row) => row.phase === "encode" && row.scenario !== "sharp_build_defaults"));
  write_Csv(join(paths.charts, "decode_Cost.csv"), combined.filter((row) => row.phase === "decode"));
  write_Csv(join(paths.charts, "sharp_Build.csv"), build);
  const estimate = group_By(build, (row) => row.profile).map((group) => ({
    format: group[0].format, profile: group[0].profile, images: 100, measured_widths: group.map((row) => row.width).join(" "),
    files_per_image: group.length, seconds_per_100_images: group.every((row) => row.status === "complete")
      ? group.reduce((total, row) => total + row.median_time_ms!, 0) * 100 / 1000 : undefined,
    total_bytes_per_image: group.every((row) => row.status === "complete")
      ? group.reduce((total, row) => total + row.bytes!, 0) : undefined,
  }));
  write_Csv(join(paths.charts, "build_Example.csv"), estimate);
  write_Csv(join(paths.charts, "site_Encode_Cost.csv"), summarize_Timings(read_Csv(join(paths.data, "site_Timings.csv"))));
}

function site_Charts(paths: Paths) {
  const file = join(paths.data, "site_Replay.csv");
  const pairs = group_By(read_Csv(file), (row) => `${row.asset}-${row.width}`).map((group) => {
    const avif = group.find((row) => row.format === "avif");
    const webp = group.find((row) => row.format === "webp");
    if (group.length !== 2 || !avif || !webp) throw new Error(`Expected one AVIF/WebP pair per asset and width in ${file}.`);
    return {
      asset: avif.asset, width: avif.width, height: avif.height,
      avif_bytes: avif.shipped_bytes, webp_bytes: webp.shipped_bytes, webp_over_avif: Number(webp.shipped_bytes) / Number(avif.shipped_bytes),
      avif_score: avif.shipped_score, webp_score: webp.shipped_score,
      avif_replay_bytes: avif.replay_bytes, webp_replay_bytes: webp.replay_bytes,
      avif_replay_score: avif.replay_score, webp_replay_score: webp.replay_score,
      avif_replay_byte_match: avif.byte_match, webp_replay_byte_match: webp.byte_match,
      avif_current_bytes: avif.current_bytes, webp_current_bytes: webp.current_bytes,
      avif_current_score: avif.current_score, webp_current_score: webp.current_score,
      avif_current_byte_match: avif.current_byte_match, webp_current_byte_match: webp.current_byte_match,
    };
  });
  write_Csv(join(paths.charts, "site_Pairs.csv"), pairs);
  const alternatives = read_Csv(join(paths.data, "site_Alternatives.csv"));
  write_Csv(join(paths.charts, "site_Tradeoffs.csv"), alternatives.map((row) => ({
    asset: row.asset, width: row.width, height: row.height, profile: row.profile, format: row.format,
    shipped_avif_score: row.shipped_avif_score, shipped_avif_bytes: row.shipped_avif_bytes,
    candidate_bytes: row.bytes, candidate_score: row.lossless_mode === "true" ? 100 : row.shipped_avif_score,
    percent_change: row.size_delta_percent, status: row.status,
  })));
}

export async function build_Charts(paths: Paths) {
  const core = read_Samples(join(paths.data, "quality.csv"));
  quality_Charts(paths, core, read_Samples(join(paths.data, "width_Quality.csv")));
  timing_Charts(paths);
  site_Charts(paths);
  await build_Crops(paths, core);
  console.log("Chart tables and crops are ready.");
}
