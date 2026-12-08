# Measurement machine

Read the times and peak memory as rough figures within one run on its own machine. g12 kept serving requests, and the laptop stayed in use. Low process and I/O priorities, repeated runs, recorded load and retries reduced interference. File sizes and SSIMULACRA2 scores stand as measured for the fixed builds and encoder settings.

## g12 · First round

The image study ran on g12 on 2026-12-07, Berlin time. The server reports an AMD EPYC 9645 96-Core Processor and exposes four x86-64 virtual CPUs under KVM. `lscpu` and `lscpu -e=CPU,SOCKET,CORE,NODE,ONLINE` printed the model and CPU topology. `/proc/meminfo` reported 8,136,000 KiB of RAM (7.76 GiB). The worker's cgroup reported `memory.max=3221225472` and `memory.swap.max=0`. It runs Debian GNU/Linux 13 with a Linux 6.12 kernel (x86-64). The exact kernel and system-library patch levels are left out on purpose: the server is live, and they do not change the measurements.

The runner and its processes ran at `nice -n 19 ionice -c 3`. Encoders that take a worker count used up to four workers. Sharp used four libvips workers with its cache disabled, as Astro does for the cache. FFmpeg requested four decoder threads and used a single output thread. cjpeg is single-threaded. cwebp used its `-mt` switch. RSS in the results is peak resident memory for a process, as reported by GNU time. The 3 GiB cap includes the whole worker and its children.

The 310 recorded timing repetitions span 62 groups of five. Across the accepted runs, the before and after load averages ranged from **0.24 to 3.05** at one minute, **0.89 to 1.92** at five minutes, and **0.83 to 1.37** at fifteen minutes. The runner repeats any attempt whose one-minute start or finish exceeds the corresponding median of its initial five runs by more than 0.75. Every run in the final data passed that check. The cgroup's `memory.peak` reached 3 GiB during quality scoring. `memory.events` recorded 133 limit hits and zero OOM events or kills. The 6016 px reference used a 1504 px height. [Timing repetitions](Data/timings.csv), [site timing repetitions](Data/site_Timings.csv), [timing rule](Code/Measure/Timing.ts)

### Tools

| Tool | Version | Command |
|---|---|---|
| Bun | 1.4.5 | `bun --version` |
| cjpeg / libjpeg-turbo | 2.1.5, build 20250503 | `cjpeg -version` |
| Oxipng | 10.0.0 Linux x86-64 release from mise | `oxipng -V` |
| cwebp / libwebp | 1.5.0 with libsharpyuv 0.4.1 | `cwebp -version` |
| avifenc, avifdec / libavif | 1.2.1. AOM 3.12.1 encoded and dav1d 1.5.1 decoded. The binaries also report libgav1 0.19.0, rav1e 0.7.1, SVT-AV1 2.3.0 and libyuv 1904. | `avifenc -V` and `avifdec -V` |
| cjxl, djxl / libjxl | 0.11.2 with AVX2, SSE4 and SSE2 | `cjxl --version` and `djxl --version` |
| SSIMULACRA2 | Reference CLI from Debian `libjxl-devtools 0.11.2-0.1~deb13u3` | `dpkg-deb -f libjxl-devtools_*.deb Package Version` |
| FFmpeg | 7.1.5-0+deb13u1 | `ffmpeg -version` |
| GNU time | Debian `time 1.9-0.2` | `dpkg-deb -f time_*.deb Package Version` |
| nice and ionice | GNU coreutils 9.7, util-linux 2.41.5 | `nice --version` and `ionice --version` |
| DejaVu fonts | Sans and Sans Mono 2.37-8 | `dpkg-query -W fonts-dejavu-core fonts-dejavu-mono` |
| mise and Git | mise 2026.11.12, Git 2.55.0 | `mise --version` and `git --version` |

FFmpeg reports libavutil 59.39.100, libavcodec 61.19.101, libavformat 61.7.103, libavdevice 61.3.100, libavfilter 10.5.100, libswscale 8.3.100, libswresample 5.3.100 and libpostproc 58.3.100. The studied decoders are `mjpeg`, `png`, `webp`, `libdav1d` and `libjxl`. [Decoder command lines](Code/Measure/Timing.ts)

