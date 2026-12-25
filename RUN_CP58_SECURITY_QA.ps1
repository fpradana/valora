# Runs existing strict PostgreSQL security suite; packages only its sanitized report.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$id = [Guid]::NewGuid().ToString('N')
$bundle = Join-Path $PSScriptRoot "QA_CP58_SECURITY_RESULTS\$id"
New-Item -ItemType Directory -Path $bundle -Force | Out-Null
$exitCode = 1
$matched = 0
$env:VALORA_SECURITY_RUN_ID = $id
try {
    if (!(Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js belum terpasang.' }
    if (!(Test-Path 'node_modules\next\package.json') -or !(Test-Path 'node_modules\pg\package.json') -or !(Test-Path 'node_modules\@playwright\test\package.json') -or !(Test-Path 'node_modules\typescript\package.json')) {
        npm.cmd ci
        if ($LASTEXITCODE -ne 0) { throw 'Dependency gagal dipasang.' }
    }
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\RUN_SECURITY_PG_QA.ps1"
    $exitCode = $LASTEXITCODE
} catch { Write-Host 'Security runner gagal atau terblokir.'; $exitCode = 1 }
finally {
    Remove-Item Env:VALORA_SECURITY_RUN_ID -ErrorAction SilentlyContinue
    try {
        $reports = @()
        if (Test-Path 'QA_SECURITY_RESULTS') {
            foreach ($folder in Get-ChildItem -LiteralPath 'QA_SECURITY_RESULTS' -Directory) {
                $file = Join-Path $folder.FullName 'SUMMARY.json'
                if (!(Test-Path -LiteralPath $file -PathType Leaf)) { continue }
                $data = Get-Content -LiteralPath $file -Raw | ConvertFrom-Json
                if ($data.run_id -eq $id) { $reports += $file }
            }
        }
        $matched = $reports.Count
        if ($matched -ne 1) { throw 'Missing or ambiguous security report for this run.' }
        $data = Get-Content -LiteralPath $reports[0] -Raw | ConvertFrom-Json
        Copy-Item -LiteralPath $reports[0] -Destination (Join-Path $bundle 'SECURITY_SUMMARY.json')
        if ($data.status -ne 'SECURITY_QA_PASS') { $exitCode = 1 }
    } catch { $exitCode = 1; Write-Host 'Security evidence tidak lengkap.' }
    $summary = [ordered]@{checkpoint=58;run_id=$id;mode='DISPOSABLE_PG_SECURITY_ONLY';matched_reports=$matched;exit_code=$exitCode;formal_uat='NOT_RUN';release_accepted=$false}
    $summary | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $bundle 'CP58_SUMMARY.json') -Encoding UTF8
    try { Compress-Archive -Path (Join-Path $bundle '*') -DestinationPath "$bundle.zip" -ErrorAction Stop; Write-Host "Evidence ZIP: $bundle.zip" } catch { $exitCode=1; $summary.exit_code=1; $summary | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $bundle 'CP58_SUMMARY.json') -Encoding UTF8; Write-Host 'ZIP gagal; gunakan folder evidence.' }
}
exit $exitCode
