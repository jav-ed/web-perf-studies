# Image formats: the questions

*What this study answers, written from the side of someone who builds a website and must decide how to ship its images. Every answer has to help that decision; a detail that changes no decision stays out. The findings report answers these questions one by one, in this order.*

The formats: JPEG, PNG, WebP, AVIF and JPEG XL.

## 1. Which format do I ship today?

1. Which browsers support each format today? Give the share of users it reaches, with the source and the date of each figure.
2. Do I still need a JPEG or PNG fallback next to AVIF or WebP, or does WebP alone cover the browsers that miss AVIF?
3. Is JPEG XL worth shipping yet, or only worth watching?

## 2. What can each format do?

Only the features that decide a choice:

1. Transparency (an alpha channel).
2. Animation.
3. A lossless mode.
4. Limits that bite in practice: the largest size a format allows (WebP stops at 16,383 px), and colour subsampling, which blurs sharp text and thin coloured lines.

## 3. How much smaller is it, at the same look?

Formats are compared at the same visible quality, measured with a perceptual metric (SSIMULACRA2), never at the same `-q` number, because each tool's quality scale means something different.

1. By kind of image: photo, screenshot or UI, text-heavy image, illustration or flat art, smooth gradients, image with transparency.
2. By width: the widths a site actually serves (our Astro site's breakpoints run from 640 to 6016 px). Is AVIF's lead bigger on big images, as we believe?
3. Which quality setting is the sweet spot for each format, and where do artefacts start (text edges, gradients, fine detail)? Show side-by-side crops.
4. Screenshots and flat art: is lossless WebP really smaller than lossy AVIF, and how do PNG (after an optimizer such as `oxipng`), lossless AVIF and lossless JPEG XL compare?

## 4. What does it cost?

1. Encode time and peak memory per format, at each encoder's speed or effort setting that a build would really use.
2. What a site build pays: Astro encodes through Sharp (libvips), not the command-line tools. Measure Sharp too, and work out what each choice adds to a build of N images at M widths.
3. Decode time, measured on the test machine as a relative figure only; it is not a phone.

## 5. Does our own site get it right?

1. Run the images javedab.com really ships through the settings it really uses (AVIF with a WebP fallback, the breakpoints in `astro.config.mjs`). What does each format weigh, and what would another choice save or cost?
2. Two claims in our own rules, confirmed or corrected with numbers:
   - "AVIF came out about 7 times smaller than WebP" on the large images of our Astro sites.
   - "Lossless WebP beats lossy AVIF for screenshots", which rests on one measured screenshot.

## 6. What do Astro's defaults ship for large phone photos?

1. At every Jav_Web breakpoint the original can fill, and at its native width, how many bytes do AVIF and WebP use at Sharp's format defaults? How do their SSIMULACRA2 scores compare in Sharp 0.33.5 and 0.35.5? When does the WebP file reach seven times the AVIF size?
2. With the full frame held constant, how large is each format at scores 75 and 85?
3. How much of the default byte difference comes from the formats at equal quality, and how much comes from the different quality delivered by the defaults? How does that change as the same scene grows and across scenes with different light, texture and detail?
4. How much time and peak memory does each Sharp version need to encode the native frames at default settings on the laptop?
5. How do the defaults behave across the author's own phone photos at every fitting breakpoint, and what are the ratios at scores 75 and 85 on four complete native frames?

## 7. Which AVIF quality matches the WebP fallback?

1. On Sharp 0.35.5, which AVIF quality from 50, 55, 60, 65 and 70 matches WebP q80 in the median and in at least 80% of pairs? How large is the AVIF at that setting? Use four public phone photos at 640, 1280, 1920 and 2560 px, the three shipped site picture sizes, and the author's 17 photos at requested widths of 1280 and 1920 px. Record Astro's actual width when the source limits the resize.
2. How much does that quality setting change the build time on the laptop? Compare five accepted runs at each setting on a 48 MP phone source rendered at 1920 px and the site landing photo at 800 px.

## Every figure comes with

- The machine: CPU, cores, RAM, OS, and the version of every tool and library.
- The server load while it was measured, the number of runs and the median.
- A script in this repository that reproduces it.
