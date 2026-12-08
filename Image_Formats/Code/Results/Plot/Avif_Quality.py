from Style import Grey, black_Line, grid, plt, read_Chart, save_Figure


def plot_Avif_Quality():
    rows = read_Chart("avif_Quality_Sweep")
    sets = ("Public phone photos", "Site pictures", "Author's own phone photos", "Overall")
    figure, axes = plt.subplots(1, 2, sharex=True, figsize=(10, 4.6), layout="constrained")
    for axis, field, label, parity in (
        (axes[0], "median_avif_bytes_over_webp", "Median AVIF bytes ÷ WebP bytes", 1),
        (axes[1], "median_avif_score_minus_webp", "Median AVIF − WebP (SSIMULACRA2 points)", 0),
    ):
        for index, name in enumerate(sets):
            series = sorted((int(row["avif_quality"]), float(row[field])) for row in rows if row["set"] == name)
            if not series:
                raise ValueError(f"Missing quality sweep for {name}. Run avif-quality.")
            quality, values = zip(*series, strict=True)
            black_Line(axis, quality, values, name, index)
        axis.set(xlabel="AVIF quality setting", ylabel=label, xticks=sorted({int(row["avif_quality"]) for row in rows}))
        axis.axhline(parity, color=Grey, linewidth=0.9)
        grid(axis, "y")
    handles, labels = axes[0].get_legend_handles_labels()
    figure.legend(handles, labels, loc="outside lower center", ncol=4)
    save_Figure(figure, "avif_Quality_Sweep", "AVIF quality sweep against WebP q80 on Sharp 0.35.5")
