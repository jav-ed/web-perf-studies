# Setup: Internal Repo Paths

This file records first-party repo shortcut names and host-scoped full checkout paths. Use shortcut names in docs first, then resolve them here only when an absolute path matters.

Full paths can differ between hosts and clones. Before relying on a full path, verify which host you are on. If this repo has a host-detection skill such as `remote-helper`, use that convention first.

External or third-party reference clones do not belong here. Track those in `repos_List.md`.

## Repo Shortcuts

| Shortcut | Host | Full path | Use |
|---|---|---|---|
| `Web_Perf_Studies` (this repo) | javPc | `~/Schreibtisch/Javed/0_Right_Sirat/1_Code/04_Research/01_Public/01_Web_Perf_Studies` | Where the repo is born, edited and committed. |
| `Web_Perf_Studies` (this repo) | g12 | `~/Desk/Code/04_Research/01_Public/01_Web_Perf_Studies` | The clone the benchmarks run in (Codex worker target `g12:Desk/Code/04_Research/01_Public/01_Web_Perf_Studies`). |
| `Jav_Web` | javPc | `~/Schreibtisch/Javed/0_Right_Sirat/1_Code/02_Online_Presence/01_Jav_Web` | javedab.com: the site whose images and settings the studies check, and where the posts are written. |
| `Jav_Web` | g12 | `~/Desk/01_Static_Webs/01_Online_Presence/01_Jav_Web` | Second checkout of the site on g12; read-only for the studies. |
