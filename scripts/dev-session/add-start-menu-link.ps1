# One-time per machine: adds "CCW Start Dev" to the Start menu. It runs pnpm dev-session in the repo root.
# Run it with pnpm add-dev-session-link, which always starts it in the repo root.
$ErrorActionPreference = "Stop"

$shell = New-Object -ComObject WScript.Shell
$lnkPath = Join-Path ([Environment]::GetFolderPath("Programs")) "CCW Start Dev.lnk"
$lnk = $shell.CreateShortcut($lnkPath)
# conhost.exe, the classic console, hosts the hidden launcher.
# Without it, Windows Terminal takes over as the default terminal and shows the launcher as a tab in an open window.
$pwsh = (Get-Command pwsh).Source
$lnk.TargetPath = "$env:SystemRoot\System32\conhost.exe"
$lnk.Arguments = "`"$pwsh`" -NoLogo -WindowStyle Hidden -Command pnpm dev-session"
$lnk.WorkingDirectory = (Get-Location).Path
# conhost.exe shows a generic icon, so the icon comes from Windows PowerShell.
$lnk.IconLocation = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe,0"
# 7 starts the window minimized, so the hidden window doesn't flash.
$lnk.WindowStyle = 7
$lnk.Save()
Write-Host "Start menu link: $lnkPath"
