# The Dreamshift (formerly Taskdesk) desktop app in one line, on Windows (PowerShell; the download page shows it):
#
#   irm https://dreamshift.dev/app.ps1 | iex
#   $env:TASKDESK_CHANNEL='beta'; irm https://dreamshift.dev/app.ps1 | iex
#
# Downloads DreamshiftSetup.exe (stable: the release `desktop`; beta: the build the pointer release `desktop-beta`
# names) and runs it; the installer puts the app in your user folder and opens it. Safe to run again: it updates.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  $repo = 'https://github.com/dreamshiftdev/dreamshift/releases'
  $channel = if ($env:TASKDESK_CHANNEL) { $env:TASKDESK_CHANNEL } else { 'stable' }
  $tag = 'desktop'
  if ($channel -eq 'beta') {
    $r = Invoke-RestMethod -UseBasicParsing 'https://api.github.com/repos/dreamshiftdev/dreamshift/releases/tags/desktop-beta'
    if ($r.body -match '(desktop-v[0-9][0-9.]*)') { $tag = $Matches[1] }
    else { throw 'taskdesk: the beta build is not reachable right now; try again later or use stable' }
  } elseif ($channel -ne 'stable') { throw "taskdesk: unknown channel '$channel' (stable or beta)" }
  $file = Join-Path $env:TEMP 'DreamshiftSetup.exe'
  Write-Host "taskdesk: downloading DreamshiftSetup.exe ($channel)"
  Invoke-WebRequest -UseBasicParsing "$repo/download/$tag/DreamshiftSetup.exe" -OutFile $file
  Start-Process -FilePath $file
  Write-Host 'taskdesk: the installer is running; Taskdesk opens when it is done'
}
