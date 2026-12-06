# Measurement rules

*How a benchmark in this repository is run and reported, so a reader can trust and repeat every figure. Agreed with the owner on 2026-12-07.*

1. **Answer what a site builder decides.** A study measures what changes a decision (which format, which setting, what it costs). A detail that changes no decision stays out of the report, however interesting.
2. **g12 is a live server.** It also runs mail and the websites. Every heavy command runs at the lowest priority (`nice -n 19`, `ionice -c 3`) inside the Codex worker's 3G memory cap. All four cores may be used, because the low priority makes mail and the websites go first; thread count is a variable a study may test.
3. **Repeat and record.** Every timing runs several times, and the median is reported. Each run records the load average before and after; a run under clearly higher load is repeated, not averaged in.
4. **Compare at equal visible quality.** Image formats are compared at the same score on a perceptual metric (SSIMULACRA2), never at the same `-q` number, because each tool's quality scale means something different.
5. **Describe the machine.** Every figure comes with the CPU, the number of cores, RAM, OS, and the version of every tool and library, in the study's `machine.md`.
6. **Show the evidence.** Raw results are committed as CSV, and a script in the study reproduces each figure. A claim taken from elsewhere (browser support, a format limit) names its source and the date it was read.
