# Kittens Auto v2 job runner (pattern copied from the Stuck in Time runner, 2026-12-04).
# Watches tools\runner\jobs\ for *.job files written by Claude and runs them from the repo root, up to $maxParallel
# at once (harness jobs already use all CPU threads inside). Output -> tools\runner\results\<name>.txt, then a
# <name>.txt.done marker. Only `python tools/harness/<script>.py ...` is accepted. No shell is involved: Python is
# started directly on tools\harness\job.py, which reads the job file and splits it like bash, so JSON and quotes
# survive. Heartbeat file runner.alive lets run.sh/wait.sh say "RUNNER CLOSED". Close this window to stop.

$ErrorActionPreference = 'Continue'
$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

$here    = $PSScriptRoot
$root    = Split-Path -Parent (Split-Path -Parent $here)
$jobs    = Join-Path $here 'jobs'
$done    = Join-Path $jobs 'done'
$results = Join-Path $here 'results'
$alive   = Join-Path $here 'runner.alive'
New-Item -ItemType Directory -Force -Path $jobs, $done, $results | Out-Null
Set-Location $root
# Interpreter chosen by setup.bat (a Python that has Playwright); falls back to "python".
$pyFile = Join-Path $here 'python.txt'
$pyExe = if (Test-Path $pyFile) { (Get-Content $pyFile -Raw).Trim() } else { 'python' }
$maxParallel = 1

function Test-Allowed([string]$cmd) {
    if ($cmd -match '[\r\n]') { return $false }
    return $cmd -match '^python tools/harness/[A-Za-z0-9_]+\.py( |$)'
}

# ---- Display (2026-12-10 v2): colored lines from tools\harness\progress.py (--start/--final/--live/--batch), a live
# block at the bottom (one line per running job + a queue line) redrawn in place every ~3 s, permanent lines above it.
# If the output is not a console, the live block falls back to printing changed lines every 30 s.
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$canLive = $false
try { if (-not [Console]::IsOutputRedirected) { $null = $Host.UI.RawUI.CursorPosition; $canLive = $true } } catch {}
$liveTop = 0; $liveN = 0; $liveCache = @(); $liveAt = [DateTime]::MinValue; $liveLastTxt = ''; $liveLastAt = [DateTime]::MinValue
$doneCount = 0; $durs = New-Object System.Collections.ArrayList; $batch = $null; $wasBusy = $false

