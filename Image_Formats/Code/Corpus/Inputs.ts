import { mkdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { draw_Graphic, type Drawing } from "./Graphics";

export const Defaults = {
  width: 1280,
  width_Study: {
    lost_Horse_Valley: [640, 1280, 2560, 3840],
    canyon: [640, 1280, 2560, 3200],
    blue_Marble: [640, 1280, 2560, 3200],
    lost_Horse_Panorama: [640, 1280, 2560, 3840, 6016],
  },
} as const;

export const Inputs = {
  lost_Horse_Valley: { kind: "photo", file: "lost_Horse_Valley.jpg" },
  canyon: { kind: "photo", file: "canyon.jpg" },
  blue_Marble: { kind: "photo", file: "blue_Marble.jpg" },
  ui_Light: { kind: "ui" },
  ui_Dark: { kind: "ui" },
  text_Page: { kind: "text" },
  flat_Art: { kind: "flat" },
  gradient: { kind: "gradient" },
  transparency: { kind: "alpha" },
} as const;

export type Input_Id = keyof typeof Inputs;
export type Reference = { id: string; kind: string; width: number; height: number; alpha: boolean; path: string; rgb?: string };
export type Width_Input = keyof typeof Defaults.width_Study;
const Wide_Crop = { left: 0, top: 1800, width: 7360, height: 1840 };

export async function assert_File(path: string) {
  const info = await stat(path).catch(() => undefined);
  if (!info?.isFile() || !info.size) {
    throw new Error(`Missing or empty file ${path}. Restore the input or check the encoder output.`);
  }
}

export async function prepare_Png_Reference(
  id: string, kind: string, reference_Dir: string, source: string | Buffer, width: number, alpha = false,
  crop?: typeof Wide_Crop,
): Promise<Reference> {
  await mkdir(reference_Dir, { recursive: true });
  if (typeof source === "string") await assert_File(source);
  const path = join(reference_Dir, `${id}-${width}.png`);
  const image = sharp(source).autoOrient();
  if (crop) image.extract(crop);
  const resized = image.resize({ width, withoutEnlargement: true }).toColourspace("srgb");
  if (!alpha) resized.removeAlpha();
  const info = await resized.png({ compressionLevel: 1 }).toFile(path);
  if (info.width !== width || (info.channels === 4) !== alpha) {
    throw new Error(`${id} did not produce the requested ${width}px, alpha=${alpha}. Check the source size and channel count.`);
  }
  return { id, kind, width, height: info.height, alpha, path };
}

export async function prepare_Reference(
  id: string, kind: string, reference_Dir: string, source: string | Buffer, width: number, alpha = false,
  crop?: typeof Wide_Crop,
) {
  const ref = await prepare_Png_Reference(id, kind, reference_Dir, source, width, alpha, crop);
  // Only cjpeg uses a PPM copy. Phone references go directly to the perceptual metric.
  if (!alpha) {
    const rgb = join(reference_Dir, `${id}-${width}.ppm`);
    const pixels = await sharp(ref.path).toColourspace("srgb").removeAlpha().raw().toBuffer();
    await writeFile(rgb, Buffer.concat([Buffer.from(`P6\n${width} ${ref.height}\n255\n`), pixels]));
    ref.rgb = rgb;
  }
  return ref;
}

export async function prepare_Input(id: Input_Id, width: number, image_Dir: string, reference_Dir: string) {
  const input = Inputs[id];
  const source = "file" in input ? join(image_Dir, input.file) : draw_Graphic(id as Drawing, width);
  return prepare_Reference(id, input.kind, reference_Dir, source, width, input.kind === "alpha");
}

export async function prepare_Width_Input(id: Width_Input, width: number, image_Dir: string, reference_Dir: string) {
  if (id !== "lost_Horse_Panorama") return prepare_Input(id, width, image_Dir, reference_Dir);
  // The full-resolution metric keeps several raster buffers. Hold the crop constant across widths.
  return prepare_Reference(id, "photo_crop", reference_Dir, join(image_Dir, Inputs.lost_Horse_Valley.file), width, false, Wide_Crop);
}
