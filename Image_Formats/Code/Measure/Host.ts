import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const Threads = 4;
const Priority = ["nice", "-n", "19", "ionice", "-c", "3"];
export const Time_Program = process.env.PERF_TIME ?? "/usr/bin/time";
const Cgroup_Dir = join("/sys/fs/cgroup", readFileSync("/proc/self/cgroup", "utf8").trim().split("::")[1] ?? ".");

export type Run = {
  stdout: string;
  stderr: string;
  wall_ms: number;
  load_before: number[];
  load_after: number[];
  started_at: string;
  oom: boolean;
  exit_code: number | null;
};

function read_Load() {
  const load = readFileSync("/proc/loadavg", "utf8").split(" ", 3).map(Number);
  if (load.length !== 3 || !load.every(Number.isFinite)) {
    throw new Error("Cannot read the three load averages from /proc/loadavg.");
  }
  return load;
}

function count_Oom_Kills() {
  const events = join(Cgroup_Dir, "memory.events");
  if (!existsSync(events)) return undefined;
  const value = /^oom_kill (\d+)$/m.exec(readFileSync(events, "utf8"))?.[1];
  if (value === undefined) throw new Error(`The cgroup at ${Cgroup_Dir} has no oom_kill counter.`);
  return Number(value);
}

export function check_Tools(timing: boolean) {
  const programs = ["nice", "ionice", "bun", "cjpeg", "oxipng", "cwebp", "avifenc", "avifdec", "cjxl", "djxl", "ssimulacra2"];
  if (timing) programs.push(Time_Program, "ffmpeg");
  require_Programs(programs);
}

export function require_Programs(programs: string[]) {
  for (const program of programs) {
    if (!Bun.which(program)) {
      throw new Error(`Executable ${program} is missing. Install the prerequisites in Code/readme.md or set PERF_TIME to GNU time.`);
    }
  }
}

export function run_Command(command: string[], timed = false): Run {
  const command_Line = timed
    ? [...Priority, Time_Program, "-f", "PERF_RUSAGE %M %U %S", "--", ...command]
    : [...Priority, ...command];
  const before = read_Load();
  const oom_Before = count_Oom_Kills();
  const started = new Date();
  const start = performance.now();
  const result = Bun.spawnSync(command_Line, {
    stdin: "ignore", stdout: "pipe", stderr: "pipe",
    env: { ...process.env, LC_ALL: "C", SHARP_IGNORE_GLOBAL_LIBVIPS: "1" },
  });
  const duration = performance.now() - start;
  const oom_After = count_Oom_Kills();
  return {
    stdout: result.stdout.toString(), stderr: result.stderr.toString(), wall_ms: duration,
    load_before: before, load_after: read_Load(), started_at: started.toISOString(),
    exit_code: result.exitCode, oom: oom_Before !== undefined && oom_After !== undefined && oom_After > oom_Before,
  };
}

export function require_Success(run: Run, command: string[]) {
  if (run.exit_code !== 0 || run.oom) {
    const reason = run.oom ? "the cgroup OOM kill count increased" : `exit ${run.exit_code}`;
    throw new Error(`${JSON.stringify(command)} failed (${reason}).\n${run.stderr}\n${run.stdout}`);
  }
}

export function run_Checked(command: string[]) {
  const run = run_Command(command);
  require_Success(run, command);
  return run;
}

export function load_Fields(run: Run) {
  return {
    started_at: run.started_at,
    load_1m_before: run.load_before[0], load_5m_before: run.load_before[1], load_15m_before: run.load_before[2],
    load_1m_after: run.load_after[0], load_5m_after: run.load_after[1], load_15m_after: run.load_after[2],
  };
}
