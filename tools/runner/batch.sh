#!/bin/bash
# (LF line endings are required; see .gitattributes)
# usage: batch.sh "what is tested and why" [NAME1 NAME2 ...]  -- call BEFORE queueing the jobs with run.sh.
# The runner window prints one header line for the batch; with job names, its queue line counts this batch
# (running/waiting/done + ETA for the whole batch) and prints "batch done: N jobs in ..." at the end.
R="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$R/jobs"
T=$(printf '%s' "$1" | tr '\r\n' '  '); shift
printf '%s\n%s\n' "$T" "$*" > "$R/jobs/batch-$(date +%s)-$$.batch"
echo "batch header queued ($# jobs)"
