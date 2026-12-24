#!/bin/bash
# (LF line endings are required; see .gitattributes)
# usage: run.sh NAME "python tools/harness/ka.py ..." [max_seconds] [lines] [--desc "plain words"] [--base OTHERJOB]
# Queues the job for the PC runner and waits up to max_seconds (default 170; device calls end at 180 s), then prints
# the last lines (default 12). max_seconds 0 = queue only; then wait for several jobs with: wait.sh NAME1 NAME2 ...
# A NAME that was used before is overwritten.
# --desc (or env KA_DESC): what the job tests, shown in the runner window next to the name.
# --base (or env KA_BASE): an earlier job (bench/long) to compare with; the window shows e.g. "+1.2 kittens vs p2base5".
# Batch header first (optional): bash tools/runner/batch.sh "what is tested and why" NAME1 NAME2 ...
R="$(cd "$(dirname "$0")" && pwd)"
DESC=${KA_DESC:-}; BASE=${KA_BASE:-}; P=()
while [ $# -gt 0 ]; do case "$1" in --desc) DESC=$2; shift 2;; --base) BASE=$2; shift 2;; *) P+=("$1"); shift;; esac; done
NAME=${P[0]}; CMD=${P[1]}; MAX=${P[2]:-170}; N=${P[3]:-12}
mkdir -p "$R/jobs" "$R/results"; rm -f "$R/results/$NAME.txt" "$R/results/$NAME.txt.done" "$R/results/$NAME.meta"
[ -n "$DESC$BASE" ] && printf 'desc=%s\nbase=%s\n' "$(printf '%s' "$DESC" | tr '\r\n' '  ')" "$BASE" > "$R/results/$NAME.meta"
printf '%s' "$CMD" > "$R/jobs/$NAME.job"
if [ "$MAX" = 0 ]; then
  [ -f "$R/runner.alive" ] && [ $(( $(date +%s) - $(stat -c %Y "$R/runner.alive") )) -lt 15 ] \
    || echo "RUNNER CLOSED: ask the user to start tools\\runner\\start_runner.bat (job $NAME stays queued)"
  echo "queued $NAME"; exit 0
fi
exec bash "$R/wait.sh" "$NAME" --max "$MAX" --lines "$N"
