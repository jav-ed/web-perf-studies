# Measurement machine

The image study ran on g12 on 2026-12-07, Berlin time. The server reports an AMD EPYC 9645 96-Core Processor and exposes four x86-64 virtual CPUs under KVM. `lscpu` and `lscpu -e=CPU,SOCKET,CORE,NODE,ONLINE` printed the model and CPU topology. `/proc/meminfo` reported 8,136,000 KiB of RAM (7.76 GiB). The worker's cgroup reported `memory.max=3221225472` and `memory.swap.max=0`. It runs Debian GNU/Linux 13 with a Linux 6.12 kernel (x86-64). The exact kernel and system-library patch levels are left out on purpose: the server is live, and they do not change the measurements.

The runner and its processes ran at `nice -n 19 ionice -c 3`. Encoders that take a worker count used up to four workers. Sharp used four libvips workers with its cache disabled, as Astro does for the cache. FFmpeg requested four decoder threads and used a single output thread. cjpeg is single-threaded. cwebp used its `-mt` switch. RSS in the results is peak resident memory for a process, as reported by GNU time. The 3 GiB cap includes the whole worker and its children.

The 310 recorded timing repetitions span 62 groups of five. Across the accepted runs, the before and after load averages ranged from **0.24 to 3.05** at one minute, **0.89 to 1.92** at five minutes, and **0.83 to 1.37** at fifteen minutes. The runner repeats any attempt whose one-minute start or finish exceeds the corresponding median of its initial five runs by more than 0.75. Every run in the final data passed that check. The cgroup's `memory.peak` reached 3 GiB during quality scoring. `memory.events` recorded 133 limit hits and zero OOM events or kills. The 6016 px reference used a 1504 px height. [Timing repetitions](Data/timings.csv), [site timing repetitions](Data/site_Timings.csv), [timing rule](Code/Measure/Timing.ts)

## Tools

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

## Install locations on g12

The CLI packages were downloaded with `apt-get download` and extracted with `dpkg-deb -x` to `~/.local/share/web-perf-study/root`. This includes the extra libraries libavif16 1.2.1-1.2, libgav1 0.19.0-3+b1, libgif7 5.2.2-1+deb13u1, libtcmalloc-minimal 2.16-1, libturbojpeg 1:2.1.5-4, libyuv 0.0.1904.20250204-1, and Abseil 20240722.0-4, as printed by `dpkg-deb -f <package.deb> Package Version`. The tools are linked in `~/.local/bin`. GNU time is linked as `web-perf-time`. Oxipng came from `mise install aqua:oxipng/oxipng@10.0.0`. The run used these exported values.

```sh
export PATH="$HOME/.local/bin:$PATH"
export LD_LIBRARY_PATH="$HOME/.local/share/web-perf-study/root/usr/lib/x86_64-linux-gnu"
export PERF_TIME="$HOME/.local/bin/web-perf-time"
export SHARP_IGNORE_GLOBAL_LIBVIPS=1
```
