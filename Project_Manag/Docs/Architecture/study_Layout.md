# Study layout

*The shape every study folder follows, so scripts, data and reports sit in the same place in each study. Read it before adding a study or a file to one.*

A study is a top-level folder named after its subject in improved_Camel_Snake (`Image_Formats/`, later perhaps `Compression/`, `Lazy_Loading/`, `Svg_Optimization/`).

```
<Study>/
├── questions.md        # what the study answers, from the side of a site builder
├── findings.md         # the report: answers in the order of questions.md, each with its numbers and the script behind them
├── machine.md          # hardware, OS, tool and library versions, server load during the runs
├── Code/               # the scripts that produce every figure; one entry point to run the whole study
├── Images/             # inputs (or the study's own kind of input), each with its source and licence in Images/licences.md
├── Data/               # raw results as CSV, committed: they are the evidence
├── Charts/             # chart images, chart-ready data (CSV or JSON) and side-by-side crops
└── Generated/          # encoded outputs and other files a script rebuilds; gitignored
```

- **Committed:** the questions, the report, the scripts, the inputs a script cannot rebuild, the raw CSV and the chart data. A reader can check every figure and rerun it.
- **Not committed:** anything a script rebuilds (`Generated/`), which keeps a public repository light. An input that a script generates (gradients, text, flat colour) is rebuilt, not committed.
- **Licences:** the repository is public, so every input image names its source and licence. Allowed: our own images and screenshots, images generated in code, and CC0 or public-domain photos.
- **Where it runs.** Each study names the machine and memory limit for each round in `machine.md`. The image study started on g12 and used the author's laptop for the full phone frames. [Related checkouts](../Setup/internal_Repo_Paths.md)
