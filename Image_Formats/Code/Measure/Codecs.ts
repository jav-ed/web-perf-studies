import { fileURLToPath } from "node:url";
import type { Reference } from "../Corpus/Inputs";
import { Threads } from "./Host";

export type Format = "jpeg" | "png" | "webp" | "avif" | "jxl";
export type Codec = {
  encoder: string;
  format: Format;
  preset: string;
  lossless: boolean;
  effort: string;
  chroma: string;
  options?: Record<string, unknown>;
  sharp_Runtime?: "deployed";
};

export const Profiles = {
  jpeg: { encoder: "cjpeg", format: "jpeg", preset: "default", lossless: false, effort: "baseline", chroma: "4:2:0" },
  jpeg_Optimize: { encoder: "cjpeg", format: "jpeg", preset: "optimized", lossless: false, effort: "optimize Huffman", chroma: "4:2:0" },
  jpeg_444: { encoder: "cjpeg", format: "jpeg", preset: "4:4:4", lossless: false, effort: "baseline", chroma: "4:4:4" },
  png: { encoder: "oxipng", format: "png", preset: "default", lossless: true, effort: "2", chroma: "full" },
  png_4: { encoder: "oxipng", format: "png", preset: "optimized", lossless: true, effort: "4", chroma: "full" },
  webp: { encoder: "cwebp", format: "webp", preset: "default", lossless: false, effort: "4", chroma: "4:2:0" },
  webp_Sharp_Yuv: { encoder: "cwebp", format: "webp", preset: "sharp YUV", lossless: false, effort: "4", chroma: "4:2:0" },
  webp_6: { encoder: "cwebp", format: "webp", preset: "web-media", lossless: false, effort: "6", chroma: "4:2:0" },
  webp_Lossless: { encoder: "cwebp", format: "webp", preset: "lossless default", lossless: true, effort: "4", chroma: "full" },
  webp_9: { encoder: "cwebp", format: "webp", preset: "lossless z9", lossless: true, effort: "z9", chroma: "full" },
  avif: { encoder: "avifenc", format: "avif", preset: "default", lossless: false, effort: "6", chroma: "4:4:4" },
  avif_8: { encoder: "avifenc", format: "avif", preset: "faster", lossless: false, effort: "8", chroma: "4:4:4" },
  avif_420: { encoder: "avifenc", format: "avif", preset: "4:2:0", lossless: false, effort: "6", chroma: "4:2:0" },
  avif_Lossless: { encoder: "avifenc", format: "avif", preset: "lossless default", lossless: true, effort: "6", chroma: "full" },
  avif_Lossless_8: { encoder: "avifenc", format: "avif", preset: "lossless faster", lossless: true, effort: "8", chroma: "full" },
  jxl: { encoder: "cjxl", format: "jxl", preset: "default", lossless: false, effort: "7", chroma: "full" },
  jxl_4: { encoder: "cjxl", format: "jxl", preset: "faster", lossless: false, effort: "4", chroma: "full" },
  jxl_Lossless: { encoder: "cjxl", format: "jxl", preset: "lossless default", lossless: true, effort: "7", chroma: "full" },
  jxl_Lossless_4: { encoder: "cjxl", format: "jxl", preset: "lossless faster", lossless: true, effort: "4", chroma: "full" },
  sharp_Jpeg: { encoder: "sharp", format: "jpeg", preset: "default", lossless: false, effort: "optimize Huffman", chroma: "4:2:0", options: {} },
  sharp_Mozjpeg: { encoder: "sharp", format: "jpeg", preset: "mozjpeg", lossless: false, effort: "mozjpeg", chroma: "4:2:0", options: { mozjpeg: true } },
  sharp_Png: { encoder: "sharp", format: "png", preset: "default", lossless: true, effort: "6", chroma: "full", options: {} },
  sharp_Png_9: { encoder: "sharp", format: "png", preset: "optimized", lossless: true, effort: "9", chroma: "full",
    options: { adaptiveFiltering: true, compressionLevel: 9 } },
  sharp_Webp: { encoder: "sharp", format: "webp", preset: "default", lossless: false, effort: "4", chroma: "4:2:0", options: {} },
  sharp_Webp_6: { encoder: "sharp", format: "webp", preset: "effort 6", lossless: false, effort: "6", chroma: "4:2:0", options: { effort: 6 } },
  sharp_Webp_Lossless: { encoder: "sharp", format: "webp", preset: "lossless default", lossless: true, effort: "4", chroma: "full",
    options: { lossless: true, exact: true } },
  sharp_Webp_Lossless_6: { encoder: "sharp", format: "webp", preset: "lossless effort 6", lossless: true, effort: "6", chroma: "full",
    options: { lossless: true, exact: true, effort: 6 } },
  sharp_Avif: { encoder: "sharp", format: "avif", preset: "default", lossless: false, effort: "4", chroma: "4:4:4", options: {} },
  sharp_Avif_2: { encoder: "sharp", format: "avif", preset: "effort 2", lossless: false, effort: "2", chroma: "4:4:4", options: { effort: 2 } },
  sharp_Avif_Lossless: { encoder: "sharp", format: "avif", preset: "lossless default", lossless: true, effort: "4", chroma: "full",
    options: { lossless: true } },
  site_Avif: { encoder: "sharp", format: "avif", preset: "deployed default", lossless: false, effort: "4", chroma: "4:4:4",
    options: {}, sharp_Runtime: "deployed" },
  site_Webp: { encoder: "sharp", format: "webp", preset: "deployed default", lossless: false, effort: "4", chroma: "4:2:0",
    options: {}, sharp_Runtime: "deployed" },
} satisfies Record<string, Codec>;

