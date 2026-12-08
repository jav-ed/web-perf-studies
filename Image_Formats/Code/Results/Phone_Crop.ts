import { mkdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { Paths } from "../Corpus/Experiment";
import { require_Programs } from "../Measure/Host";
import { Phone_Default_Quality, Phone_Pairs } from "../Measure/Phones";
import { decode_Pixels } from "../Measure/Quality";
import { read_Samples } from "./Charts";
import { write_Csv } from "./Csv";

const Example = { image: "library", width: 8064, area: { left: 1640, top: 3360, width: 424, height: 296 } };

export async function build_Phone_Crop(paths: Paths) {
  require_Programs(["nice", "ionice", "avifdec"]);
  const rows = read_Samples(join(paths.data, "phone_Quality.csv"));
  const pair = Phone_Pairs[1];
  const panels = [
    { format: "avif", name: "AVIF", profile: pair.avif, quality: Phone_Default_Quality.avif },
    { format: "webp", name: "WebP", profile: pair.webp, quality: Phone_Default_Quality.webp },
  ] as const;
  const temporary = join(paths.generated, "Phones", "Crop");
  await mkdir(temporary, { recursive: true });
  const { image, width, area } = Example;
  const gap = 12;
  const caption_Height = 48;
  const inputs = [];
  const crop_Rows = [];
  for (const [index, panel] of panels.entries()) {
    const sample = rows.find((row) => row.role === "default" && row.image === image && row.width === width
      && row.profile === panel.profile);
    if (!sample || sample.status !== "ok" || sample.score === undefined || !sample.bytes) {
      throw new Error(`Missing the ${panel.name} default encode for ${image}, ${width}px, Sharp ${pair.version}. Complete the phones step.`);
    }
    const output = join(temporary, `${image}-${panel.format}.png`);
    await decode_Pixels(sample.path, panel.format, output);
    let tile: Buffer;
    try {
      tile = await sharp(output).extract(area).png().toBuffer();
    } finally {
      await unlink(output);
    }
    const caption = await sharp({ text: {
      text: `<b>${panel.name} · quality ${panel.quality}</b>\n${sample.bytes.toLocaleString("en-US")} bytes · score ${sample.score.toFixed(2)}`,
      font: "DejaVu Sans 13", rgba: true, width: area.width - 16,
    } }).png().toBuffer();
    const left = index * (area.width + gap);
    inputs.push({ input: tile, left, top: 0 }, { input: caption, left: left + 6, top: area.height + 8 });
    crop_Rows.push({ image, sharp_version: pair.version, format: panel.format, quality: panel.quality,
      frame_width: width, frame_height: sample.height, crop_left: area.left, crop_top: area.top,
      crop_width: area.width, crop_height: area.height, frame_bytes: sample.bytes, frame_score: sample.score });
  }
  await sharp({ create: { width: 2 * area.width + gap, height: area.height + caption_Height, channels: 3, background: "#ffffff" } })
    .composite(inputs).png().toFile(join(paths.charts, "crop_Phone_Defaults.png"));
  write_Csv(join(paths.charts, "crop_Phone_Defaults.csv"), crop_Rows);
}
