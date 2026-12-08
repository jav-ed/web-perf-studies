import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import sharp from "sharp";
import type { Paths } from "./Experiment";
import { Astro_Breakpoints } from "./Phone_Inputs";

export async function load_Own_Photos(paths: Paths) {
  const source_Dir = join(paths.generated, "..", "..", "Generated", "Own_Photos");
  const source_Names = (await readdir(source_Dir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && /\.(jpe?g|png)$/i.test(entry.name))
    .map((entry) => entry.name).sort();
  if (source_Names.length !== 17) {
    throw new Error(`Expected 17 private JPEG/PNG inputs in Generated/Own_Photos, found ${source_Names.length}. Restore the benchmark set.`);
  }
  const aliases = join(paths.generated, "Own_Phone_Measurements", "Inputs");
  await mkdir(aliases, { recursive: true });
  const photos = [];
  for (const [index, name] of source_Names.entries()) {
    const position = index + 1;
    const id = `phone_${String(position).padStart(2, "0")}`;
    const source = join(aliases, `${id}${extname(name).toLowerCase()}`);
    // Keep source names out of the measurement log, even when they encode dates.
    await copyFile(join(source_Dir, name), source);
    const { format, autoOrient, hasAlpha } = await sharp(source).metadata();
    const { width, height } = autoOrient;
    const source_Bytes = (await stat(source)).size;
    if ((format !== "jpeg" && format !== "png") || !width || !height || !source_Bytes) {
      throw new Error(`Private input ${position} has invalid metadata. Restore the JPEG or PNG at that position.`);
    }
    photos.push({ id, position, source, source_Bytes, format, width, height, alpha: hasAlpha,
      widths: Astro_Breakpoints.filter((candidate) => candidate <= width) });
  }
  return photos;
}