export type Profile_Id = keyof typeof Profiles;

export const Native_Defaults: Profile_Id[] = ["jpeg", "webp", "avif", "jxl"];
export const Lossless_Defaults: Profile_Id[] = ["png", "webp_Lossless", "avif_Lossless", "jxl_Lossless"];
export const Sharp_Job = fileURLToPath(new URL("./sharp_Job.ts", import.meta.url));

export function encoder_Command(
  profile: Profile_Id, ref: Reference, output: string, quality?: number, source?: string,
): string[] {
  const codec: Codec = Profiles[profile];
  const q = quality === undefined ? "" : String(quality);
  if (codec.encoder === "sharp") {
    const options = { ...codec.options, ...(quality === undefined ? {} : { quality }) };
    return ["bun", Sharp_Job, source ?? ref.path, output, codec.format, JSON.stringify(options), String(ref.width),
      codec.sharp_Runtime ?? "current"];
  }
  if (codec.encoder === "oxipng") {
    return ["oxipng", "-o", codec.effort, "--threads", String(Threads), "--strip", "safe", "--out", output, ref.path];
  }
  if (codec.encoder === "cjpeg") {
    if (ref.alpha) throw new Error(`JPEG cannot encode the alpha channel in ${ref.id}.`);
    if (!ref.rgb) throw new Error(`Missing PPM reference for cjpeg input ${ref.id}. Prepare the reference with its RGB copy.`);
    const optimize = profile === "jpeg_Optimize" ? ["-optimize"] : [];
    const sampling = profile === "jpeg_444" ? ["-sample", "1x1"] : [];
    return ["cjpeg", "-quality", q, ...optimize, ...sampling, "-outfile", output, ref.rgb];
  }
  if (codec.encoder === "cwebp") {
    const mode = codec.lossless
      ? ["-lossless", "-exact", ...(profile === "webp_9" ? ["-z", "9"] : [])]
      : ["-q", q, "-m", codec.effort, ...(profile === "webp" ? [] : ["-sharp_yuv"])];
    return ["cwebp", "-quiet", "-mt", "-metadata", "none", ...mode, ref.path, "-o", output];
  }
  if (codec.encoder === "avifenc") {
    const mode = codec.lossless ? ["-l", "--cicp", "1/13/0"] : ["-q", q, "--qalpha", "100", "--cicp", "1/13/6"];
    const chroma = ["-y", codec.chroma === "4:2:0" ? "420" : "444"];
    return ["avifenc", "-c", "aom", "-j", String(Threads), "-s", codec.effort, "-d", "8",
      ...chroma, ...mode, ref.path, output];
  }
  if (codec.encoder === "cjxl") {
    const mode = codec.lossless ? ["-d", "0"] : ["-q", q];
    return ["cjxl", ref.path, output, "--quiet", `--num_threads=${Threads}`, "-e", codec.effort, ...mode];
  }
  throw new Error(`No command is defined for encoder ${codec.encoder}.`);
}
