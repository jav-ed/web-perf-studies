# linker_Architecture

How the repository is laid out: one top-level folder per study, each with the same inner shape, so a reader who knows one study finds their way in the next. The benchmarks run on g12; javPc is where the repository is edited and committed. How a measurement is taken (equal visible quality, repeats, server load) is a decision, not layout: see [Decisions](../Decisions/linker_Decisions.md).

## Docs

- [Study layout](study_Layout.md): the folders every study has (its questions, scripts, test images with their licences, raw results, charts data, findings report), what is committed and what a script rebuilds into the gitignored `Generated/`, and where a run on g12 puts its output. Read it before adding a study or a file to one.