The build suite uses the Sharp prebuilt binaries. In `Code/`, `bun -e 'console.log((await import("sharp")).default.versions)'` prints Sharp 0.35.5 and libvips 8.18.7, with the following libraries.

```text
aom 3.15.1        archive 3.8.9        cairo 1.18.6      cgif 0.5.4
exif 0.6.26      expat 2.8.5          ffi 3.8.0         fontconfig 2.18.3
freetype 2.14.3  fribidi 1.0.17       glib 2.90.0       harfbuzz 14.5.0
heif 1.23.5      highway 1.4.0        imagequant 2.4.1  lcms 2.19.1
mozjpeg 0826579  pango 1.58.2         pixman 0.46.4     png 1.6.58
proxy-libintl 0.5                     rsvg 2.63.2       tiff 4.7.2
uhdr 2.0.2       vips 8.18.7         webp 1.6.0        xml2 2.15.4
zlib-ng 2.3.3
```

The historical site replay uses Sharp 0.33.5 in its own subprocess. In `Code/`, `bun -e 'console.log((await import("sharp-site")).default.versions)'` prints libvips 8.15.3 and the following libraries.

```text
aom 3.9.1        archive 3.7.4       cairo 1.18.0      cgif 0.4.1
exif 0.6.24     expat 2.6.2         ffi 3.4.6         fontconfig 2.15.0
freetype 2.13.2 fribidi 1.0.15      glib 2.81.1       harfbuzz 9.0.0
heif 1.18.2     highway 1.2.0       imagequant 2.4.1  lcms 2.16
mozjpeg 4.1.5   pango 1.54.0        pixman 0.43.4     png 1.6.43
proxy-libintl 0.4                   rsvg 2.58.93      spng 0.7.4
tiff 4.6.0      vips 8.15.3         webp 1.4.0        xml 2.13.3
zlib-ng 2.2.1
```

The system libraries the Debian tools load are, by upstream version: libc 2.41, zlib 1.3.1, libpng 1.6.48, libjpeg-turbo 2.1.5, libwebp, libwebpdemux, libwebpmux and libsharpyuv 1.5.0, libaom 3.12.1, libdav1d 1.5.1, libjxl 0.11.2, Highway 1.2.0, lcms2 2.16, Brotli 1.1.0, OpenEXR 3.2.12 and TIFF 4.7.0 (from `dpkg-query -W`).

### Install locations on g12

The CLI packages were downloaded with `apt-get download` and extracted with `dpkg-deb -x` into a local package directory. They included libavif16 1.2.1-1.2, libgav1 0.19.0-3+b1, libgif7 5.2.2-1+deb13u1, libtcmalloc-minimal 2.16-1, libturbojpeg 1:2.1.5-4, libyuv 0.0.1904.20250204-1, and Abseil 20240722.0-4, as printed by `dpkg-deb -f <package.deb> Package Version`. Oxipng came from `mise install aqua:oxipng/oxipng@10.0.0`. Set `study_packages` to the directory containing the extracted `usr/` tree.

```sh
export PATH="$study_packages/usr/bin:$PATH"
export LD_LIBRARY_PATH="$study_packages/usr/lib/x86_64-linux-gnu"
export PERF_TIME="$study_packages/usr/bin/time"
export SHARP_IGNORE_GLOBAL_LIBVIPS=1
```

## Laptop · Full-frame phone photos

The second round uses an **Intel Core i5-1235U** laptop with 10 physical cores (2 performance and 8 efficiency), 12 logical CPUs and **32,570,808 KiB** of RAM (31.06 GiB). `lscpu`, `/proc/meminfo`, `/etc/os-release` and `uname -rm` identify it as Manjaro Linux x86-64 with kernel `6.1.189-1-MANJARO`. The laptop remained in use. The timing rows record each attempt's wall-clock time, timed pipeline interval, peak process RSS and load averages before and after the command. The first-round g12 observations remain in their own CSVs. [Laptop repetitions](Data/phone_Timings.csv), [laptop runner](Code/Measure/Phones.ts), [load filter](Code/Measure/Timing.ts)

