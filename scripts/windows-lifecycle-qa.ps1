<#
.SYNOPSIS
  CP109 Windows installer lifecycle QA: silent install -> launch + loopback
  health -> backup/restore smoke -> upgrade reinstall -> data persistence ->
  silent uninstall -> app removed, data preserved.
.DESCRIPTION
  Used by .github/workflows/valora-windows-installer.yml and runnable on the
  owner's PC against a downloaded VALORA-Setup-*.exe. Synthetic data only.
  WARNING: installs to %LOCALAPPDATA%\VALORA and uses the real
  %LOCALAPPDATA%\VALORA-data (by design - that is what is being proven).
  Existing data is preserved; only this script's marker file is removed.
  The server is stopped before upgrade/uninstall; only node.exe processes
  running from the install dir are killed.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\windows-lifecycle-qa.ps1 -InstallerPath .\VALORA-Setup-0.99.139.exe
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$InstallerPath,
  [int]$Port = 3217
)
$ErrorActionPreference = 'Stop'
$AppDir  = Join-Path $env:LOCALAPPDATA 'VALORA'
$DataDir = Join-Path $env:LOCALAPPDATA 'VALORA-data'
$Marker  = Join-Path $DataDir 'cp109-persistence-marker.txt'
$Backup  = Join-Path $env:TEMP ("valora-data-backup-" + [guid]::NewGuid().ToString('N'))
$script:Checks = 0

function Assert([bool]$Cond, [string]$Name) {
  if (-not $Cond) { throw "FAIL: $Name" }
  $script:Checks++; Write-Host "PASS: $Name"
}
function Stop-Valora {
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.ExecutablePath -like "$AppDir\*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 500
}
function Invoke-Silent([string]$Exe, [string]$What) {
  $p = Start-Process $Exe -ArgumentList '/VERYSILENT','/SUPPRESSMSGBOXES','/NORESTART' -Wait -PassThru
  Assert ($p.ExitCode -eq 0) "$What exit code 0 (got $($p.ExitCode))"
}
function Start-AndCheckHealth([string]$What) {
  $env:VALORA_PORT = "$Port"; $env:VALORA_NO_BROWSER = '1'
  # No -Wait: Start-Process -Wait also waits for descendant processes, and the
  # detached Node server is supposed to keep running. Poll health instead.
  $p = Start-Process 'cmd.exe' -ArgumentList '/c', "`"$AppDir\launch-valora.cmd`"" -PassThru -NoNewWindow
  $h = $null
  for ($i = 0; $i -lt 60 -and -not $h; $i++) {
    try { $h = Invoke-RestMethod "http://127.0.0.1:$Port/api/v1/health" -TimeoutSec 2 }
    catch { Start-Sleep -Milliseconds 500 }
  }
  Assert ($null -ne $h) "$What health endpoint responds"
  if (-not $p.HasExited) { $p.WaitForExit(5000) | Out-Null }
  Assert ($p.HasExited -and $p.ExitCode -eq 0) "$What launcher exit code 0"
  Assert ($h.storage -eq 'json-single-process') "$What health storage=json-single-process"
  Assert ($h.mode -eq 'SIMULATION_ONLY') "$What health mode=SIMULATION_ONLY"
  # Loopback-only: the listening socket must not be on a wildcard address.
  $listen = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  Assert ($listen -and -not ($listen.LocalAddress -contains '0.0.0.0') -and -not ($listen.LocalAddress -contains '::')) "$What binds loopback only"
}

if (-not (Test-Path $InstallerPath)) { throw "Installer not found: $InstallerPath" }
$InstallerPath = (Resolve-Path $InstallerPath).Path
try {
  # 1. Clean silent install (per-user, no admin).
  Stop-Valora
  Invoke-Silent $InstallerPath 'silent install'
  Assert (Test-Path "$AppDir\app\server.js") 'standalone server installed'
  Assert (Test-Path "$AppDir\runtime\node.exe") 'bundled Node installed'
  Assert (Test-Path "$AppDir\launch-valora.cmd") 'launcher generated'
  Assert (Test-Path "$DataDir\secrets") 'data/secrets dir created outside app dir'
  $acl = (icacls "$DataDir\secrets") -join "`n"
  Assert ($acl -match [regex]::Escape($env:USERNAME)) 'secrets ACL grants current user (icacls)'

  # 2. Launch + health, then plant persistence marker.
  Start-AndCheckHealth 'first launch'
  Assert (Test-Path "$DataDir\demo-state.json") 'JSON state created in data dir'
  Stop-Valora
  $markerText = "cp109-$([guid]::NewGuid().ToString('N'))"
  Set-Content -Path $Marker -Value $markerText -NoNewline

  # 3. Backup/restore smoke (data-dir copy, the documented eval-tier backup).
  Copy-Item $DataDir $Backup -Recurse
  Remove-Item $Marker -Force
  Copy-Item (Join-Path $Backup 'cp109-persistence-marker.txt') $Marker
  Assert ((Get-Content $Marker -Raw) -eq $markerText) 'backup/restore smoke restores marker'

  # 4. Upgrade: reinstall same installer over the top; data must survive.
  Invoke-Silent $InstallerPath 'upgrade reinstall'
  Assert ((Get-Content $Marker -Raw) -eq $markerText) 'marker survives upgrade'
  Start-AndCheckHealth 'post-upgrade launch'
  Stop-Valora

  # 5. Silent uninstall: app removed, data preserved prompt-free.
  $unins = Join-Path $AppDir 'unins000.exe'
  Assert (Test-Path $unins) 'uninstaller present'
  Invoke-Silent $unins 'silent uninstall'
  # Inno's uninstaller re-execs from %TEMP%; poll until removal completes.
  for ($i = 0; $i -lt 60 -and (Test-Path "$AppDir\app\server.js"); $i++) { Start-Sleep -Milliseconds 500 }
  Assert (-not (Test-Path "$AppDir\app\server.js")) 'app removed by uninstall'
  Assert ((Get-Content $Marker -Raw) -eq $markerText) 'data preserved after uninstall'
  Assert (Test-Path "$DataDir\demo-state.json") 'state preserved after uninstall'

  Write-Host "CP109 lifecycle QA: $($script:Checks)/$($script:Checks) PASS"
} finally {
  Stop-Valora
  Remove-Item $Marker -Force -ErrorAction SilentlyContinue
  Remove-Item $Backup -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item Env:VALORA_PORT, Env:VALORA_NO_BROWSER -ErrorAction SilentlyContinue
}
