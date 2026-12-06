# doc_Start

*This `doc_Start.md` is the docs entry point, structured so an agent can quickly decide what to read and what to skip. It opens with a short summary of the repo and key entry-point files, then routes to each topic area through labeled links. Open a linker only when the task calls for it; the labels are written to make that decision possible without clicking.*

Web_Perf_Studies holds reproducible web-performance studies, public on GitHub as `jav-ed/web-perf-studies`, whose findings become posts on javedab.com (the Jav_Web repository). Each study is a top-level folder with its questions, its scripts, its raw results (CSV) and a findings report. The benchmarks run on the server g12, not on the development machine. The first study compares image formats (JPEG, PNG, WebP, AVIF, JPEG XL); compression, lazy loading and SVG optimization may follow as their own folders.

Entry points:

- `README.md`: the public front page and the list of studies.
- `Image_Formats/questions.md`: the questions the image study answers, from the side of a site builder; the findings report follows its order.

## Docs

- [Architecture](Architecture/linker_Architecture.md): structure, systems, technical layout, integration boundaries
- [Brand](Brand/linker_Brand.md): how the project speaks and looks: the main voice file with the rules every text follows, and visual identity once it exists
- [Decisions](Decisions/linker_Decisions.md): important decisions, tradeoffs, ADR-like notes
- [Descr](Descr/linker_Descr.md): what the repo or product does, domain model, conceptual descriptions
- [Research](Research/linker_Research.md): research, comparisons, external analysis
- [Setup](Setup/linker_Setup.md): local setup, environment bootstrap, install steps, internal repo path shortcuts, and external reference clone manifests

## Repo References

- [Internal repo paths](Setup/internal_Repo_Paths.md): first-party repo shortcut names and host-scoped checkout paths. Use this for repos the project owns or operates across machines.
- [External reference repos](Setup/repos_List.md): third-party or external shallow clones that belong under the gitignored `/Repos/` folder. Use this for upstream source/docs clones used as references.