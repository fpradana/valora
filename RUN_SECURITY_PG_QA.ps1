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
 npm.cmd run qa:security:pg
 if ($LASTEXITCODE -ne 0) { throw 'Security QA gagal atau terblokir. Periksa QA_SECURITY_RESULTS\<run>\SUMMARY.json.' }
} finally {
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
 Remove-Item Env:VALORA_PG_QA_ADMIN_URL,Env:VALORA_PG_QA_CONFIRM -ErrorAction SilentlyContinue
 Remove-Variable plain,secret -ErrorAction SilentlyContinue
}
