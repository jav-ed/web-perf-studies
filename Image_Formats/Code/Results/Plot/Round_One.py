from Style import (
    Grey, black_Line, grid, grouped_Bars, horizontal_Bars, one_Row, plt, read_Chart, save_Figure,
)

Photos = {
    "lost_Horse_Valley": "Lost Horse Valley",
    "canyon": "Grand Canyon",
    "blue_Marble": "Blue Marble",
}
Formats = {"jpeg": "JPEG", "png": "PNG", "webp": "WebP", "avif": "AVIF", "jxl": "JPEG XL"}


def photo_Quality():
    rows = read_Chart("quality_By_Kind")
    figure, axis = plt.subplots(figsize=(7.4, 3.8), layout="constrained")
    series = [(Formats[codec], [float(one_Row(rows, image=image, profile=codec, target="85")["bytes"]) / 1024
                                for image in Photos]) for codec in ("jpeg", "webp", "avif", "jxl")]
    grouped_Bars(axis, list(Photos.values()), series, "Encoded file (KiB)")
    axis.set_ylim(top=540)
    save_Figure(figure, "quality_By_Kind", "Photo size at SSIMULACRA2 85 and 1280 px")


def width_Effect():
    rows = read_Chart("width_Effect")
    figure, axes = plt.subplots(1, 2, sharey=True, figsize=(9.2, 4), layout="constrained")
    scenes = {**Photos, "lost_Horse_Panorama": "Lost Horse crop"}
    for axis, target in zip(axes, ("75", "85"), strict=True):
        for index, (image, label) in enumerate(scenes.items()):
            series = sorted((int(row["width"]), float(row["webp_bytes_divided_by_this"])) for row in rows
                            if row["image"] == image and row["target"] == target and row["profile"] == "avif")
            if not series:
                raise ValueError(f"Missing width sweep for {label} at score {target}.")
            x, y = zip(*series, strict=True)
            black_Line(axis, x, y, label, index)
        axis.set(title=f"Score {target}", xlabel="Encoded width (px)", ylim=(0.89, 1.51))
        axis.axhline(1, color=Grey, linewidth=0.9)
        grid(axis, "y")
    axes[0].set_ylabel("WebP bytes ÷ AVIF bytes")
    handles, labels = axes[0].get_legend_handles_labels()
    figure.legend(handles, labels, loc="outside lower center", ncol=4)
    save_Figure(figure, "width_Effect", "The AVIF size advantage changes with the scene and width")


def graphics_Lossless():
    rows = read_Chart("lossless_UI")
    images = {"ui_Light": "Light UI", "ui_Dark": "Tall dark UI", "text_Page": "Text", "flat_Art": "Flat art"}
    profiles = {"png_4": "PNG · Oxipng 4", "webp_9": "WebP · preset 9", "avif_Lossless": "AVIF", "jxl_Lossless": "JPEG XL"}
    series = [(label, [float(one_Row(rows, image=image, profile=profile, pixel_exact="true")["bytes"]) / 1024
                       for image in images]) for profile, label in profiles.items()]
    figure, axis = plt.subplots(figsize=(8, 3.9), layout="constrained")
    grouped_Bars(axis, list(images.values()), series, "Encoded file (KiB)")
    axis.set_ylim(top=max(max(values) for _, values in series) * 1.22)
    save_Figure(figure, "lossless_UI", "File size when graphics keep every pixel")


def photo_Curves():
    rows = read_Chart("quality_Curves")
    figure, axis = plt.subplots(figsize=(7.4, 4.1), layout="constrained")
    for index, codec in enumerate(("jpeg", "webp", "avif", "jxl")):
        series = sorted((float(row["score"]), float(row["bytes"]) / 1024) for row in rows
                        if row["image"] == "lost_Horse_Valley" and row["profile"] == codec and float(row["score"]) >= 55)
        if not series:
            raise ValueError(f"Missing Lost Horse Valley curve for {codec}.")
        score, kib = zip(*series, strict=True)
        black_Line(axis, score, kib, Formats[codec], index)
    axis.set(xlabel="SSIMULACRA2 score", ylabel="Encoded file (KiB)", ylim=(0, None))
    axis.legend(ncol=4)
    grid(axis, "y")
    save_Figure(figure, "quality_Curves", "The byte cost of higher fidelity on Lost Horse Valley")


def encode_Cost():
    rows = read_Chart("encode_Cost")
    profiles = {
        "jpeg": "cjpeg · default", "webp": "cwebp · method 4", "avif": "avifenc · speed 6", "avif_8": "avifenc · speed 8",
        "jxl": "cjxl · effort 7", "jxl_4": "cjxl · effort 4", "sharp_Avif": "Sharp AVIF · effort 4", "sharp_Avif_2": "Sharp AVIF · effort 2",
    }
    measured = [one_Row(rows, scenario="photo_prepared", profile=profile, status="complete") for profile in profiles]
    for stem, field, units, factor, title in (
        ("encode_Cost", "median_time_ms", "Median encode time (ms)", 1, "Photo encoding time near score 85 on g12"),
        ("encode_Memory", "median_peak_rss_kib", "Median peak RSS (MiB)", 1024, "Photo encoding memory near score 85 on g12"),
    ):
        figure, axis = plt.subplots(figsize=(7.5, 4.4), layout="constrained")
        horizontal_Bars(axis, list(profiles.values()), [float(row[field]) / factor for row in measured], units)
        save_Figure(figure, stem, title, performance=True)


def decode_Cost():
    rows = read_Chart("decode_Cost")
    measured = [one_Row(rows, format=codec, status="complete") for codec in Formats]
    figure, axis = plt.subplots(figsize=(7.4, 3.8), layout="constrained")
    horizontal_Bars(axis, list(Formats.values()), [float(row["median_time_ms"]) for row in measured], "Median time per frame (ms)")
    save_Figure(figure, "decode_Cost", "Relative photo decoding time on g12", performance=True)


def build_Cost():
    rows = read_Chart("sharp_Build")
    figure, axis = plt.subplots(figsize=(7.4, 4), layout="constrained")
    for index, codec in enumerate(("jpeg", "png", "webp", "avif")):
        series = sorted((int(row["width"]), float(row["median_time_ms"]) / 1000) for row in rows
                        if row["format"] == codec and row["status"] == "complete")
        if not series:
            raise ValueError(f"Missing Sharp build timings for {codec}.")
        widths, seconds = zip(*series, strict=True)
        black_Line(axis, widths, seconds, Formats[codec], index)
    axis.set(xlabel="Encoded width (px)", ylabel="Median pipeline time (s)", ylim=(0, None))
    axis.legend(ncol=4)
    grid(axis, "y")
    save_Figure(figure, "sharp_Build", "Sharp's image work at each width on g12", performance=True)

    rows = read_Chart("build_Example")
    measured = [one_Row(rows, format=codec) for codec in ("jpeg", "png", "webp", "avif")]
    figure, axis = plt.subplots(figsize=(7.4, 3.6), layout="constrained")
    horizontal_Bars(axis, [Formats[row["format"]] for row in measured],
                    [float(row["seconds_per_100_images"]) for row in measured], "Serial pipeline time (s)")
    save_Figure(figure, "build_Example", "Estimated time for 100 photos at four widths on g12", performance=True)


def plot_Round_One():
    photo_Quality()
    width_Effect()
    graphics_Lossless()
    photo_Curves()
    encode_Cost()
    decode_Cost()
    build_Cost()
