from csv import DictReader
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

Chart_Dir = Path(__file__).resolve().parents[3] / "Charts"
Hatches = ["", "///", "...", "xx", "\\\\"]
Lines = ["-", "--", "-.", ":"]
Markers = ["o", "s", "^", "D"]
Ink = "#202020"
Grey = "#696969"

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 10,
    "axes.titlesize": 11,
    "axes.labelsize": 10,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.edgecolor": "#909090",
    "axes.labelcolor": Ink,
    "text.color": Ink,
    "xtick.color": Ink,
    "ytick.color": Ink,
    "grid.color": "#dddddd",
    "grid.linewidth": 0.6,
    "legend.frameon": False,
    "legend.fontsize": 9,
    "figure.titlesize": 13,
    "figure.titleweight": "bold",
})


def read_Chart(stem):
    path = Chart_Dir / f"{stem}.csv"
    with path.open(newline="", encoding="utf-8") as source:
        rows = list(DictReader(source))
    if not rows:
        raise ValueError(f"No chart rows in {path}. Run the source step in Code/readme.md.")
    return rows


def one_Row(rows, **fields):
    matching = [row for row in rows if all(row.get(key) == value for key, value in fields.items())]
    if len(matching) != 1:
        raise ValueError(f"Expected one chart row for {fields}, got {len(matching)}. Rebuild the chart CSV.")
    return matching[0]


def save_Figure(figure, stem, title, *, performance=False):
    heading = f"{title}\nBusy machine · Approximate values within this run" if performance else title
    figure.suptitle(heading, x=0.02, ha="left")
    figure.savefig(Chart_Dir / f"{stem}.png", dpi=180, facecolor="white")
    plt.close(figure)


def grid(axis, direction):
    axis.set_axisbelow(True)
    axis.grid(axis=direction)


def black_Line(axis, x, y, label, index):
    axis.plot(x, y, color=Ink, linestyle=Lines[index], marker=Markers[index], markersize=4,
              markerfacecolor="white", linewidth=1.5, label=label)


def grouped_Bars(axis, labels, series, y_Label):
    width = 0.76 / len(series)
    for index, (name, values) in enumerate(series):
        positions = [slot + width * (index - (len(series) - 1) / 2) for slot in range(len(labels))]
        axis.bar(positions, values, width, color="white", edgecolor=Ink, hatch=Hatches[index], linewidth=1, label=name)
    axis.set_xticks(range(len(labels)), labels)
    axis.set_ylabel(y_Label)
    axis.set_ylim(bottom=0)
    axis.legend(ncol=len(series), loc="upper left")
    grid(axis, "y")


def horizontal_Bars(axis, labels, values, x_Label):
    axis.barh(labels, values, color="#bdbdbd", edgecolor=Ink, linewidth=0.8)
    axis.invert_yaxis()
    axis.set_xlabel(x_Label)
    axis.set_xlim(left=0)
    grid(axis, "x")
