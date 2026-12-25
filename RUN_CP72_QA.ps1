param([ValidateSet('full','json','postgresql','rbac-security')][string]$Mode='full')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$id=[Guid]::NewGuid().ToString('N')
$env:VALORA_QA_RUN_ID=$id
$bundle=Join-Path $PSScriptRoot "QA_CP72_RESULTS\$id"
$code=1
try {
 if (!(Get-Command node -ErrorAction SilentlyContinue)) { throw 'Install Node.js 22.9+.' }
 node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=9?0:1)"
 if ($LASTEXITCODE -ne 0) { throw 'Install Node.js 22.9+.' }
 if (!(Test-Path 'node_modules\next\package.json') -or !(Test-Path 'node_modules\pg\package.json') -or !(Test-Path 'node_modules\@playwright\test\package.json') -or !(Test-Path 'node_modules\typescript\package.json')) { npm.cmd ci; if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed.' } }
 if ($Mode -ne 'json') {
  $port=Read-Host 'Port PostgreSQL lokal (Enter = 5432)'; if (!$port) {$port='5432'}
  if ($port -notmatch '^\d{1,5}$' -or [int]$port -lt 1 -or [int]$port -gt 65535) {throw 'Invalid port'}
  $user=Read-Host 'User maintenance (Enter = postgres)'; if (!$user) {$user='postgres'}
  $secret=Read-Host 'Password PostgreSQL lokal' -AsSecureString
  $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
  try {$plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr);$env:VALORA_PG_QA_ADMIN_URL='postgresql://'+[Uri]::EscapeDataString($user)+':'+[Uri]::EscapeDataString($plain)+'@127.0.0.1:'+$port+'/postgres'} finally {[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);Remove-Variable plain,secret -ErrorAction SilentlyContinue}
  $env:VALORA_PG_QA_CONFIRM='CREATE_DISPOSABLE_LOCAL_DATABASE'
 }
 node scripts/qa-consolidated72.mjs $Mode
 $code=$LASTEXITCODE
} catch {Write-Host 'CP72 runner gagal atau terblokir.'} finally {
 Remove-Item Env:VALORA_QA_RUN_ID,Env:VALORA_PG_QA_ADMIN_URL,Env:VALORA_PG_QA_CONFIRM -ErrorAction SilentlyContinue
 if (Test-Path (Join-Path $bundle 'CP72_SUMMARY.json')) {try {Compress-Archive -Path (Join-Path $bundle '*') -DestinationPath "$bundle.zip";Write-Host "Evidence ZIP: $bundle.zip"} catch {$code=1;Write-Host "ZIP gagal. Gunakan folder: $bundle"}}
 Write-Host 'Periksa evidence sebelum upload. Jangan sertakan password, .env, atau database asli.'
}
exit $code
