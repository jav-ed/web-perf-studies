import { join } from "node:path";
import { prepare_Png_Reference } from "../Corpus/Inputs";
import { load_Own_Photos } from "../Corpus/Own_Photo_Inputs";
import { Width_Targets, type Paths } from "../Corpus/Experiment";
import { read_Samples } from "../Results/Charts";
import { Csv_Log } from "../Results/Csv";
import { write_Own_Phone_Summary } from "../Results/Own_Phone_Summary";
import { require_Programs } from "./Host";
import { Phone_Pairs, sample_Phone_Curve, verified_Sample } from "./Phones";
import { Quality_Log } from "./Quality";

export async function run_Own_Photos(paths: Paths, chosen: string) {
  require_Programs(["nice", "ionice", "bun", "avifdec", "ssimulacra2"]);
  const selection = chosen.split(",").map(Number);
  if (selection.length !== 4 || new Set(selection).size !== 4 || selection.some((id) => !Number.isInteger(id) || id < 1 || id > 17)) {
    throw new Error("Choose four distinct 1-based positions from the 17 sorted original filenames. Pass them as comma-separated integers to own-phones.");
  }
  const photos = await load_Own_Photos(paths);
  const generated = join(paths.generated, "Own_Phone_Measurements");
  const raw = join(generated, "quality.csv");
  const log = new Quality_Log(join(generated, "Encodes"), new Csv_Log(raw), true);
  const matches = [];
  for (const photo of photos) {
    const native = selection.includes(photo.position);
    const widths = new Set(native ? [...photo.widths, photo.width] : photo.widths);
    for (const width of widths) {
      console.log(`Measuring private input ${photo.position} at ${width}px`);
      const ref = await prepare_Png_Reference(photo.id, "own_phone", join(generated, "References"), photo.source, width, photo.alpha);
      for (const pair of Phone_Pairs) {
        const avif = verified_Sample(await log.sample(ref, pair.avif, undefined, "default", photo.source));
        const webp = verified_Sample(await log.sample(ref, pair.webp, undefined, "default", photo.source));
        if (native && width === photo.width) matches.push({ ref, pair, source: photo.source, avif, webp });
      }
      Bun.gc(true);
    }
  }
  for (const { ref, pair, source, avif, webp } of matches) {
    console.log(`Matching native quality for ${ref.id}, Sharp ${pair.version}`);
    await sample_Phone_Curve(log, ref, pair.avif, source, avif, Width_Targets);
    await sample_Phone_Curve(log, ref, pair.webp, source, webp, Width_Targets);
    Bun.gc(true);
  }
  write_Own_Phone_Summary(paths, photos, selection, read_Samples(raw));
}