function Get-Width { try { return [Math]::Max(40, $Host.UI.RawUI.WindowSize.Width - 1) } catch { return 119 } }
function Invoke-Prog([string[]]$a) {
    try { return @(& $pyExe tools/harness/progress.py @a --width (Get-Width) 2>$null | Where-Object { $_ -ne $null -and $_ -ne '' }) } catch { return @() }
}
function Write-Segs([string]$line, [int]$pad = 0) {
    $p = $line -split "`t"; $n = 0
    if ($p.Count -lt 2) { $p = @('Gray', $line) }
    for ($i = 0; $i + 1 -lt $p.Count; $i += 2) {
        $c = $p[$i]; $t = $p[$i + 1]
        try { Write-Host -NoNewline -ForegroundColor $c $t } catch { Write-Host -NoNewline $t }
        $n += $t.Length
    }
    if ($pad -gt $n) { Write-Host -NoNewline (' ' * ($pad - $n)) }
    Write-Host ''
}
function Set-Cursor([int]$y) { $Host.UI.RawUI.CursorPosition = New-Object System.Management.Automation.Host.Coordinates 0, ([Math]::Max(0, $y)) }
function Clear-Live {
    if (-not $canLive -or $script:liveN -eq 0) { return }
    try { $w = Get-Width; Set-Cursor $script:liveTop; for ($i = 0; $i -lt $script:liveN; $i++) { Write-Host (' ' * $w) }; Set-Cursor $script:liveTop } catch {}
    $script:liveN = 0
}
function Show-Live($lines) {
    $script:liveCache = @($lines)
    if (-not $canLive) {   # fallback: print when changed, at most every 30 s
        $txt = ($lines | ForEach-Object { ($_ -split "`t" | Select-Object -Index (1..99 | Where-Object { $_ % 2 })) -join '' }) -join "`n"
        if ($txt -and $txt -ne $script:liveLastTxt -and ((Get-Date) - $script:liveLastAt).TotalSeconds -ge 30) {
            foreach ($l in $lines) { Write-Host -NoNewline "[$(Get-Date -Format HH:mm:ss)] "; Write-Segs $l }
            $script:liveLastTxt = $txt; $script:liveLastAt = Get-Date
        }
        return
    }
    try {
        $w = Get-Width; $old = $script:liveN
        if ($old -gt 0) { Set-Cursor $script:liveTop }
        foreach ($l in $lines) { Write-Segs $l $w }
        for ($i = $lines.Count; $i -lt $old; $i++) { Write-Host (' ' * $w) }
        $y = $Host.UI.RawUI.CursorPosition.Y - [Math]::Max($lines.Count, $old)
        Set-Cursor ($y + $lines.Count)
        $script:liveTop = $y; $script:liveN = $lines.Count
    } catch { $script:canLive = $false }
}
function Write-Perm($lines) {   # permanent lines (timestamp on the first), above the live block
    Clear-Live
    $first = $true
    foreach ($l in $lines) {
        if ($first) { Write-Host -NoNewline -ForegroundColor DarkGray "[$(Get-Date -Format HH:mm:ss)] "; $first = $false }
        else { Write-Host -NoNewline '           ' }
        Write-Segs $l
    }
    if ($script:liveCache.Count -gt 0) { Show-Live $script:liveCache }
}
function Update-Live {
    $now = [DateTimeOffset]::Now.ToUnixTimeSeconds()
    $runArg = (@($running | ForEach-Object { "$($_.Name):$($now - [int]$_.Sw.Elapsed.TotalSeconds)" }) -join ',')
    $waitN = @(Get-ChildItem -Path $jobs -Filter '*.job' -File -ErrorAction SilentlyContinue).Count
    $doneN = $script:doneCount; $d = $script:durs
    if ($script:batch) {
        $b = $script:batch; $runB = @($running | Where-Object { $b.Names -contains $_.Name }).Count
        $doneN = [Math]::Min($b.Done, $b.Names.Count); $waitN = [Math]::Max(0, $b.Names.Count - $doneN - $runB)
        if ($b.Durs.Count -gt 0) { $d = $b.Durs }
    }
    $avg = if ($d.Count -gt 0) { [Math]::Round((($d | Measure-Object -Average).Average), 0) } else { 0 }
    $lines = Invoke-Prog @('--live', '--running', $runArg, '--waiting', "$waitN", '--done', "$doneN", '--avg', "$avg", '--par', "$maxParallel")
    Show-Live $lines
    try { $Host.UI.RawUI.WindowTitle = "Runner: running $($running.Count), waiting $waitN, done $doneN" } catch {}
}

function Finish($r) {
    $code = $r.Proc.ExitCode
    $secs = [math]::Round($r.Sw.Elapsed.TotalSeconds, 1)
    foreach ($f in @("$($r.Out).out", "$($r.Out).err")) {
        if (Test-Path -LiteralPath $f) { Get-Content -LiteralPath $f -Encoding utf8 | Add-Content -LiteralPath $r.Out -Encoding utf8; Remove-Item -LiteralPath $f }
    }
    "[runner] exit $code, finished in $secs s" | Add-Content -LiteralPath $r.Out -Encoding utf8
    New-Item -ItemType File -Force -Path "$($r.Out).done" | Out-Null
    $script:doneCount++; [void]$script:durs.Add($secs)
    $lines = Invoke-Prog @('--final', $r.Name, '--exit', "$code", '--secs', "$secs")
    if ($lines.Count -eq 0) { $lines = @("Gray`t$($r.Name) done (exit $code, $secs s)") }
    Write-Perm $lines
    $b = $script:batch
    if ($b -and ($b.Names -contains $r.Name)) {
        $b.Done++; [void]$b.Durs.Add($secs); if ($code -ne 0) { $b.Fail++ }
        if ($b.Done -ge $b.Names.Count) {
            $t = [int]((Get-Date) - $b.Start).TotalSeconds; $c = if ($b.Fail) { 'Red' } else { 'Green' }
            Write-Perm @("Cyan`t== batch done: `t$c`t$($b.Names.Count) jobs in $([int]($t / 60))m$('{0:d2}' -f ($t % 60))s ($($b.Names.Count - $b.Fail) ok, $($b.Fail) failed)")
            $script:batch = $null
        }
    }
}

