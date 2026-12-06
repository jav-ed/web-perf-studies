# doc_Start

*This `doc_Start.md` is the docs entry point, structured so an agent can quickly decide what to read and what to skip. It opens with a short summary of the repo and key entry-point files, then routes to each topic area through labeled links. Open a linker only when the task calls for it; the labels are written to make that decision possible without clicking.*

Web_Perf_Studies holds reproducible web-performance studies, public on GitHub as `jav-ed/web-perf-studies`, whose findings become posts on javedab.com (the Jav_Web repository). Each study is a top-level folder with its questions, its scripts, its raw results (CSV) and a findings report. The benchmarks run on the server g12, not on the development machine. The first study compares image formats (JPEG, PNG, WebP, AVIF, JPEG XL); compression, lazy loading and SVG optimization will inshallah follow as their own folders.

Entry points:

- `README.md`: the public front page and the list of studies.
- `Image_Formats/questions.md`: the questions the image study answers, from the side of a site builder; the findings report follows its order.

## Docs

- [Architecture](Architecture/linker_Architecture.md): how the repository is laid out: one folder per study with the same inner shape (questions, scripts, images with licences, raw CSV, chart data, findings report), what is committed and what is rebuilt, and where the runs happen.
- [Decisions](Decisions/linker_Decisions.md): the measurement rules every benchmark follows (lowest priority on the live server g12, repeats and medians, equal visible quality, the machine described) and why the studies are a public GitHub repository under the ISL-C licence.
- [Descr](Descr/linker_Descr.md): what each study asks, starting with the image format questions. Read before planning or reporting a study.
- [Brand](Brand/linker_Brand.md): the voice of the reports and the README: answer first, every claim with its evidence, where a result stops, no hype. Read before writing any text a person reads.
- [Research](Research/linker_Research.md): quick lookups that support the studies, one file per question; empty so far.
- [Setup](Setup/linker_Setup.md): the checkout paths on javPc and g12 (with the Codex worker target), external reference clones and the Scratch cleanup.
- [Open issues](../Live_Working/open_Issues.md): the studies running and planned.

## Repo References

- [Internal repo paths](Setup/internal_Repo_Paths.md): first-party repo shortcut names and host-scoped checkout paths. Use this for repos the project owns or operates across machines.
- [External reference repos](Setup/repos_List.md): third-party or external shallow clones that belong under the gitignored `/Repos/` folder. Use this for upstream source/docs clones used as references.