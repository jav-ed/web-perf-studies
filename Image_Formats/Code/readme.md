# Run the image format study

## First round on g12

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

## Phone photos on the laptop

Use the two Sharp versions from the same Bun lockfile. The phone steps need `avifdec` with dav1d, the `ssimulacra2` reference CLI, GNU `time`, `nice`, `ionice` and Bun. Set `PERF_TIME` when GNU time is installed outside `/usr/bin/time`. The laptop versions and the package extraction used here are recorded in [machine.md](../machine.md#laptop--full-frame-phone-photos).

From `Image_Formats/Code/`, install the Bun dependencies and verify the four pinned originals in `Images/Phones/`. The optional `phone-inputs --download` command uses `curl` to verify independently fetched copies under `Generated/Phones/Originals/`.

```sh
bun install --frozen-lockfile
bun run_Study.ts phone-inputs
```

On a Linux machine with a systemd user session, the following commands run the phone measurements serially under the laptop memory limit. Put the measured tools on `PATH` first.

```sh
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts phone-timing
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts phones
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts phone-sevenfold
bun run_Study.ts phone-charts
bun run_Study.ts phone-crop
```

`phone-timing` records five accepted native-frame runs per photo, format and Sharp version in `Data/phone_Timings.csv`. `phones` records each scored output in `Data/phone_Quality.csv`. It measures defaults at every fitting breakpoint and native width. It samples the equal-score curves at 640, 3840 and 6016 px where they fit, plus each native width. `phones --resume` continues an interrupted run using the scored CSV and its generated references and encodes. `phone-charts` turns the two logs into chart tables. `phone-crop` uses the full-frame default encodes left under `Generated/Phones/Encodes/`. The `all` step is the first round and fits the g12 memory budget.

`phone-sevenfold` lowers AVIF quality on the same 6016 px Tagaytay frame until a sampled file is at most one seventh of the default WebP or the probe reaches quality 1. Its encodes and scores are in `Data/phone_Sevenfold.csv`.

## Author's own phone photos

Place the 17 originals in the repository root's `Generated/Own_Photos/`. Set `study_selection` to the four chosen 1-based positions after sorting the input filenames. Run the study on the originals to preserve their colours and orientation. The same files and selection rebuild the published CSVs. The full log, references and encodes go under `Image_Formats/Generated/Own_Phone_Measurements/`.

```sh
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts own-phones "$study_selection"
bun run_Study.ts own-phone-crop
```

Every fitting breakpoint is measured at the two defaults. The selected four also contribute native-width defaults and matched scores of 75 and 85. The overall default figures count each photo-width pair once. The detail CSVs use numbered photo IDs and contain the scores, sizes and encode settings. Photo IDs match the basenames of the reviewed copies where available. The crop uses the recorded 1668 px AVIF and WebP defaults for the reviewed `phone_07`. [Scored encodes](../Data/own_Phone_Quality.csv), [default data](../Charts/own_Phone_Defaults_By_Photo.csv), [matched data](../Charts/own_Phone_Matched_By_Photo.csv), [photo licences](../Images/licences.md#the-authors-own-phone-photos)

## AVIF quality against WebP q80

From `Image_Formats/Code/`, use the laptop tools above and the same 17 phone originals. The sweep scores AVIF q50, q55, q60, q65 and q70 against WebP q80 with Sharp 0.35.5. It records both requested and actual widths, with the latter capped at the source width as in Astro. The `--resume` argument uses the saved encodes and scores from an interrupted sweep with the same inputs.

```sh
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts avif-quality
```

The timing step takes five accepted measurements of q50 and the quality selected in [group 7](../findings.md#7-which-avif-quality-matches-the-webp-fallback), from decode through the encoded buffer, for both timing cases.

```sh
systemd-run --user --scope -p MemoryMax=8G -p MemorySwapMax=0 -- \
  nice -n 19 ionice -c 3 env SHARP_IGNORE_GLOBAL_LIBVIPS=1 bun run_Study.ts avif-quality-timing 65
uv run --locked --script Results/Plot/plot_Charts.py avif-quality
```

## PNG charts

From `Image_Formats/Code/`, render the PNGs from the existing chart CSVs with uv and the locked Matplotlib environment. Use `round-one`, `phones`, `own-phones` or `avif-quality` as the argument to draw one set.

```sh
uv run --locked --script Results/Plot/plot_Charts.py all
```

Each chart has its dataset in `Charts/`. `encode_Memory.png` uses `encode_Cost.csv`. `phone_Default_Scores.png` uses `phone_Defaults.csv` and `phone_Native_Memory.png` uses `phone_Native_Cost.csv`.

`Corpus/` prepares source pixels and defines the measurement sets. `Measure/` invokes the codecs, scores the output, and records timing and load. `Results/` builds chart tables and crops. `Results/Plot/` draws the PNG charts from the tables. [Findings and method](../findings.md)
