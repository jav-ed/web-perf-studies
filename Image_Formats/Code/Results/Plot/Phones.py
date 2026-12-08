from Style import Grey, Hatches, Ink, black_Line, grid, one_Row, plt, read_Chart, save_Figure

Versions = ("0.33.5", "0.35.5")
Scenes = ("Tagaytay landscape", "State Library facade", "Moon and trees", "Train interior")


def legend(figure, axis, columns):
    handles, labels = axis.get_legend_handles_labels()
    figure.legend(handles, labels, loc="outside lower center", ncol=columns)


def by_Scene(axis, rows, version, field, target=None):
    for index, scene in enumerate(Scenes):
        series = [row for row in rows if row["image_label"] == scene and row["sharp_version"] == version
                  and (target is None or row["target"] == target)]
        if not series:
            raise ValueError(f"Missing phone chart points for {scene} on Sharp {version}, target {target}.")
        series.sort(key=lambda row: int(row["width"]))
        points = [float("nan") if row.get("status") == "unbracketed" else float(row[field]) for row in series]
        black_Line(axis, [int(row["width"]) for row in series], points, scene, index)


def phone_Defaults():
    rows = read_Chart("phone_Defaults")
    for stem, field, y_Label, baseline, title in (
        ("phone_Defaults", "webp_bytes_over_avif", "WebP bytes ÷ AVIF bytes", 1, "File size at Sharp's format defaults"),
        ("phone_Default_Scores", "webp_score_minus_avif", "WebP minus AVIF (SSIMULACRA2 points)", 0,
         "Quality difference at Sharp's format defaults"),
    ):
        figure, axes = plt.subplots(1, 2, sharex=True, sharey=True, figsize=(10, 4), layout="constrained")
        for axis, version in zip(axes, Versions, strict=True):
            by_Scene(axis, rows, version, field)
            axis.axhline(baseline, linewidth=0.9, color=Grey)
            if baseline == 1 and max(float(row[field]) for row in rows) >= 6:
                axis.axhline(7, linewidth=0.9, color=Grey, linestyle=":")
                axis.text(650, 7, "7×", va="bottom", color=Grey)
            axis.set(title=f"Sharp {version}", xlabel="Encoded width (px)")
            grid(axis, "y")
        axes[0].set_ylabel(y_Label)
        legend(figure, axes[0], 4)
        save_Figure(figure, stem, title)


def phone_Matched():
    rows = read_Chart("phone_Matched")
    figure, axes = plt.subplots(2, 2, sharex=True, sharey=True, figsize=(10, 6), layout="constrained")
    for group, target in zip(axes, ("75", "85"), strict=True):
        for axis, version in zip(group, Versions, strict=True):
            by_Scene(axis, rows, version, "webp_bytes_over_avif", target)
            axis.axhline(1, linewidth=0.9, color=Grey)
            axis.set_title(f"Sharp {version}, score {target}")
            grid(axis, "y")
    for axis in axes[-1]:
        axis.set_xlabel("Encoded width (px)")
    figure.supylabel("WebP bytes ÷ AVIF bytes")
    legend(figure, axes[0][0], 4)
    save_Figure(figure, "phone_Matched", "Size difference at the same measured quality on phone photos")


def phone_Gap():
    rows = read_Chart("phone_Default_Gap")
    figure, axes = plt.subplots(1, 2, sharex=True, sharey=True, figsize=(10.5, 4.1), layout="constrained")
    for axis, version in zip(axes, Versions, strict=True):
        for index, scene in enumerate(Scenes):
            row = one_Row(rows, image_label=scene, sharp_version=version, native="true")
            if row["status"] == "unbracketed":
                axis.text(0, index, "  Score unbracketed", va="center", fontsize=9)
                continue
            terms = [float(row["matched_format_percent_of_webp"]), float(row["quality_percent_of_webp"])]
            labels = ["Equal-score saving", "Default quality difference"]
            for term_Index, (value, label) in enumerate(zip(terms, labels, strict=True)):
                left = terms[0] if term_Index == 1 and value * terms[0] > 0 else 0
                axis.barh(index, value, left=left, height=0.56, color="white", edgecolor=Ink, linewidth=1,
                          hatch=Hatches[term_Index], label=label if index == 0 else "_nolegend_")
            axis.plot(sum(terms), index, "D", color=Ink, markersize=4, label="Total saving" if index == 0 else "_nolegend_")
        axis.set(title=f"Sharp {version}", xlabel="AVIF saving (% of WebP default bytes)")
        axis.axvline(0, color=Grey, linewidth=0.9)
        grid(axis, "x")
    axes[0].set_yticks(range(len(Scenes)), Scenes)
    axes[0].invert_yaxis()
    legend(figure, axes[0], 3)
    save_Figure(figure, "phone_Default_Gap", "Where the default byte difference comes from at native width")


def phone_Cost():
    rows = read_Chart("phone_Native_Cost")
    for stem, field, x_Label, title in (
        ("phone_Native_Cost", "median_pipeline_seconds", "Median pipeline time (s)", "Full-frame encode time on the laptop"),
        ("phone_Native_Memory", "max_peak_rss_mib", "Highest peak RSS (MiB)", "Full-frame encode memory on the laptop"),
    ):
        figure, axes = plt.subplots(1, 2, sharex=True, sharey=True, figsize=(10.5, 4.1), layout="constrained")
        for axis, version in zip(axes, Versions, strict=True):
            for index, codec in enumerate(("avif", "webp")):
                values = [float(one_Row(rows, image_label=scene, sharp_version=version, format=codec)[field]) for scene in Scenes]
                levels = [slot + (-0.17 if index == 0 else 0.17) for slot in range(len(Scenes))]
                axis.barh(levels, values, height=0.30, color="white", edgecolor=Ink, linewidth=1, hatch=Hatches[index],
                          label="AVIF" if codec == "avif" else "WebP")
            axis.set(title=f"Sharp {version}", xlabel=x_Label)
            grid(axis, "x")
        axes[0].set_xlim(0, max(float(row[field]) for row in rows) * 1.06)
        axes[0].set_yticks(range(len(Scenes)), Scenes)
        axes[0].invert_yaxis()
        legend(figure, axes[0], 2)
        save_Figure(figure, stem, title, performance=True)


def plot_Phones():
    phone_Defaults()
    phone_Matched()
    phone_Gap()
    phone_Cost()


def plot_Own_Phones():
    rows = read_Chart("own_Phone_Defaults_By_Photo")
    figure, axes = plt.subplots(1, 2, sharex=True, sharey=True, figsize=(10, 4), layout="constrained")
    for axis, version in zip(axes, Versions, strict=True):
        pairs = [row for row in rows if row["sharp_version"] == version]
        if not pairs:
            raise ValueError(f"Missing default pairs for the author's photos on Sharp {version}.")
        x = [float(row["webp_bytes_over_avif"]) for row in pairs]
        y = [float(row["webp_score_minus_avif"]) for row in pairs]
        axis.scatter(x, y, s=22, facecolors="none", edgecolors=Ink, linewidths=0.85)
        axis.axhline(0, color=Grey, linewidth=0.9)
        axis.axvline(1, color=Grey, linewidth=0.9)
        axis.set(title=f"Sharp {version}", xlabel="WebP bytes ÷ AVIF bytes")
        grid(axis, "both")
    axes[0].set_ylabel("WebP minus AVIF (SSIMULACRA2 points)")
    save_Figure(figure, "own_Phone_Defaults_By_Photo", "Default size and quality gaps on the author’s phone photos")
