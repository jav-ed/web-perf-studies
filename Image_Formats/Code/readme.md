# Run the image format study

From the repository root, install the locked Bun dependencies and run the study with this command.

```sh
cd Image_Formats/Code && bun install --frozen-lockfile && nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts
```

Use Linux with Bun, GNU `time`, `nice`, `ionice`, and the DejaVu Sans and DejaVu Sans Mono fonts. Put `cjpeg`, `oxipng`, `cwebp`, `avifenc`, `avifdec`, `cjxl`, `djxl`, `ssimulacra2`, and `ffmpeg` on your `PATH`. FFmpeg needs the `libdav1d` and `libjxl` decoders. On Debian 13 those CLI tools come from `libjpeg-turbo-progs`, `webp`, `libavif-bin`, `libjxl-tools`, `libjxl-devtools`, and `ffmpeg`. Install Oxipng with `mise install aqua:oxipng/oxipng@10.0.0` and link its executable into your `PATH`. If GNU time is elsewhere, set `PERF_TIME` to its absolute path. The exact versions and the home-directory installation on g12 are recorded in [machine.md](../machine.md).

Pass one step after `run_Study.ts` to run it on its own.

| Step | What it runs |
|---|---|
| `browser` | Read the pinned Can I Use data and write the share and support tables |
| `core` | Score the 1280 px corpus, with extra lossless and chroma modes on graphics |
| `widths` | Score the native photo encodes at the selected Astro breakpoints |
| `timing` | Repeat encodes, the Sharp resize-and-encode pipeline, and opaque decodes |
| `site` | Replay the frozen javedab.com picture variants and score alternatives |
| `inventory <dist>` | Refresh the byte inventory when you have a release tree to read |
| `charts` | Build chart CSVs and PNG crop strips from the measured data and generated files |
| `crops` | Build the PNG crop strips from the core encodes |
| `smoke` | Encode and score one 640 px graphic with all five formats, then exercise Sharp |

The full run writes measurements to `Data/` and chart tables and crops to `Charts/`. The `smoke` step writes its nine rows to `Generated/Smoke/Data/`. The committed site inventory is a snapshot from g12. Its `inventory` step takes the specific deployed release directory as a read-only input. The six shipped picture variants and their masters needed for the replay are included. Network access is needed for the dependency install and browser snapshot.

`quality.csv` and the other quality logs record one encoded file and its score per row. The timing logs record each repetition, its exact command, time, peak RSS, and load before and after the run. The two Sharp versions run in separate processes. The deployed replay uses 0.33.5 and the current build model uses 0.35.5.

`Corpus/` prepares source pixels and defines the measurement sets. `Measure/` invokes the codecs, scores the output, and records timing and load. `Results/` builds the chart tables and crops. [Findings and method](../findings.md)
