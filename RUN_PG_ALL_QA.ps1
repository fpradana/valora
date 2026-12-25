param([string]$RunId='')
if ($RunId -and $RunId -notmatch '^[a-f0-9]{32}$') { throw 'Invalid QA run ID' }
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path 'node_modules\pg\package.json')) { throw 'Jalankan npm.cmd install dahulu.' }
$port = Read-Host 'Port PostgreSQL lokal (Enter = 5432)'
if (-not $port) { $port = '5432' }
if ($port -notmatch '^\d{1,5}$' -or [int]$port -lt 1 -or [int]$port -gt 65535) { throw 'Port invalid' }
$user = Read-Host 'User maintenance (Enter = postgres)'
if (-not $user) { $user = 'postgres' }
$secret = Read-Host 'Password PostgreSQL maintenance' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
 $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 $env:VALORA_PG_QA_ADMIN_URL = 'postgresql://' + [Uri]::EscapeDataString($user) + ':' + [Uri]::EscapeDataString($plain) + '@127.0.0.1:' + $port + '/postgres'
 $env:VALORA_PG_QA_CONFIRM = 'CREATE_DISPOSABLE_LOCAL_DATABASE'
 $env:VALORA_QA_RUN_ID = if ($RunId) { $RunId } else { [Guid]::NewGuid().ToString('N') }
 npm.cmd run qa:pg
 $integration = $LASTEXITCODE
 npm.cmd run qa:pg:app
 $app = $LASTEXITCODE
 if ($integration -ne 0 -or $app -ne 0) {
   Write-Host "Integration runner exit: $integration | Full-stack/scale runner exit: $app"
   Write-Host 'Periksa SUMMARY.json terbaru di QA_PG_RESULTS, QA_PG_APP_RESULTS dan QA_RESULTS (storage postgresql).'
   throw 'Ada QA FAIL/BLOCKED. Periksa laporan, jangan dianggap lulus.'
 }
 # Match this invocation only, never the latest unrelated report.
 function Get-RunFolder($base, $storage = '') {
   $matches = @(Get-ChildItem -LiteralPath $base -Directory | Where-Object {
     $f = Join-Path $_.FullName 'SUMMARY.json'
     if (!(Test-Path -LiteralPath $f)) { return $false }
     $info = Get-Content -LiteralPath $f -Raw | ConvertFrom-Json
     ($info.run_id -eq $env:VALORA_QA_RUN_ID) -and (!$storage -or $info.storage -eq $storage)
   })
   if ($matches.Count -ne 1) { throw "Missing or ambiguous report for $base" }
   return $matches[0].FullName
 }
 $appDir = Get-RunFolder 'QA_RESULTS' 'postgresql'
 $pgDir = Get-RunFolder 'QA_PG_RESULTS'
 $scaleDir = Get-RunFolder 'QA_PG_APP_RESULTS'
 npm.cmd run qa:release -- "$appDir" "$pgDir" "$scaleDir"
 if ($LASTEXITCODE -ne 0) { throw 'Release evidence gate failed. Do not treat as passed.' }
} finally {
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
 Remove-Item Env:VALORA_PG_QA_ADMIN_URL,Env:VALORA_PG_QA_CONFIRM,Env:VALORA_QA_RUN_ID -ErrorAction SilentlyContinue
 Remove-Variable plain,secret -ErrorAction SilentlyContinue
}
