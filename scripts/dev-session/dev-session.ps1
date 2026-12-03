# Opens one Windows Terminal window with two tabs in the repo root: pnpm watch, then pnpm ccw. Then opens WebStorm with ws.
# Run it with pnpm dev-session, which always starts it in the repo root.
$ErrorActionPreference = "Stop"

$repo = (Get-Location).Path
$dist = Join-Path $repo "dist"
New-Item -ItemType Directory -Force $dist | Out-Null

# A name of its own for this run, so wt opens a new window even when an earlier one is still open.
$window = "ccw-dev-" + (Get-Date -Format "HHmmss")

# Watches dist/ before pnpm watch starts, so its first build can't be missed.
$watcher = New-Object System.IO.FileSystemWatcher $dist
$watcher.IncludeSubdirectories = $true

wt -w $window new-tab -p PowerShell --title watch -d $repo pwsh -NoLogo -NoExit -Command "pnpm watch"

# pnpm ccw refuses to start without pnpm watch, and would serve a stale page before its first build.
# The first build empties dist/ and then writes it, so the first file written means the build is done.
$written = [System.IO.WatcherChangeTypes]::Created -bor [System.IO.WatcherChangeTypes]::Changed
$result = $watcher.WaitForChanged($written, 120000)
$watcher.Dispose()
if ($result.TimedOut) { throw "pnpm watch wrote nothing to dist/ within 120 s." }

wt -w $window new-tab -p PowerShell --title ccw -d $repo pwsh -NoLogo -NoExit -Command "pnpm ccw"

# WebStorm opens last, so the focus moves only from the terminal to the browser to WebStorm.
Push-Location $repo
ws
Pop-Location