Write-Host "Kittens Auto v2 simulation runner"
Write-Host "Repo:   $root"
Write-Host "Jobs:   $jobs  (up to $maxParallel at once)"
Write-Host "Python: $pyExe"
Write-Host "Leave this window open while Claude runs simulations. Close it to stop (running jobs stop too)."
Write-Host ""

$running = @()
while ($true) {
    (Get-Date).ToString('s') | Set-Content -LiteralPath $alive -Encoding ascii
    foreach ($r in @($running)) { if ($r.Proc.HasExited) { $running = @($running | Where-Object { $_ -ne $r }); Finish $r; $liveAt = [DateTime]::MinValue } }
    # Batch headers (batch.sh): print once; the queue line then counts this batch's jobs.
    foreach ($bf in @(Get-ChildItem -Path $jobs -Filter '*.batch' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime)) {
        $bl = @(Get-Content -LiteralPath $bf.FullName -Encoding utf8)
        $names = if ($bl.Count -gt 1) { @($bl[1] -split '\s+' | Where-Object { $_ }) } else { @() }
        Write-Perm (Invoke-Prog @('--batch', $bf.FullName))
        Move-Item -LiteralPath $bf.FullName -Destination (Join-Path $done $bf.Name) -Force
        if ($names.Count -gt 0) { $batch = @{ Names = $names; Start = Get-Date; Done = 0; Fail = 0; Durs = (New-Object System.Collections.ArrayList) } }
    }

    if ($running.Count -lt $maxParallel) {
        $pending = Get-ChildItem -Path $jobs -Filter '*.job' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime
        foreach ($job in $pending) {
            if ($running.Count -ge $maxParallel) { break }
            $name = $job.BaseName
            $out  = Join-Path $results "$name.txt"
            $cmd  = (Get-Content -LiteralPath $job.FullName -Raw).Trim()
            $dest = Join-Path $done $job.Name
            Move-Item -LiteralPath $job.FullName -Destination $dest -Force
            Remove-Item -LiteralPath "$out.done" -ErrorAction SilentlyContinue
            if (-not (Test-Allowed $cmd)) {
                "REJECTED (only 'python tools/harness/<script>.py ...' is allowed): $cmd" | Set-Content -LiteralPath $out -Encoding utf8
                New-Item -ItemType File -Force -Path "$out.done" | Out-Null
                Write-Perm @("Red`t$name REJECTED (only 'python tools/harness/<script>.py ...' is allowed)")
                continue
            }
            "COMMAND: $cmd" | Set-Content -LiteralPath $out -Encoding utf8
            $p = Start-Process -FilePath $pyExe -ArgumentList @('tools/harness/job.py', "`"$dest`"") `
                 -WorkingDirectory $root -NoNewWindow -PassThru `
                 -RedirectStandardOutput "$out.out" -RedirectStandardError "$out.err"
            $null = $p.Handle   # keeps ExitCode readable after the process ends
            $running += [pscustomobject]@{ Name = $name; Out = $out; Proc = $p; Sw = [Diagnostics.Stopwatch]::StartNew() }
            $sl = Invoke-Prog @('--start', $name, '--slot', "$($running.Count)/$maxParallel")
            if ($sl.Count -eq 0) { $sl = @("White`t$name ($($running.Count)/$maxParallel): $cmd") }
            Write-Perm $sl
            $liveAt = [DateTime]::MinValue
        }
    }
    if ($running.Count -gt 0) {
        $wasBusy = $true
        if (((Get-Date) - $liveAt).TotalSeconds -ge 3) { $liveAt = Get-Date; Update-Live }
    } elseif ($wasBusy) {   # queue empty: drop the live block, one closing line
        $wasBusy = $false; Clear-Live; $liveCache = @(); $liveLastTxt = ''
        Write-Perm @("DarkGray`tqueue empty (done $doneCount since the runner started)")
        try { $Host.UI.RawUI.WindowTitle = 'Kittens Auto v2 simulation runner' } catch {}
    }
    Start-Sleep -Milliseconds 1000
}
