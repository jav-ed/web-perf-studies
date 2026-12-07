import { join } from "node:path";
import type { Paths } from "./Experiment";
import { write_Csv } from "../Results/Csv";

const Revision = "c5776dbb71c33e267876906287fca9b60c7bcb22";
const Source = `https://raw.githubusercontent.com/Fyrd/caniuse/${Revision}/data.json`;
const Read_Date = "2026-12-07";
const Features = ["avif", "webp", "jpegxl", "png-alpha", "apng"] as const;
const Baseline_Jpeg_Agents = new Set(["chrome", "and_chr", "safari", "ios_saf", "firefox", "and_ff", "edge", "ie", "opera", "op_mob"]);
type Feature = typeof Features[number];
type Database = {
  updated: number;
  agents: Record<string, { browser: string; usage_global: Record<string, number> }>;
  data: Record<Feature, { usage_perc_y: number; usage_perc_a: number; stats: Record<string, Record<string, string>> }>;
};

function status(support: string) {
  return support.split(" ")[0];
}

function fallback_Group(avif: string, webp: string) {
  const support = [status(avif), status(webp)];
  if (support.includes("y")) return "full_either";
  if (support.includes("a")) return "conditional";
  if (support.every((value) => value === "n")) return "neither";
  return "unknown";
}

export async function run_Browser(paths: Paths) {
  const response = await fetch(Source);
  if (!response.ok) throw new Error(`Cannot read Can I Use revision ${Revision} (HTTP ${response.status}). Retry with network access.`);
  const db = await response.json() as Database;
  const date = new Date(db.updated * 1000).toISOString();
  const shares = { full_either: 0, conditional: 0, neither: 0, unknown: 0 };
  let baseline_Jpeg_Floor = 0;
  const rows = [];
  for (const [id, agent] of Object.entries(db.agents)) {
    for (const [version, share] of Object.entries(agent.usage_global)) {
      if (share <= 0) continue;
      const features = Object.fromEntries(Features.map((feature) => [feature,
        db.data[feature].stats[id]?.[version] ?? "u"])) as Record<Feature, string>;
      const group = fallback_Group(features.avif, features.webp);
      shares[group] += share;
      if (Baseline_Jpeg_Agents.has(id)) baseline_Jpeg_Floor += share;
      rows.push({ browser: agent.browser, version, share_percent: share, ...features, fallback_group: group,
        read_date: Read_Date, dataset_updated_utc: date, revision: Revision });
    }
  }
  write_Csv(join(paths.data, "browser_Versions.csv"), rows);
  const round = (share: number) => Number(share.toFixed(5));
  const chart_Rows = Features.map((feature) => {
    const full = db.data[feature].usage_perc_y;
    const partial = db.data[feature].usage_perc_a;
    return { feature, full_percent: full, partial_percent: partial, at_most_percent: round(full + partial),
      known_neither_percent: undefined, unknown_or_unlisted_percent: undefined,
      read_date: Read_Date, dataset_updated_utc: date, revision: Revision };
  });
  const known = Object.values(shares).reduce((total, share) => total + share, 0);
  write_Csv(join(paths.charts, "browser_Reach.csv"), [...chart_Rows, {
    feature: "jpeg-mainstream-floor", full_percent: round(baseline_Jpeg_Floor), partial_percent: undefined,
    at_most_percent: undefined, known_neither_percent: undefined, unknown_or_unlisted_percent: undefined,
    read_date: Read_Date, dataset_updated_utc: date, revision: Revision,
  }, {
    feature: "avif-or-webp", full_percent: round(shares.full_either), partial_percent: round(shares.conditional),
    at_most_percent: round(shares.full_either + shares.conditional), known_neither_percent: round(shares.neither),
    unknown_or_unlisted_percent: round(100 - known + shares.unknown), read_date: Read_Date, dataset_updated_utc: date, revision: Revision,
  }]);
}
