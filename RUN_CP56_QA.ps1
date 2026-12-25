param([switch]$PostgreSQL, [switch]$PreflightOnly, [switch]$PostgreSQLOnly)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$id = [Guid]::NewGuid().ToString('N')
$bundle = Join-Path $PSScriptRoot "QA_CP56_RESULTS\$id"
New-Item -ItemType Directory -Path $bundle -Force | Out-Null
$stages = [ordered]@{ dependencies='NOT_RUN'; preflight='NOT_RUN'; json='NOT_RUN'; postgresql='NOT_RUN'; evidence='NOT_RUN' }
$exitCode = 1
function Run-Step([string]$Name, [scriptblock]$Command) {
    Write-Host "=== $Name ==="
    $stages[$Name] = 'RUNNING'
    & $Command
    $code = $LASTEXITCODE
    $stages[$Name] = if ($code -eq 0) {'PASS'} else {'FAIL'}
    return ($code -eq 0)
}
function Copy-RunEvidence([string]$Base, [string]$Storage='') {
    $matched = 0
    if (!(Test-Path $Base)) { return $matched }
    foreach ($folder in Get-ChildItem -LiteralPath $Base -Directory) {
        $summary = Join-Path $folder.FullName 'SUMMARY.json'
        if (!(Test-Path $summary)) { continue }
        $info = Get-Content -LiteralPath $summary -Raw | ConvertFrom-Json
        if ($info.run_id -ne $id -or ($Storage -and $info.storage -ne $Storage)) { continue }
        $matched++
        $dest = Join-Path $bundle (Join-Path $Base $folder.Name)
        New-Item -ItemType Directory -Path $dest -Force | Out-Null
        # Only known synthetic evidence. No private state, environment, dependencies or backups.
        foreach ($name in @('SUMMARY.json','QA_REPORT.md','candidate-source.json','unit-tests.log','build.log','typescript.log','browser-results.json','browser-progress.jsonl','browser.log','rich-browser.log','performance.log','seed.log','rich-seed.log','rich-integrity.log','rich-browser-results.json','rbac-browser-results.json','rbac-browser.log','permission-before-replay.json','permission-after-replay.json','postgres.log','pg-scale.log','pg-standard-migrate.log','pg-rich-migrate.log','pg-standard-integrity.log','pg-rich-integrity.log','pg-performance.log','server.log','runner-error.log')) {
            $source = Join-Path $folder.FullName $name
            if (Test-Path $source -PathType Leaf) {
                $body = Get-Content -LiteralPath $source -Raw
                $body = $body -replace '(?i)postgres(?:ql)?://[^\s"''<>]+','[REDACTED_DATABASE_URL]'
                Set-Content -LiteralPath (Join-Path $dest $name) -Value $body -Encoding UTF8
            }
        }
        foreach ($name in @('screenshots','rich-screenshots','rbac-screenshots')) {
            $source = Join-Path $folder.FullName $name
            if (Test-Path $source -PathType Container) { Copy-Item -LiteralPath $source -Destination $dest -Recurse }
        }
    }
    return $matched
}
try {
    if ($PostgreSQLOnly -and ($PreflightOnly -or $PostgreSQL)) { throw 'Gunakan salah satu mode: -PostgreSQLOnly, -PostgreSQL, atau -PreflightOnly.' }
    if (!(Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js belum terpasang.' }
    node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=9?0:1)"
    if ($LASTEXITCODE -ne 0) { throw 'Gunakan Node.js 22.9 atau versi lebih baru.' }
    $env:VALORA_QA_RUN_ID = $id
    $preflight = Join-Path $bundle 'preflight'
    if (!(Run-Step 'preflight' { node scripts/qa-preflight9969.mjs $preflight | Out-Host })) { throw 'Preflight gagal. Lihat bundle evidence.' }
    if (!$PreflightOnly) {
        if (!(Test-Path 'node_modules\next\package.json') -or !(Test-Path 'node_modules\@playwright\test\package.json') -or !(Test-Path 'node_modules\pg\package.json') -or !(Test-Path 'node_modules\typescript\package.json')) {
            if (!(Run-Step 'dependencies' { npm.cmd ci | Out-Host })) { throw 'Dependency gagal diinstal.' }
        } else { $stages.dependencies = 'PRESENT' }
        $jsonOk = $true
        if (!$PostgreSQLOnly) { $jsonOk = Run-Step 'json' { npm.cmd run qa | Out-Host } }
        $pgOk = $true
        if ($PostgreSQL -or $PostgreSQLOnly) { $pgOk = Run-Step 'postgresql' { powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\RUN_PG_ALL_QA.ps1" -RunId $id | Out-Host } }
        if (!$jsonOk -or !$pgOk) { throw 'Ada stage QA gagal atau blocked.' }
    }
    $exitCode = 0
} catch {
    Write-Host $_.Exception.Message
} finally {
    try {
        $jsonCount = Copy-RunEvidence 'QA_RESULTS' 'json'
        if ($stages.json -eq 'PASS' -and $jsonCount -ne 1) { throw 'Missing or ambiguous JSON evidence for this run' }
        if ($PostgreSQL -or $PostgreSQLOnly) {
            $pgApp = Copy-RunEvidence 'QA_RESULTS' 'postgresql'
            $pg = Copy-RunEvidence 'QA_PG_RESULTS'
            $pgScale = Copy-RunEvidence 'QA_PG_APP_RESULTS'
            if ($stages.postgresql -eq 'PASS' -and ($pgApp -ne 1 -or $pg -ne 1 -or $pgScale -ne 1)) { throw 'Missing or ambiguous PostgreSQL evidence for this run' }
        }
        $stages.evidence='PASS'
    } catch { $stages.evidence='FAIL'; $exitCode=1; Write-Host $_.Exception.Message }
    foreach ($key in @($stages.Keys)) { if ($stages[$key] -eq 'RUNNING') { $stages[$key]='BLOCKED'; $exitCode=1 } }
    $summary = [ordered]@{checkpoint=56;run_id=$id;mode='SYNTHETIC_QA_ONLY';requested_suite=$(if ($PreflightOnly) {'PREFLIGHT'} elseif ($PostgreSQLOnly) {'POSTGRESQL_ONLY'} elseif ($PostgreSQL) {'JSON_AND_POSTGRESQL'} else {'JSON_ONLY'});stages=$stages;exit_code=$exitCode;formal_uat='NOT_RUN';release_accepted=$false}
    $summary | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $bundle 'CP56_SUMMARY.json') -Encoding UTF8
    Remove-Item Env:VALORA_QA_RUN_ID -ErrorAction SilentlyContinue
    try { Compress-Archive -Path (Join-Path $bundle '*') -DestinationPath "$bundle.zip" -ErrorAction Stop; Write-Host "Evidence ZIP: $bundle.zip" } catch { Write-Host "ZIP gagal dibuat. Folder evidence: $bundle"; $exitCode=1; $summary.exit_code=1; $summary.stages.evidence='FAIL'; $summary | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $bundle 'CP56_SUMMARY.json') -Encoding UTF8 }
    Write-Host 'Periksa isi evidence sebelum upload. Jangan upload password, .env, data asli atau backup.'
}
exit $exitCode
