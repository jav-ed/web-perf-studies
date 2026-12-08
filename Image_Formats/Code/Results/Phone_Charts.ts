import { join } from "node:path";
import { Width_Targets, type Paths } from "../Corpus/Experiment";
import { Phone_Inputs, phone_Widths } from "../Corpus/Phone_Inputs";
import { matched_Phone_Widths, Phone_Default_Quality, Phone_Pairs } from "../Measure/Phones";
import { interpolate_Bytes, type Sample } from "../Measure/Quality";
import { read_Samples, summarize_Timings } from "./Charts";
import { read_Csv, write_Csv, type Row } from "./Csv";

function scored_Set(samples: Sample[], image: string, width: number, profile: string) {
  const rows = samples.filter((row) => row.image === image && row.width === width && row.profile === profile);
  const defaults = rows.filter((row) => row.role === "default");
  if (defaults.length !== 1 || rows.some((row) => row.status !== "ok" || !row.bytes || !Number.isFinite(row.score))) {
    throw new Error(`Missing or invalid score or byte count for ${image}, ${width}px, ${profile}. Run phones to complete the default pair.`);
  }
  const { bytes, score, height } = defaults[0];
  const default_Quality = Phone_Default_Quality[profile.endsWith("Avif") ? "avif" : "webp"];
  return {
    height, bytes: bytes!, score: score!, default_Quality,
    samples: rows.map((row) => row.role === "default" ? { ...row, quality: default_Quality } : row),
  };
}

function match_Bytes(samples: Sample[], target: number, label: string) {
  if (!samples.some((row) => row.role === "curve")) throw new Error(`Missing quality sweep for ${label}. Complete the phones step.`);
  const { low, high, bytes } = interpolate_Bytes(samples, target);
  if ((!low && !samples.some((row) => row.quality === 1)) || (!high && !samples.some((row) => row.quality === 100))) {
    throw new Error(`Incomplete ${label} sweep around SSIMULACRA2 ${target}. Run phones to measure the missing endpoint.`);
  }
  return { low, high, bytes };
}

function timing_Data(paths: Paths, defaults: Row[]) {
  const timings = read_Csv(join(paths.data, "phone_Timings.csv"));
  const groups = summarize_Timings(timings);
  return Phone_Inputs.flatMap((phone) => Phone_Pairs.flatMap((pair) => [pair.avif, pair.webp].map((profile) => {
    const format = profile.endsWith("Avif") ? "avif" : "webp";
    const row = groups.find((group) => group.image === phone.id && group.width === phone.width && group.profile === profile);
    if (!row || row.status !== "complete" || row.median_time_ms === undefined || row.max_peak_rss_kib === undefined) {
      throw new Error(`Missing five completed native timings for ${phone.id}, ${profile}. Run phone-timing.`);
    }
    const expected = defaults.find((item) => item.image === phone.id && item.native && item.sharp_version === pair.version);
    const accepted = timings.filter((run) => run.image === phone.id && run.width === String(phone.width)
      && run.profile === profile && run.status === "accepted");
    const bytes = expected?.[`${format}_bytes`];
    if (!bytes || accepted.some((run) => Number(run.bytes) !== bytes)) {
      throw new Error(`Timed ${phone.id} ${profile} byte counts differ from the scored default. Rerun on the same input and Sharp version.`);
    }
    return { ...row, image_label: phone.label, sharp_version: pair.version, machine: "laptop",
      median_pipeline_seconds: row.median_time_ms / 1000, max_peak_rss_mib: row.max_peak_rss_kib / 1024 };
  })));
}