The jobs used `nice -n 19 ionice -c 3`, four libvips workers and a disabled Sharp cache. The encoder processed one original file at a time. The measurement scopes each capped memory at 8 GiB with zero swap. `ssimulacra2` scored the entire oriented frame at each output width. Byte-identical outputs against the same reference reuse the measured score, with the original scored file named in the raw log. In the 8064 × 6048 pilot, the reference scorer alone used **7,500,220 KiB** of peak RSS. [Rebuild commands](Code/readme.md#phone-photos-on-the-laptop), [quality measurements](Data/phone_Quality.csv)

The native timing run on 2026-12-07 kept **80 of 164 attempts**. Each of the 16 cases has five accepted runs. The round-one load rule rejected **77** attempts. Two windows for the low-light photo's 0.33.5 AVIF reached the attempt limit, so its five accepted runs come from a fresh window. Seven runs from the incomplete windows are marked `discarded_window`. `timing_window` identifies which initial group of five set the load baseline. Across accepted runs, before and after load averages were **2.71–27.72** (one minute), **5.42–28.86** (five minutes) and **7.19–22.98** (fifteen minutes). [Raw timing attempts](Data/phone_Timings.csv), [laptop medians](Charts/phone_Native_Cost.csv)

The public scoring finished from its checkpoint on 2026-12-08. The author's photos were scored the same day under another 8 GiB scope. It peaked at **5.78 GiB** with zero OOM events. [Public quality measurements](Data/phone_Quality.csv), [author's aggregate measurements](Charts/own_Phone_Defaults.csv)

The AVIF quality sweep used the same laptop on 2026-12-08. Its scoring scope peaked at **3.42 GiB**. The separate timing retry peaked at **0.33 GiB**. Both scopes recorded zero OOM events. The timing retry kept 20 of 22 attempts under the same load rule. Accepted one-minute load values ranged from **6.06 to 7.56**. [AVIF quality scores](Data/avif_Quality_Sweep.csv), [timing repetitions](Data/avif_Quality_Timings.csv)

### Laptop tools

| Tool | Version and source |
|---|---|
| Bun and Sharp | Bun 1.4.5. Both locked prebuilt Sharp versions use the same bundled libraries listed above for g12, including AOM 3.9.1 / 3.15.1 and libwebp 1.4.0 / 1.6.0. |
| `avifdec` | libavif 1.4.2, dav1d 1.5.4 and libyuv 1864 as reported by `avifdec --version`. |
| `ssimulacra2` | The same Debian reference CLI package as g12, `libjxl-devtools 0.11.2-0.1~deb13u3`, with its `libjxl0.11`, `libjpeg62-turbo 2.1.5-4`, `libopenexr-3-1-30 3.1.13-2` and `libimath-3-1-29t64 3.1.12-1+b3` libraries extracted locally. |
| GNU time, nice, ionice and systemd-run | GNU time 1.10 (Manjaro `time 1.10-1`), GNU coreutils 9.12, util-linux 2.42.4 and systemd 261.3. |
| Fetching and EXIF inspection | curl 8.22.0 and ImageMagick 7.1.2-32. |
| Charts | uv 0.12.10, CPython 3.14.7, Matplotlib 3.11.2 and DejaVu Sans. [Locked dependencies](Code/Results/Plot/plot_Charts.py.lock) |

The Debian packages came from the [Debian JPEG XL pool](https://deb.debian.org/debian/pool/main/j/jpeg-xl/) and the sibling source pools for [libjpeg-turbo](https://deb.debian.org/debian/pool/main/libj/libjpeg-turbo/), [OpenEXR](https://deb.debian.org/debian/pool/main/o/openexr/) and [Imath](https://deb.debian.org/debian/pool/main/i/imath/). `dpkg-deb -x` placed them under `Generated/Tools/Debian/`. The `ssimulacra2` wrapper points the CLI at `Debian/usr/lib/x86_64-linux-gnu` with `LD_LIBRARY_PATH` for that process only. The remaining libraries it used were Manjaro's glibc 2.44, GIFLIB 6.1.3, libpng 1.6.59, Highway 1.4.0, gperftools 2.18.1, Little CMS 2.19.1, Brotli 1.2.0 and zlib 1.3.2.

`pacman -Sp --print-format '%l' time` gave the Manjaro package's URL. `gpgv` verified its detached signature against the distribution keyrings. The `usr/bin/time` member was extracted to `Generated/Tools/bin/time` with `bsdtar`. `Generated/Tools/bin/` was added to `PATH` for the worker and its `time` set as `PERF_TIME`. The two tools were unavailable as mise registry entries.
