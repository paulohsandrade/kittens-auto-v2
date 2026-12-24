#!/bin/bash
# (LF line endings are required; see .gitattributes)
# usage: wait.sh NAME [NAME..] [--max SECONDS] [--lines N] -> waits (default 170 s) until all results are done, then
# prints each result's last lines (default 12). Prints "STILL RUNNING name" for unfinished ones (call again later).
R="$(cd "$(dirname "$0")" && pwd)"; MAX=170; L=12; N=()
while [ $# -gt 0 ]; do case "$1" in --max) MAX=$2; shift 2;; --lines) L=$2; shift 2;; *) N+=("$1"); shift;; esac; done
# Heartbeat: the runner touches runner.alive every ~1 s; older than 15 s = closed.
alive() { [ -f "$R/runner.alive" ] && [ $(( $(date +%s) - $(stat -c %Y "$R/runner.alive") )) -lt 15 ]; }
alive || { echo "RUNNER CLOSED: ask the user to start tools\\runner\\start_runner.bat (jobs stay queued)"; MAX=0; }
end=$((SECONDS + MAX))
while :; do
  left=0; for n in "${N[@]}"; do [ -f "$R/results/$n.txt.done" ] || left=1; done
  { [ $left = 0 ] || [ $SECONDS -ge $end ]; } && break; sleep 2
done
for n in "${N[@]}"; do
  if [ -f "$R/results/$n.txt.done" ]; then [ ${#N[@]} -gt 1 ] && echo "== $n"; grep -v '^\s*$' "$R/results/$n.txt" | tail -n "$L"
  else echo "STILL RUNNING $n (wait.sh $n)"; fi
done
