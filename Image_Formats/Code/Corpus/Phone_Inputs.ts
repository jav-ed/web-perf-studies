import { createHash, randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { require_Programs, run_Checked } from "../Measure/Host";
import type { Paths } from "./Experiment";

// Jav_Web astro.config.mjs at bac6eb7594e888ee3a2fd438ea23cd96b879e445.
export const Astro_Breakpoints = [640, 1280, 1668, 1920, 2048, 2560, 3200, 3840, 4480, 5120, 6016];

export const Phone_Inputs = [
  {
    id: "tagaytay", kind: "daylight landscape", label: "Tagaytay landscape",
    width: 8064, height: 6048, source_Bytes: 15_746_741,
    url: "https://upload.wikimedia.org/wikipedia/commons/2/24/View_of_Tagaytay_from_People%27s_Park_in_the_Sky_01.jpg",
    sha256: "47045ad1ca3969470399a8beae28604b04f3b6b8ccee4509560e2a88e2ee1d4d",
  },
  {
    id: "library", kind: "fine detail", label: "State Library facade",
    width: 8064, height: 6048, source_Bytes: 26_442_623,
    url: "https://upload.wikimedia.org/wikipedia/commons/e/e9/Russian_State_Library_2025_01.jpg",
    sha256: "a44739e4d412f9139ec41d1b4d9c369f4be176ca50d84870a873188369c40a41",
  },
  {
    id: "moon", kind: "low light", label: "Moon and trees",
    width: 4080, height: 3072, source_Bytes: 3_629_037,
    url: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Night_capture_of_moon.jpg",
    sha256: "2df72934bcec06073c759faf5b04415eebae8568d72e51de399524c1f84f91f3",
  },
  {
    id: "train", kind: "indoors", label: "Train interior",
    width: 4032, height: 3024, source_Bytes: 2_531_434,
    url: "https://upload.wikimedia.org/wikipedia/commons/6/65/Class_805_Standard_Class_Interior.jpg",
    sha256: "5fff6b149c636b0f972d6d9c5f77ec92ae251103a7e34428d3f702ef791980e2",
  },
] as const;

type Phone = typeof Phone_Inputs[number];

export function phone_Widths(native_Width: number) {
  return [...new Set([...Astro_Breakpoints.filter((width) => width <= native_Width), native_Width])];
}

function download_Dir(paths: Paths) {
  return join(paths.generated, "Phones", "Originals");
}

async function check_Hash(photo: Phone, path: string) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  const actual = hash.digest("hex");
  if (actual !== photo.sha256) {
    throw new Error(`SHA-256 mismatch for ${path}. Expected ${photo.sha256}, got ${actual}. Restore the original from Git or check the pinned URL ${photo.url} before refreshing the download cache.`);
  }
}

export async function fetch_Phone_Inputs(paths: Paths) {
  require_Programs(["nice", "ionice", "curl"]);
  const dir = download_Dir(paths);
  await mkdir(dir, { recursive: true });
  for (const photo of Phone_Inputs) {
    const path = join(dir, `${photo.id}.jpg`);
    if (await Bun.file(path).exists()) {
      await check_Hash(photo, path);
      continue;
    }
    const temporary = `${path}.${randomUUID()}.part`;
    try {
      run_Checked(["curl", "--fail", "--silent", "--show-error", "--location", "--retry", "2", "--max-time", "120",
        "--user-agent", "WebPerfStudies/2.0 (https://github.com/jav-ed/web-perf-studies)", "--output", temporary, photo.url]);
      await check_Hash(photo, temporary);
      await rename(temporary, path);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}

export async function load_Phone_Inputs(paths: Paths) {
  const inputs = [];
  for (const photo of Phone_Inputs) {
    const source = join(paths.images, "Phones", `${photo.id}.jpg`);
    if (!await Bun.file(source).exists()) throw new Error(`Missing phone original ${source}. Restore it from Git, or use phone-inputs --download and verify the pinned file.`);
    await check_Hash(photo, source);
    const { format, autoOrient, hasAlpha } = await sharp(source).metadata();
    if (format !== "jpeg" || hasAlpha || autoOrient.width !== photo.width || autoOrient.height !== photo.height) {
      throw new Error(`Expected ${source} to be an opaque ${photo.width} × ${photo.height} JPEG after EXIF rotation. Check the original and the phone manifest.`);
    }
    inputs.push({ ...photo, source, widths: phone_Widths(photo.width) });
  }
  return inputs;
}
