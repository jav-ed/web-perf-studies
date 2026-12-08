# Choosing an image format for the web

AVIF with a WebP fallback fits the photos in this study. At the same measured quality, AVIF was **11–25% smaller** than WebP across three 1280 px photographs in the first round. At Sharp's defaults, the largest same-width WebP-to-AVIF ratios were **2.69×** for the public phone photos and **5.88×** for the author's own photos. WebP usually scored higher at those defaults. With Sharp 0.35.5, **AVIF q65** matched or beat WebP q80 on **52 of 53** pairs and used **12.7% fewer bytes** at the median. Lossless WebP gave the smallest files for exact-pixel graphics in this sample. Both machines were busy. Read time and peak memory as rough figures within the same machine and run. File sizes and SSIMULACRA2 scores stand as measured at fixed settings. [First-round photo sizes](Charts/quality_By_Kind.png), [public phone defaults](Charts/phone_Defaults.csv), [author's aggregate defaults](Charts/own_Phone_Defaults.csv), [AVIF quality sweep](Charts/avif_Quality_Sweep.csv), [lossless graphics](Charts/lossless_UI.png)

## 1. Which format do I ship today?

### 1.1 Browser support and reach

JPEG and PNG reach the established browser families. WebP reaches about 97% of worldwide usage in Can I Use, AVIF about 96%, and still JPEG XL up to about 78%. The figures use Can I Use's 2026-12-04 data snapshot, read 2026-12-07 and based on November 2026 StatCounter traffic. A browser version may have partial support for a format or need a particular OS. [Can I Use snapshot](https://github.com/Fyrd/caniuse/blob/c5776dbb71c33e267876906287fca9b60c7bcb22/data.json), [raw browser versions](Data/browser_Versions.csv), [reach chart](Charts/browser_Reach.csv), [browser script](Code/Corpus/Browser.ts)

| Format | Browser reach | Versions and sources, read 2026-12-07 |
|---|---:|---|
| JPEG | At least **94.73%** of global usage is accounted for by the mainstream JPEG-supporting families alone | Ordinary JPEG is supported by Chrome, Edge, Firefox, IE, Opera, and Safari. Can I Use records historical JPEG variants such as JPEG 2000 separately. The lower bound adds the usage shares for the ordinary JPEG families named here, including their listed mobile variants. [MDN image formats](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#jpeg_joint_photographic_experts_group_image), [reach calculation](Charts/browser_Reach.csv) |
| PNG | At least **97.34%** could display PNG with alpha. **97.15%** supported APNG | Ordinary PNG works in Chrome, Edge, Firefox, IE, Opera and Safari. These percentages are for features that require a PNG decoder in the first place. [MDN image formats](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#png_portable_network_graphics), [PNG alpha](https://caniuse.com/png-alpha), [APNG](https://caniuse.com/apng) |
| WebP | **97.02%** full + **0.08%** partial | Full in Chrome 32+, Edge 18+ and Firefox 65+. iOS Safari 14+ supports it. Desktop Safari 14–15.6 has OS-dependent support in the table, with full support reported from Safari 16. [Can I Use](https://caniuse.com/webp), [Firefox 65](https://www.firefox.com/en-US/firefox/65.0/releasenotes/), [Safari 14](https://webkit.org/blog/11340/new-webkit-features-in-safari-14/) |
| AVIF | **96.37%** full + **0.02%** partial | Chrome 85+, Firefox 93+, Edge 121+, desktop Safari 16.4+ with partial support in 16.1–16.3, and iOS Safari 16+. [Can I Use](https://caniuse.com/avif), [Chrome 85](https://developer.chrome.com/blog/new-in-chrome-85/), [Firefox 93](https://www.firefox.com/en-US/firefox/93.0/releasenotes/), [Safari 16.4](https://webkit.org/blog/13966/webkit-features-in-safari-16-4/) |
| JPEG XL | **62.53%** full + **15.00%** partial | Chrome 155+ and Firefox 158+ enabled decoding by default. Safari 17+ supports stills. The snapshot reports partial Safari support and shows Edge without default support. [Can I Use](https://caniuse.com/jpegxl), [Chrome 155](https://developer.chrome.com/blog/jpeg-xl-in-chrome), [Firefox 158](https://www.firefox.com/en-US/firefox/158.0/releasenotes/), [Safari 17](https://webkit.org/blog/14445/) |

### 1.2 Whether to add JPEG or PNG after WebP

Use WebP as the fallback for a general-audience photo site. Add baseline JPEG for photos or PNG for graphics if your audience requires browsers that miss both modern formats. The version-level union gives **97.02%** with full support for either format, **0.075%** with conditional support, and **0.23%** with neither. Another **2.67%** is unlisted or has unknown support. IE 11 is the largest known gap at **0.165%**, followed by iOS Safari 12.2–12.5 at **0.031%**. Use your own audience data if those browsers matter to you. [Raw browser versions](Data/browser_Versions.csv), [union chart](Charts/browser_Reach.csv), [browser script](Code/Corpus/Browser.ts)

### 1.3 Whether to ship JPEG XL

JPEG XL is worth trying as an additional source for high-fidelity or otherwise expensive stills. Keep AVIF or WebP available for wider reach. On the three 1280 px photographs it saved another **3.6–16.8%** over AVIF at score 85. Safari's partial support matters separately for an animated image or a page that relies on progressive decoding. [Quality by image kind](Charts/quality_By_Kind.csv), [scoring script](Code/Measure/Quality.ts)

- **Chrome.** Native JPEG XL decoding with the Rust `jxl-rs` decoder ships from Chrome 155. Chrome 145 brought back a flag-gated implementation. The Can I Use snapshot also marks current Chrome for Android as supported. Sources read 2026-12-07. [Chrome 155 platform release notes](https://chromestatus.com/release-notes/155), [Chrome announcement](https://developer.chrome.com/blog/jpeg-xl-in-chrome), [Chrome 145 release notes](https://developer.chrome.com/release-notes/145), [Can I Use](https://caniuse.com/jpegxl)
- **Firefox.** Firefox 152 offered an opt-in under Firefox Labs. Firefox 158 enabled native decoding by default on the Release channel. The snapshot also marks current Firefox for Android as supported. Sources read 2026-12-07. [Firefox 152 release notes](https://www.firefox.com/en-US/firefox/152.0/releasenotes/), [Firefox 158 release notes](https://www.firefox.com/en-US/firefox/158.0/releasenotes/), [Mozilla's default-enable change](https://bugzilla.mozilla.org/show_bug.cgi?id=2065096), [Can I Use](https://caniuse.com/jpegxl)
- **Safari.** Safari 17 shipped still-image support, including on iOS 17 and the macOS versions named by WebKit (Sonoma, Ventura, and Monterey). WebKit still tracks JPEG XL animation and progressive decoding as open issues. Can I Use counts Safari as partial for the resulting **15.00%** of global usage in the JPEG XL entry. Sources read 2026-12-07. [Safari 17 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-17-release-notes), [WebKit release details](https://webkit.org/blog/14445/), [animation issue](https://bugs.webkit.org/show_bug.cgi?id=261915), [progressive decoding issue](https://bugs.webkit.org/show_bug.cgi?id=272350), [Can I Use](https://caniuse.com/jpegxl)

## 2. What can each format do?

### 2.1 Transparency, 2.2 animation, and 2.3 lossless

Choose PNG, WebP, AVIF or JPEG XL when the image needs transparent pixels. In this study all four lossless encoders recovered the exact RGBA pixels of the transparent test image. PNG animation uses APNG. For an animated image, confirm support for sequences on the browsers you serve. The format's still-image coverage can be higher. Sources read 2026-12-07. [Raw alpha measurements](Data/quality.csv), [pixel check](Code/Measure/Quality.ts)

| Format | Alpha | Animation | Lossless path |
|---|---|---|---|
| JPEG | No | No | Ordinary web JPEG uses lossy coding. JPEG Part 1 also specifies a separate predictive lossless mode. The `cjpeg` baseline profiles here use lossy JPEG. [ITU-T T.81](https://www.itu.int/rec/T-REC-T.81-199209-I/en) |
| PNG | Yes | APNG | Pixel-exact PNG with or without an indexed palette. [W3C PNG 3](https://www.w3.org/TR/png-3/) |
| WebP | Yes, including with lossy color | Yes | VP8L. [WebP specification](https://www.rfc-editor.org/rfc/rfc9649.html) |
| AVIF | Yes | AVIF sequences | Lossless AV1 with an RGB-preserving transform. The tested libavif command uses `-l -y 444 --cicp 1/13/0`. [AVIF specification](https://aomediacodec.github.io/av1-avif/), [tested commands](Code/Measure/Codecs.ts) |
| JPEG XL | Yes | Yes | Pixel-exact modular coding. JPEG XL can also preserve the original JPEG bitstream when transcoding an existing JPEG. [JPEG XL format](https://jpeg.org/jpegxl/), [tested commands](Code/Measure/Codecs.ts) |

### 2.4 Dimensions and colour subsampling

Keep raster images under **16,383 px per side** if WebP is needed. Huge JPEG, PNG, AVIF and JPEG XL images also run up against decoder pixel limits and memory. AVIF has different limits for a single coded image and a grid of coded images. Sources read 2026-12-07.

| Format | Dimensions that matter to an encoder or a decoder |
|---|---|
| JPEG | The frame fields allow **65,535 px** per side. libjpeg-turbo 2.1.5 caps a dimension at **65,500 px**. [JPEG standard](https://www.itu.int/rec/T-REC-T.81-199209-I/en), [libjpeg-turbo limit](https://github.com/libjpeg-turbo/libjpeg-turbo/blob/2.1.5/jmorecfg.h) |
| PNG | Width and height in the specification go up to **2³¹ − 1**. Practical limits come from tools and available memory. [PNG header](https://www.w3.org/TR/png-3/#11IHDR) |
| WebP | Google's tools specify **16,383 × 16,383** as the practical maximum. [Google WebP FAQ](https://developers.google.com/speed/webp/faq#what_is_the_maximum_size_a_webp_image_can_be) |
| AVIF | The AV1 sequence header can signal up to **65,536 px** per side. The AVIF Baseline profile caps one coded item at **8,192 × 4,352** and **8,912,896 pixels**. Advanced permits **16,384 × 8,704** and **35,651,584 pixels**. Grids can exceed single-item profile bounds. The installed `avifdec --help` shows defaults of **32,768 px** and **268,435,456 pixels** for its decoder. [AV1 header syntax](https://aomediacodec.github.io/av1-spec/#sequence-header-obu-syntax), [AVIF profiles](https://aomediacodec.github.io/av1-avif/#profiles), [machine](machine.md) |
| JPEG XL | libjxl Level 5 permits up to **2¹⁸** px per side and **2²⁸** total pixels. Level 10 raises these to **2³⁰** per side and **2⁴⁰** total. [libjxl level checks](https://github.com/libjxl/libjxl/blob/v0.11.2/lib/jxl/encode.cc#L539-L565) |

Chroma subsampling stores colour at a lower resolution than brightness. With 4:2:0, four adjacent brightness samples share a pair of colour samples. This can soften thin coloured lines and text. On the text page, AVIF 4:4:4 reached **85.29 at 44.5 KiB**. The highest score in the AVIF 4:2:0 sweep was **80.00 at 124.0 KiB**. JPEG 4:4:4 reached **84.80** and JPEG 4:2:0 topped out at **80.09**. WebP's SharpYUV conversion retained its 4:2:0 layout and lifted the best score from **77.15 to 86.24**. PNG and the pixel-exact encodes preserve full colour samples. [Chroma chart](Charts/chroma_Text.csv), [measured rows](Data/quality.csv), [70-point text crops](Charts/crop_text_Page_70.png), [chroma commands](Code/Measure/Codecs.ts)

## 3. How much smaller is it, at the same look?

The study scores decoded images against the same 8-bit sRGB reference with SSIMULACRA2, a metric that estimates how visible compression errors are. The three photos start from the downloaded JPEGs. The UI, text, illustration, gradient and alpha references are generated from code. Identical pixels score 100. At 70, 85 and 90, the chart interpolates log bytes between measured scores on the smallest-file curve. The program leaves a gap when the measurements cannot bracket a score. Lossless PNG supplies a pixel-exact reference for file size. The transparent sample uses the lower of the metric's dark- and light-background scores. All byte counts in this section are KiB (1,024 bytes). [SSIMULACRA2 reference](https://github.com/cloudinary/ssimulacra2), [source licences](Images/licences.md), [raw quality measurements](Data/quality.csv), [scoring and interpolation](Code/Measure/Quality.ts), [machine](machine.md)

### 3.1 By kind of image

AVIF gave the smallest measured 85-point files for both UI samples and the flat illustration. JPEG XL gave the smallest among the lossy fits for each photo, the text page, and the transparency sample. On the smooth gradient, JPEG XL's lowest tested quality already scored **85.47** and weighed **1.6 KiB**, below the interpolated AVIF estimate of **3.1 KiB**. Its crop shows localized patches of colour despite the high aggregate score. [Quality by kind](Charts/quality_By_Kind.csv), [all sampled sizes and scores](Charts/quality_Curves.csv), [gradient crop](Charts/crop_gradient_85.png), [chart script](Code/Results/Charts.ts)

| Image at 1280 px | JPEG | PNG, exact | WebP | AVIF | JPEG XL |
|---|---:|---:|---:|---:|---:|
| Lost Horse Valley photo | 381.3 | 1,770.9 | 348.1 | 260.0 | 238.5 |
| Grand Canyon photo | 438.0 | 1,946.0 | 379.2 | 337.7 | 325.5 |
| Blue Marble photo | 336.4 | 1,580.1 | 296.6 | 240.5 | 200.1 |
| Light UI | 118.6 | 74.9 | 42.2 | 13.1 | 37.1 |
| Tall dark UI | 567.7 | 411.5 | 236.1 | 26.4 | 121.3 |
| Text page | Unbracketed | 85.2 | Unbracketed | 44.1 | 36.0 |
| Flat illustration | 55.6 | 30.2 | 23.5 | 6.0 | 17.0 |
| Gradient | 27.1 | 199.8 | 26.6 | 3.1 | 1.6 at 85.47 |
| Transparency | Opaque only | 138.9 | 107.4 | 92.2 | 62.6 |

### 3.2 What happens as width grows

Assume the AVIF saving depends on the photograph and quality target. At score 85, the ratio of WebP bytes to AVIF bytes on the complete Lost Horse Valley frame was **1.34× at 640**, **1.44× at 2560**, and **1.32× at 3840 px**. The Grand Canyon held around **1.12–1.15×** across its widths. The Blue Marble went from **1.35× at 640** to **0.95× at 3200 px**, where its AVIF weighed **5.0% more than WebP**. At score 75, the ratios across the sweep were **1.07–1.44×**. [Width chart](Charts/width_Effect.png), [chart data](Charts/width_Effect.csv), [raw width encodes](Data/width_Quality.csv), [width runner](Code/Corpus/Experiment.ts)

The sweep uses **640 and 1280 px** to represent small and medium deliveries, **2560 and 3200 or 3840 px** to cover wide deliveries, and **6016 px** for Astro's ceiling. The 3 GiB cap guided the choice of a fixed 4:1 crop for the ceiling test. The complete Lost Horse Valley scene runs to 3840 px. The taller Grand Canyon and Blue Marble scenes run to 3200 px. On the crop at score 85, WebP was **1.20×** the size of AVIF at 640 px, **1.29×** at 2560 px, and **1.13×** at 6016 px. At the largest width, AVIF saved **11.2%** versus WebP and JPEG XL saved another **19.6%** versus AVIF. [Width chart](Charts/width_Effect.csv), [crop coordinates and breakpoints](Code/Corpus/Inputs.ts), [machine](machine.md)

| 6016 × 1504 crop | JPEG | PNG, exact | WebP | AVIF | JPEG XL |
|---|---:|---:|---:|---:|---:|
| KiB at score 85, with PNG as the exact reference | 2,648.1 | 15,009.7 | 2,307.7 | 2,050.1 | 1,649.1 |

### 3.3 Where the settings are useful

Start with a high-quality target such as 85 on representative files, then check the full-size image. Across the three 1280 px photos, the measured candidates nearest 85 used JPEG quality **91–92**, WebP **91–92**, AVIF **74–78**, and JPEG XL **88–90**. Those values belong to the tested CLI presets. On Lost Horse Valley, moving from 70 to 85 to 90 raised AVIF from **115 to 260 to 496 KiB**, and JPEG XL from **106 to 239 to 372 KiB**. WebP rose from **153 to 348 KiB** and reached **88.17 at 562 KiB** at its highest-scoring sampled setting. With lossless PNG, Oxipng level 2 is a starting point. Level 4 saved another **1.4–6.0%** on the four graphics with pixels held exact. [Quality by kind](Charts/quality_By_Kind.csv), [photo crop](Charts/crop_lost_Horse_Valley_85.png), [raw settings](Data/quality.csv), [quality search](Code/Measure/Quality.ts)

At around 70 on the text page, the JPEG and WebP crops discolor the thin orange rule and leave color around some letters. The AVIF, JPEG XL and 4:4:4 JPEG crops near 85 keep those details closer to the reference. On the gradient, the AVIF and JPEG XL panels show more visible transitions in parts of the sky at about the same whole-image score. Review banding and fine lines in the image you are about to ship. Each strip starts with the reference and the panel table gives the exact candidate scores and bytes. [Text near 70](Charts/crop_text_Page_70.png), [text near 85](Charts/crop_text_Page_85.png), [gradient near 85](Charts/crop_gradient_85.png), [photo near 85](Charts/crop_lost_Horse_Valley_85.png), [panel data](Charts/crop_Panels.csv), [crop script](Code/Results/Crops.ts)

### 3.4 Lossless screenshots and flat art

Lossless WebP at `-z 9` was the smallest pixel-exact option on all four graphics. It can be larger or smaller than a lossy AVIF, depending on the image and how much error you accept. The light UI and the text page favour lossless WebP at the high-quality end of this test. The dark UI and flat illustration had smaller lossy AVIFs at scores above 90. [Lossless UI chart](Charts/lossless_UI.csv), [dark UI near 85](Charts/crop_ui_Dark_85.png), [raw encodes](Data/quality.csv), [commands](Code/Measure/Codecs.ts)

| Image | Optimized PNG, `-o 4` | Lossless WebP, `-z 9` | Lossless AVIF | Lossless JPEG XL | Lossy AVIF, sampled at score ≥90 |
|---|---:|---:|---:|---:|---:|
| Light UI | 73.3 | **28.2** | 80.1 | 43.0 | 42.4 at 90.03 |
| Dark UI, 1280 × 4598 | 402.0 | **58.3** | 144.0 | 310.4 | 49.7 at 93.24 |
| Text | 84.0 | **25.2** | 228.0 | 43.0 | Highest sampled score 89.58 |
| Flat art | 28.4 | **15.5** | 58.5 | 19.7 | 10.0 at 90.24 |

## 4. What does it cost?

### 4.1 Encode time and peak memory

At around score 85 on the 1280 px photo, baseline `cjpeg` encoded in **7.8 ms**, while AVIF and JPEG XL took a few hundred milliseconds. AVIF speed 8 cut the reference encoder's time by **42%** and the two files differed by less than **1%** in size. JPEG XL effort 4 cut time by **72%** and increased bytes by about **7%**. Each cell below shows the median of five accepted runs. RSS is the process's peak resident memory during a run. [Encode time chart](Charts/encode_Cost.png), [encode memory chart](Charts/encode_Memory.png), [chart data](Charts/encode_Cost.csv), [raw timings](Data/timings.csv), [timing input scores](Data/timing_Quality.csv), [timing script](Code/Measure/Timing.ts), [machine](machine.md)

| Tool and mode | Default ms / peak RSS MiB | Practical alternative ms / peak RSS MiB | Default / alternative KiB |
|---|---:|---:|---:|
| cjpeg, baseline / optimized Huffman | 7.8 / 2.3 | 15.4 / 5.3 | 371.2 / 363.3 |
| Oxipng, lossless levels 2 / 4 | 616.5 / 45.3 | 940.4 / 73.0 | 1,770.9 / 1,769.6 |
| cwebp, method 4 / method 6 with SharpYUV | 160.0 / 13.6 | 450.3 / 17.7 | 356.5 / 329.4 |
| avifenc, speed 6 / 8 | 365.3 / 55.9 | 211.1 / 44.4 | 261.1 / 258.8 |
| cjxl, effort 7 / 4 | 229.7 / 87.0 | 65.3 / 60.5 | 239.9 / 257.2 |

Oxipng times cover optimizing an existing PNG. On the 1280 px light UI, WebP's default lossless mode took **53 ms** for **36.2 KiB**. The `-z 9` preset took **618 ms** for **28.2 KiB**. Both decoded to the same pixels. Lossless AVIF speed 6 took **1,357 ms** and **114 MiB** for **80.1 KiB**. Lossless JPEG XL effort 7 took **440 ms** and **173 MiB** for **43.0 KiB**. The effort and lossless timing rows include both engine settings and peak RSS. [Encode chart](Charts/encode_Cost.csv), [raw repetitions](Data/timings.csv), [commands](Code/Measure/Codecs.ts)

### 4.2 What an Astro build pays

Sharp AVIF effort 2 is worth testing for a large build. On the prepared 1280 px photo near score 85, the median fell from **1,793 to 237 ms** between efforts 4 and 2. The output grew from **220.6 KiB at 84.85** to **248.8 KiB at 85.57**. Sharp WebP effort 4 took **180 ms** for **356.5 KiB**. Effort 6 took **492 ms** for **347.6 KiB** at a similar score. Sharp JPEG with its default options and MozJPEG tuning took **28 and 232 ms** respectively at scores **84.70 and 85.18**. The study's two stock Sharp builds lack a JPEG XL backend, so the JPEG XL cost comes from `cjxl`. [Encode chart](Charts/encode_Cost.csv), [raw repetitions](Data/timings.csv), [tested Sharp options](Code/Measure/Codecs.ts)

For **100** source photos at **four** widths (640, 1280, 2560, 3840), the serial image-work estimate at Sharp's format defaults is **216 s for JPEG**, **227 s for PNG**, **381 s for WebP**, and **1,147 s for AVIF**. Emitting both AVIF and WebP costs about **1,528 s** in this model. For other values of N and M, take the median rotate, resize, and encode time for each of the M widths you need, add them, and multiply by N. This is image pipeline work on a cache miss. Build wall time also depends on cache hits, scheduling, and the rest of the site. [Per-width build data](Charts/sharp_Build.csv), [100-image example](Charts/build_Example.csv), [repetitions](Data/timings.csv), [Sharp pipeline](Code/Measure/sharp_Job.ts)

At **6016 × 1504** on the wide crop, Sharp needed **7.03 s** and **523 MiB** for default AVIF, **1.13 s** and **155 MiB** for default WebP, **0.56 s** and **148 MiB** for PNG, and **0.14 s** and **156 MiB** for JPEG. These runs started from the prepared crop at its target width. [Wide-crop runs](Charts/encode_Cost.csv), [raw timings](Data/timings.csv), [timing settings](Code/Measure/Timing.ts)

### 4.3 Decode time

JPEG reached pixels fastest in the server decode test. Median times per decoded 1280 px image were **5.75 ms JPEG**, **13.50 ms JPEG XL**, **22.88 ms PNG**, **25.25 ms AVIF**, and **27.88 ms WebP**. FFmpeg decoded eight frames per run into RGBA and discarded the output. The medians use five runs. The measurement includes conversion to RGBA and uses FFmpeg's decoders on g12. A phone may use a different decoder, thread count, and hardware. [Decode chart](Charts/decode_Cost.csv), [raw decode runs](Data/timings.csv), [FFmpeg commands](Code/Measure/Timing.ts)
## 5. Does our own site get it right?

### 5.1 What javedab.com ships

The live release produces a smaller AVIF for each of its three picture sizes. Over one copy of each size, it ships **191,804 AVIF bytes** and **310,316 WebP bytes**, a **38.2%** reduction for AVIF at the site's original settings. The WebP copies score higher on all three, so the matched-quality comparison below is the one to use for a format choice. The three pairs are the avatar at 255 px and the landing portrait at 640 and 800 px. [Shipped pairs](Charts/site_Pairs.csv), [exact files and scores](Data/site_Replay.csv), [replay script](Code/Corpus/Site.ts)

| Picture width | Shipped AVIF bytes | AVIF score | Shipped WebP bytes | WebP score | WebP / AVIF |
|---|---:|---:|---:|---:|---:|
| Avatar, 255 px | 3,630 | 74.06 | 5,932 | 78.27 | 1.63× |
| Landing, 640 px | 71,826 | 68.62 | 115,886 | 77.96 | 1.61× |
| Landing, 800 px | 116,348 | 68.34 | 188,498 | 77.88 | 1.62× |

The site checkout is `c6d71b27` and the live release is `2026-11-27_p118_d551d238`. The two WebP masters are byte-identical to their copies in the checkout. The deployed variants carry April 12 modification times. The Jav_Web history entry `18b94c45` that day locks Astro **6.1.5** and Sharp **0.33.5**. Replaying the Sharp defaults, AVIF **quality 50, effort 4, 4:4:4** and WebP **quality 80, effort 4, 4:2:0**, reproduced all six shipped SHA-256 hashes. The checkout uses Astro **7.4.13** and Sharp **0.35.5**. Its defaults reproduced the WebPs. Its AVIF outputs were **4,189**, **59,220**, and **94,946 bytes**, scoring **75.85**, **64.81**, and **64.27**. The Astro Sharp service passes through the codec defaults when the image call and service config leave quality and effort unset. Source checked 2026-12-07. [Astro 6.1.5 Sharp service](https://github.com/withastro/astro/blob/astro%406.1.5/packages/astro/src/assets/services/sharp.ts), [Sharp 0.33.5 output defaults](https://github.com/lovell/sharp/blob/v0.33.5/lib/output.js), [release file times](Data/site_Deploy_Inventory.csv), [replay hashes](Data/site_Replay.csv), [machine](machine.md)

The global breakpoints are **640, 1280, 1668, 1920, 2048, 2560, 3200, 3840, 4480, 5120, 6016**. Both site sources are smaller than 1280 px and the rendered HTML uses their actual candidate widths. The release inventory also has **170 WebP social cards** (5,252,418 bytes), two WebP source masters and three duplicate WebP transforms. The three distinct page picture pairs are the files compared here. [Release inventory](Data/site_Deploy_Inventory.csv), [picture files](Data/site_Picture_Files.csv), [inventory and replay script](Code/Corpus/Site.ts)

At the shipped AVIF scores, WebP would cost **16–19%** more bytes across the three files and JPEG **19–94%** more. JPEG XL would save **0.7%** and **2.1%** on the two portrait widths and cost **48.3%** more on the avatar. Current Sharp AVIF effort 2 matched the old portrait scores at an estimated **5.0–6.0%** lower size. It cost **14.1%** more for the avatar. The table gives estimates based on nearby measured scores. PNG is included as the price of retaining the exact pixels. [Alternatives and bracketing scores](Data/site_Alternatives.csv), [source sweeps](Data/site_Quality.csv), [site script](Code/Corpus/Site.ts)

| Picture width | WebP bytes | JPEG bytes | JPEG XL bytes | AVIF effort 2 bytes | PNG bytes, exact |
|---|---:|---:|---:|---:|---:|
| Avatar, 255 px | 4,322 | 7,025 | 5,384 | 4,142 | 97,373 |
| Landing, 640 px | 84,272 | 85,637 | 71,304 | 68,244 | 1,391,616 |
| Landing, 800 px | 134,954 | 140,375 | 113,848 | 109,327 | 2,177,011 |

### 5.2 The two rules checked

- **“AVIF came out about 7 times smaller than WebP.”** The observed site pairs are **1.61–1.63×** apart at shipped settings. At the shipped AVIF scores the estimates come to **1.16–1.19×**. The biggest deployed pair in the replay is 800 px. In the first photo sweep, the largest matched WebP/AVIF ratio was **1.44×**, and the 6016 px crop gave **1.13×** at score 85. Group 6 covers the full phone frames at Astro's defaults. [Shipped pairs](Charts/site_Pairs.csv), [matched alternatives](Data/site_Alternatives.csv), [width chart](Charts/width_Effect.csv), [replay script](Code/Corpus/Site.ts)
- **“Lossless WebP beats lossy AVIF for screenshots.”** Use lossless WebP when exact text and line pixels matter. On the light UI, the exact WebP was **28.2 KiB** and the first tested AVIF that scored at least 90 was **42.4 KiB**. On the tall dark UI the exact WebP was **58.3 KiB**, while the AVIF at **93.24** was **49.7 KiB**. The original 2026-10-18 example reported lossless WebP at **133 KB**, AVIF quality 45 at **123 KB**, and AVIF quality 60 at **163 KB**. The original pixels and perceptual scores are unavailable here. The two measured UI fixtures and the flat-art and text cases give a wider check on the rule. [Lossless UI chart](Charts/lossless_UI.csv), [raw graphics measurements](Data/quality.csv), [graphics and settings](Code/Corpus/Experiment.ts)

## 6. What do Astro's defaults ship for large phone photos?

Four CC0 phone JPEGs cover daylight landscape, low light, lettering and fine texture, and an interior. Their originals range from **2,531,434 to 26,442,623 bytes**. Two are **8064 × 6048** and exceed 13 MB. Both Sharp versions start from the original JPEG, apply EXIF rotation and resize the full frame. Scores use the same oriented 8-bit sRGB reference at each width, made with Sharp 0.35.5 before AVIF or WebP compression. [Originals and EXIF](Images/licences.md#phone-originals), [input manifest](Code/Corpus/Phone_Inputs.ts), [measurement code](Code/Measure/Phones.ts)

The sizes are for **quality 50, effort 4, 4:4:4 AVIF** and **quality 80, effort 4, 4:2:0 WebP**. Astro passes these defaults through when the image call and service configuration leave the options unset. The test uses every Jav_Web breakpoint up to the oriented source width and also tests the native width of each JPEG. [Astro 6.1.5 Sharp service](https://github.com/withastro/astro/blob/astro%406.1.5/packages/astro/src/assets/services/sharp.ts), [Astro 7.4.13 Sharp service](https://github.com/withastro/astro/blob/astro%407.4.13/packages/astro/src/assets/services/sharp.ts), [Sharp output options](https://sharp.pixelplumbing.com/api-output/), [Jav_Web breakpoint snapshot](Code/Corpus/Phone_Inputs.ts)

Both rounds fix Sharp at four libvips workers. With that setting, a direct Astro 7.4.13 transform of Tagaytay at 640 × 480 matched both of the Sharp 0.35.5 benchmark files byte for byte. With this laptop's initial setting of one worker, the AVIF was **39,196 bytes** instead of **39,299 bytes**, and the WebP was **89,088 bytes** in both runs. [Astro verification](Data/phone_Astro_Check.csv), [Sharp job](Code/Measure/sharp_Job.ts), [machine](machine.md#laptop--full-frame-phone-photos)

### 6.1 Astro's defaults on big photos

Across **84 same-width default pairs**, WebP was **1.32–2.69×** the AVIF size. Sharp 0.33.5 reached **2.69×** on the 4032 px train interior at scores **67.58 WebP** and **61.38 AVIF**. Sharp 0.35.5 reached **2.28×** on the native 8064 px Tagaytay landscape at **74.61 WebP** and **68.44 AVIF**. Across the two 48 MP photos at the site's 6016 px ceiling, the ratios were **1.71–2.23×**. [Size ratio chart](Charts/phone_Defaults.png), [all default bytes and scores](Charts/phone_Defaults.csv), [raw scored encodes](Data/phone_Quality.csv)

In Sharp 0.33.5, WebP scored **0.44–13.61 points** higher. In Sharp 0.35.5, the WebP lead reached **15.27 points** on the 640 px night frame. The two reversals were on the train at **1920** and **2048 px**, where AVIF led by **1.77** and **3.41 points** while also weighing about half as much. [Score difference chart](Charts/phone_Default_Scores.png), [default data](Charts/phone_Defaults.csv)

| Native frame | Sharp | AVIF bytes | AVIF score | WebP bytes | WebP score | WebP bytes ÷ AVIF bytes |
|---|---|---:|---:|---:|---:|---:|
| Tagaytay, 8064 × 6048 | 0.33.5 | 4,532,670 | 70.36 | 8,188,352 | 74.61 | 1.81× |
| Tagaytay, 8064 × 6048 | 0.35.5 | 3,584,323 | 68.44 | 8,188,352 | 74.61 | 2.28× |
| State Library, 8064 × 6048 | 0.33.5 | 2,488,893 | 64.11 | 5,440,956 | 72.30 | 2.19× |
| State Library, 8064 × 6048 | 0.35.5 | 2,610,876 | 66.57 | 5,440,956 | 72.30 | 2.08× |
| Moon and trees, 4080 × 3072 | 0.33.5 | 803,093 | 74.72 | 1,484,862 | 78.63 | 1.85× |
| Moon and trees, 4080 × 3072 | 0.35.5 | 667,571 | 71.34 | 1,484,862 | 78.63 | 2.22× |
| Train, 4032 × 3024 | 0.33.5 | 244,891 | 61.38 | 657,920 | 67.58 | 2.69× |
| Train, 4032 × 3024 | 0.35.5 | 329,353 | 66.24 | 657,920 | 67.58 | 2.00× |

![Two 1:1 crops of the library sign compare AVIF and WebP at their defaults](Charts/crop_Phone_Defaults.png)

In the 0.35.5 library crop, the stone beside the sign and the fine line beneath the arrow retain more texture in the WebP. The labels give the bytes and scores of the whole frames. [Crop coordinates](Charts/crop_Phone_Defaults.csv), [image source](Images/licences.md#phone-originals)

### 6.2 The same photos at matched quality

At native width on the two **48 MP** photos, the estimated WebP-to-AVIF ratios were **1.52–1.74× at score 75** and **1.40–1.51× at score 85**, counting both Sharp versions. On the 8064 px landscape in 0.35.5, the estimates were **4.81 MB AVIF / 8.37 MB WebP** at 75 and **9.66 MB AVIF / 14.54 MB WebP** at 85. [Matched quality chart](Charts/phone_Matched.png), [estimated bytes and measured brackets](Charts/phone_Matched.csv)

The matching sweep uses 640 px, the common 3840 px rung, 6016 px where it fits, and each native width. It varies quality within each Sharp build and retains the other default codec options. As in the first round, estimated bytes at an exact score come from interpolating log bytes between measured values on the smallest-file curve. The chart keeps points unfilled if a format's tested range cannot bracket the target. [Matching method](Code/Measure/Quality.ts), [phone settings](Code/Measure/Phones.ts)

Across those widths, the ratios were **1.08–1.74× at 75** and **1.20–1.64× at 85**, with AVIF smaller in all **55** bracketed comparisons. The WebP from Sharp 0.33.5 at 640 px on Tagaytay reached **83.82** at the highest sampled quality. [Matched quality chart](Charts/phone_Matched.png), [brackets and sizes](Charts/phone_Matched.csv)

| Native frame | Score 75, Sharp 0.33.5 | Score 85, Sharp 0.33.5 | Score 75, Sharp 0.35.5 | Score 85, Sharp 0.35.5 |
|---|---:|---:|---:|---:|
| Tagaytay | 1.52× | 1.40× | 1.74× | 1.51× |
| State Library | 1.66× | 1.49× | 1.69× | 1.47× |
| Moon and trees | 1.50× | 1.58× | 1.51× | 1.63× |
| Train | 1.62× | 1.42× | 1.66× | 1.33× |

### 6.3 What explains the gap

The equal-score format term accounted for **62–93%** of the savings at native width across the four public photos and both Sharp versions. The lower AVIF default score accounted for the other **7–38%**. The share changed with the output width. [Native savings chart](Charts/phone_Default_Gap.png), [byte and quality breakdown](Charts/phone_Default_Gap.csv)

Hold the photo, width and Sharp version fixed. Let `A` and `W` be the measured default file sizes and `A at W score` the estimated AVIF size at the WebP default's score. The observed saving `W − A` is the sum of `W − A at W score` for the equal-score format difference and `A at W score − A` for the difference in quality. A negative term means that factor raised AVIF's size. [Decomposition code](Code/Results/Phone_Charts.ts)

On the **6016 px Tagaytay landscape** in 0.33.5, the default AVIF saved **2,244,969 bytes**. At the WebP default's score of **76.12**, the AVIF size estimate was **3,943,542 bytes**. The equal-score saving was **1,445,482 bytes** (64% of the default saving), and the rest was **799,487 bytes** (36%) from the lower score of the default AVIF. At score 85 the estimated size ratio was **1.35×**. [Byte and quality breakdown](Charts/phone_Default_Gap.csv), [matched quality data](Charts/phone_Matched.csv)

In **Sharp 0.35.5** on the same photo, the default byte ratios at 640 and 8064 px were close (**2.27×** and **2.28×**), but the savings broke down differently. At **640 px**, the format term was **20,377 bytes** (41%) and the quality term **29,412 bytes** (59%). At **8064 px**, the format term was **3,462,320 bytes** (75%) and the quality term **1,141,709 bytes** (25%). The ratio alone hides that difference. [Byte and quality breakdown](Charts/phone_Default_Gap.csv)

At the common width of **3840 px**, the older defaults gave ratios from **1.49×** on the landscape to **2.66×** inside the train. With Sharp 0.35.5, the range was **2.01–2.18×**, with the low-light trees reaching the high end. On the same Tagaytay frame in 0.35.5, the ratio went from **2.27× at 640** to **2.10× at 3840** and **2.28× at 8064**. Scene detail, noise and the processing done by the phones vary together in this sample. The fixed-width comparison measures their combined effect, and the per-photo sweep measures what happens when the same frame grows. [Default size ratios](Charts/phone_Defaults.png), [source cameras and ISO](Images/licences.md#phone-originals)

Different dimensions can produce a sevenfold gap at the defaults. The original-size library WebP in 0.33.5 weighed **5,440,956 bytes**, **3.81×** its own 3200 px WebP. At 3200 px the default WebP was **1.84×** its AVIF (**776,959 bytes**). Combining the two steps gives **7.003×**. The source and outputs from the earlier site test are unavailable, so this is a measured condition under which that ratio appears. [Default data](Charts/phone_Defaults.csv)

At the same **6016 px** width, the 0.35.5 landscape gave **6.92×** when AVIF quality was deliberately lowered to **20**. The AVIF then weighed **778,865 bytes** and scored **18.25**, against **5,389,024 bytes** and **76.12** for the default WebP. Of the saved bytes, about **41%** came from the estimated equal-score format advantage and **59%** from the quality drop. At quality 10 the ratio reached **10.63×** and AVIF scored **−7.77**. [Lower-quality encodes](Data/phone_Sevenfold.csv), [equal-score comparison](Charts/phone_Default_Gap.csv)

### 6.4 Cost on a laptop

On the laptop, Sharp 0.35.5 took **9.26–56.64 s** for a native AVIF and **1.20–22.17 s** for a native WebP. The largest accepted peaks were **2,009 MiB** and **653 MiB**, respectively. In Sharp 0.33.5 the library AVIF took **45.40 s** against **49.23 s** for WebP, so the time ordering differed on that pair. The laptop was in use, so compare these rough figures within this run. The time column is the median of five accepted runs from source decode through encoded buffer. RSS is the highest process peak among those five runs. [Laptop time chart](Charts/phone_Native_Cost.png), [laptop memory chart](Charts/phone_Native_Memory.png), [chart data](Charts/phone_Native_Cost.csv), [all attempts and load](Data/phone_Timings.csv), [machine](machine.md#laptop--full-frame-phone-photos)

| Native frame | 0.33.5 AVIF / WebP (s) | 0.35.5 AVIF / WebP (s) | 0.33.5 AVIF / WebP peak (MiB) | 0.35.5 AVIF / WebP peak (MiB) |
|---|---:|---:|---:|---:|
| Tagaytay, 8064 × 6048 | 39.81 / 25.15 | 56.64 / 20.42 | 1969 / 602 | 2009 / 653 |
| State Library, 8064 × 6048 | 45.40 / 49.23 | 54.56 / 22.17 | 1823 / 409 | 1828 / 411 |
| Moon and trees, 4080 × 3072 | 8.14 / 1.39 | 15.70 / 1.78 | 555 / 150 | 608 / 205 |
| Train, 4032 × 3024 | 5.53 / 1.16 | 9.26 / 1.20 | 518 / 134 | 567 / 184 |

### 6.5 The author's own phone photos

In this second set, the default WebP files ranged from **1.43–5.88×** the size of AVIF in Sharp 0.33.5 and **1.45–2.78×** in 0.35.5. Each version contributed **80** pairs across 76 breakpoint frames and four selected native frames. With 0.35.5, AVIF scored higher in **15 of 80** pairs. With 0.33.5, WebP scored higher in every pair. [Aggregate byte counts and score differences](Charts/own_Phone_Defaults.csv)

The **17** files are **16 JPEGs and one PNG**, ranging from **0.61 to 7.56 MB**. The **8160 × 3768** original was the only one to reach 6016 px. It was measured at all 11 breakpoints and at native width with the defaults in both Sharp versions. Its native frame also contributed to the matched results at scores 75 and 85. The per-width figures use groups of at least three photos, and the overall medians count each photo-width pair equally. [Input counts](Data/own_Phone_Corpus.csv), [measurement code](Code/Measure/Own_Photos.ts), [summary code](Code/Results/Own_Phone_Summary.ts)

The original 16 topped out at 3968 px. The repository contains 14 reviewed, metadata-stripped copies. The measurements use the source files. Each point in the defaults chart represents a photo at one encoded width. [Photo copies and licence](Images/licences.md#the-authors-own-phone-photos), [defaults chart](Charts/own_Phone_Defaults_By_Photo.png), [default pairs by photo](Charts/own_Phone_Defaults_By_Photo.csv), [scored encodes](Data/own_Phone_Quality.csv)

| Sharp | Default pairs | Median WebP bytes ÷ AVIF bytes | Median WebP score minus AVIF |
|---|---:|---:|---:|
| 0.33.5 | 80 | 2.09× | 8.59 points |
| 0.35.5 | 80 | 1.91× | 4.60 points |

All **four** selected native frames bracketed both target scores in both versions. At score 85 the median ratio was about **1.3×**, with one range extending below 1. [Native matched aggregates](Charts/own_Phone_Matched.csv), [matched sizes by photo](Charts/own_Phone_Matched_By_Photo.csv)

| Sharp | Score 75 median (range) | Score 85 median (range) |
|---|---:|---:|
| 0.33.5 | 1.54× (1.06–2.16×) | 1.30× (0.95–3.49×) |
| 0.35.5 | 1.59× (1.18–2.03×) | 1.31× (1.08–3.60×) |

![Two 1:1 crops compare the default AVIF and WebP on the author's own photo](Charts/crop_Own_Phone_Defaults.png)

The 1668 px example shows more fine texture in the default WebP leaves. The labels report each full frame's bytes and score. [Crop coordinates](Charts/crop_Own_Phone_Defaults.csv), [photo copy](Images/Own_Phone/phone_07.jpg)

## 7. Which AVIF quality matches the WebP fallback?

### 7.1 Measured quality and file size

**Use AVIF q65 with WebP q80** for these images on Sharp 0.35.5. It is the lowest tested setting with a nonnegative median score difference and score parity or better in at least 80% of pairs in each set and overall. At the median, AVIF scored **2.97 points higher** and used **12.7% fewer bytes** overall. The exception was the 640 px moon photo, where AVIF scored **2.03 points lower**. q70 reached parity on all 53 pairs and used **12.7% more bytes** at the median. [Scored encodes](Data/avif_Quality_Sweep.csv), [paired statistics](Charts/avif_Quality_Sweep.csv)

The sweep compares Sharp 0.35.5 AVIF at **q50, q55, q60, q65 and q70** with WebP q80. It holds effort at 4 and uses the default AVIF 4:4:4 and WebP 4:2:0 chroma. Each score uses an oriented 8-bit sRGB reference at the same encoded dimensions. The overall figures weight each of the **53** photo-width pairs equally. [Scored encodes](Data/avif_Quality_Sweep.csv), [paired statistics](Charts/avif_Quality_Sweep.csv), [measurement code](Code/Measure/Avif_Quality.ts)

The four public phone photos each ran at 640, 1280, 1920 and 2560 px. The site inputs are the avatar at 255 px and the landing photo at 640 and 800 px. For the author's 17 photos, the 1280 px requests all produced 1280 px outputs. Ten of the 1920 px requests produced their native widths because Astro caps the resize at the source width. [Requested and encoded dimensions](Data/avif_Quality_Sweep.csv), [Astro 7.4.13 Sharp service](https://github.com/withastro/astro/blob/astro%407.4.13/packages/astro/src/assets/services/sharp.ts)

q60 reached median parity overall and on the author's photos. It reached parity on **29 of 53** overall and came within one point or better on **39 of 53**. On the author's photos alone it reached the 80% threshold with the one-point allowance. The table shows medians of the paired byte ratios and score differences. A byte ratio below 1 means smaller AVIF files, and a positive score difference favors AVIF. [Full precision and coverage counts](Charts/avif_Quality_Sweep.csv)

![Median AVIF byte ratio and score difference against WebP q80 across tested qualities](Charts/avif_Quality_Sweep.png)

| Set | AVIF quality | Median AVIF bytes ÷ WebP bytes | Median score difference | At or above WebP | At or above WebP − 1 |
|---|---:|---:|---:|---:|---:|
| Public phone photos | 50 | 0.479 | -12.11 | 1/16 (6.2%) | 1/16 (6.2%) |
| Public phone photos | 55 | 0.575 | -6.44 | 4/16 (25.0%) | 4/16 (25.0%) |
| Public phone photos | 60 | 0.717 | -0.52 | 6/16 (37.5%) | 9/16 (56.2%) |
| Public phone photos | 65 | 0.809 | +2.14 | 15/16 (93.8%) | 15/16 (93.8%) |
| Public phone photos | 70 | 0.993 | +6.76 | 16/16 (100.0%) | 16/16 (100.0%) |
| Site pictures | 50 | 0.511 | -13.15 | 0/3 (0.0%) | 0/3 (0.0%) |
| Site pictures | 55 | 0.612 | -7.79 | 0/3 (0.0%) | 1/3 (33.3%) |
| Site pictures | 60 | 0.767 | -1.35 | 1/3 (33.3%) | 1/3 (33.3%) |
| Site pictures | 65 | 0.865 | +1.51 | 3/3 (100.0%) | 3/3 (100.0%) |
| Site pictures | 70 | 1.037 | +4.92 | 3/3 (100.0%) | 3/3 (100.0%) |
| Author's own phone photos | 50 | 0.493 | -6.31 | 4/34 (11.8%) | 6/34 (17.6%) |
| Author's own phone photos | 55 | 0.610 | -3.11 | 9/34 (26.5%) | 14/34 (41.2%) |
| Author's own phone photos | 60 | 0.780 | +1.37 | 22/34 (64.7%) | 29/34 (85.3%) |
| Author's own phone photos | 65 | 0.913 | +3.54 | 34/34 (100.0%) | 34/34 (100.0%) |
| Author's own phone photos | 70 | 1.214 | +6.69 | 34/34 (100.0%) | 34/34 (100.0%) |
| Overall | 50 | 0.488 | -8.16 | 5/53 (9.4%) | 7/53 (13.2%) |
| Overall | 55 | 0.592 | -3.83 | 13/53 (24.5%) | 19/53 (35.8%) |
| Overall | 60 | 0.756 | +0.25 | 29/53 (54.7%) | 39/53 (73.6%) |
| Overall | 65 | 0.873 | +2.97 | 52/53 (98.1%) | 52/53 (98.1%) |
| Overall | 70 | 1.127 | +6.73 | 53/53 (100.0%) | 53/53 (100.0%) |

At **q65**, both landing outputs were smaller than WebP q80 and scored higher. The 800 px AVIF was **158,504 bytes** against **188,498 bytes** for WebP. The avatar gained **4.30 points** and grew from **5,932 to 6,496 bytes**. Astro 7.4.13 accepts an AVIF-only default via `image.service.config.avif.quality`. An explicit image quality takes precedence over that default. [Site sweep rows](Data/avif_Quality_Sweep.csv), [Astro encoder option precedence](https://github.com/withastro/astro/blob/astro%407.4.13/packages/astro/src/assets/services/sharp.ts)

### 7.2 Build cost of AVIF q65

The laptop took about **10% longer** at q65 on the 1920 px phone frame and **39% longer** on the 800 px landing frame. Each median uses five accepted runs from source decode through the encoded buffer. The laptop was in use, so read these as rough figures within this run. [Raw timing repetitions](Data/avif_Quality_Timings.csv), [laptop and load notes](machine.md#laptop--full-frame-phone-photos)

| Input and encoded width | AVIF q50 (s) | AVIF q65 (s) |
|---|---:|---:|
| Tagaytay, 48 MP source at 1920 px | 7.96 | 8.78 |
| Site landing photo at 800 px | 1.61 | 2.24 |

## Material for the posts

1. **Which image format to ship, measured.** Start with the score-85 photo sizes and the width sweeps, then use the exact-pixel graphics chart and the text and gradient crops for UI. Use the g12 charts to put encoder effort and decoding in context. [Browser reach](Charts/browser_Reach.csv), [photo bytes](Charts/quality_By_Kind.png), [first-round widths](Charts/width_Effect.png), [full-frame phone comparison](Charts/phone_Matched.png), [author's matched aggregates](Charts/own_Phone_Matched.csv), [photo crops at 85](Charts/crop_lost_Horse_Valley_85.png), [lossless graphics](Charts/lossless_UI.png), [text at 70](Charts/crop_text_Page_70.png), [gradient crop](Charts/crop_gradient_85.png), [encode cost](Charts/encode_Cost.png), [decode cost](Charts/decode_Cost.png)
2. **What Astro's image defaults really ship.** Start with the default size and score charts and the 1:1 public phone crops. The equal-score byte breakdown shows how much of the saving comes from the different quality delivered. The quality sweep tests which explicit AVIF setting matches the WebP fallback at site widths. The author's aggregate data adds a second set, and the laptop charts give the cost at native width. The shipped pairs and the g12 build model give the site and build context. [Default size ratios](Charts/phone_Defaults.png), [default scores](Charts/phone_Default_Scores.png), [default phone crops](Charts/crop_Phone_Defaults.png), [byte breakdown](Charts/phone_Default_Gap.png), [AVIF quality sweep](Charts/avif_Quality_Sweep.png), [author's aggregate defaults](Charts/own_Phone_Defaults.csv), [laptop encode time](Charts/phone_Native_Cost.png), [laptop encode memory](Charts/phone_Native_Memory.png), [shipped site pairs](Charts/site_Pairs.csv), [100-image build example](Charts/build_Example.png)