export function build_Phone_Charts(paths: Paths) {
  const samples = read_Samples(join(paths.data, "phone_Quality.csv"));
  const defaults: Row[] = [];
  const matched: Row[] = [];
  const gap: Row[] = [];
  for (const phone of Phone_Inputs) {
    for (const width of phone_Widths(phone.width)) {
      for (const { version, avif: avif_Profile, webp: webp_Profile } of Phone_Pairs) {
        const avif = scored_Set(samples, phone.id, width, avif_Profile);
        const webp = scored_Set(samples, phone.id, width, webp_Profile);
        const key = { image: phone.id, image_label: phone.label, scene: phone.kind, source_bytes: phone.source_Bytes, width, height: avif.height,
          native: width === phone.width, sharp_version: version };
        if (avif.height !== webp.height || (key.native && avif.height !== phone.height)) {
          throw new Error(`Mismatched phone heights for ${phone.id}, ${width}px, Sharp ${version}. Check the scored frame.`);
        }
        defaults.push({ ...key, avif_quality: avif.default_Quality, webp_quality: webp.default_Quality,
          avif_bytes: avif.bytes, webp_bytes: webp.bytes, avif_score: avif.score, webp_score: webp.score,
          webp_bytes_over_avif: webp.bytes / avif.bytes, webp_score_minus_avif: webp.score - avif.score });
        if (!matched_Phone_Widths(phone.width).includes(width)) continue;

        const label = `${phone.id} ${width}px Sharp ${version}`;
        for (const target of Width_Targets) {
          const a = match_Bytes(avif.samples, target, `${label} AVIF`);
          const w = match_Bytes(webp.samples, target, `${label} WebP`);
          matched.push({ ...key, target, avif_bytes: a.bytes, webp_bytes: w.bytes,
            webp_bytes_over_avif: a.bytes && w.bytes ? w.bytes / a.bytes : undefined,
            avif_low_quality: a.low?.quality, avif_low_score: a.low?.score, avif_low_bytes: a.low?.bytes,
            avif_high_quality: a.high?.quality, avif_high_score: a.high?.score, avif_high_bytes: a.high?.bytes,
            webp_low_quality: w.low?.quality, webp_low_score: w.low?.score, webp_low_bytes: w.low?.bytes,
            webp_high_quality: w.high?.quality, webp_high_score: w.high?.score, webp_high_bytes: w.high?.bytes,
            status: a.bytes && w.bytes ? "matched" : "unbracketed" });
        }

        // Anchor to the actual WebP default. The two signed terms sum to the observed byte difference.
        const at_W = match_Bytes(avif.samples, webp.score, `${label} AVIF at WebP's default score`);
        const format_Bytes = at_W.bytes === undefined ? undefined : webp.bytes - at_W.bytes;
        const quality_Bytes = at_W.bytes === undefined ? undefined : at_W.bytes - avif.bytes;
        const observed_Bytes = webp.bytes - avif.bytes;
        gap.push({ ...key, webp_target_score: webp.score, avif_default_score: avif.score,
          avif_default_bytes: avif.bytes, webp_default_bytes: webp.bytes, avif_at_webp_score_bytes: at_W.bytes,
          avif_low_quality: at_W.low?.quality, avif_low_score: at_W.low?.score, avif_low_bytes: at_W.low?.bytes,
          avif_high_quality: at_W.high?.quality, avif_high_score: at_W.high?.score, avif_high_bytes: at_W.high?.bytes,
          observed_saved_bytes: observed_Bytes, matched_format_saved_bytes: format_Bytes, quality_saved_bytes: quality_Bytes,
          matched_format_percent_of_webp: format_Bytes === undefined ? undefined : 100 * format_Bytes / webp.bytes,
          quality_percent_of_webp: quality_Bytes === undefined ? undefined : 100 * quality_Bytes / webp.bytes,
          status: at_W.bytes === undefined ? "unbracketed" : "matched" });
      }
    }
  }
  const timings = timing_Data(paths, defaults);
  write_Csv(join(paths.charts, "phone_Defaults.csv"), defaults);
  write_Csv(join(paths.charts, "phone_Matched.csv"), matched);
  write_Csv(join(paths.charts, "phone_Default_Gap.csv"), gap);
  write_Csv(join(paths.charts, "phone_Native_Cost.csv"), timings);
}
