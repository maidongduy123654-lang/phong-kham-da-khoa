$root = "C:\clinic"
$out  = Join-Path $root "project_dump_code.txt"
$dirs = @("backend\src", "frontend\src")
$codeExt = '\.(ts|tsx|js|jsx|sql|yml|yaml|json|md)$'
$skipNames = @('package-lock.json','yarn.lock','pnpm-lock.yaml')

$files = foreach ($d in $dirs) {
    $path = Join-Path $root $d
    if (Test-Path $path) {
        Get-ChildItem -Path $path -Recurse -File |
            Where-Object {
                $_.Name -match $codeExt -and
                $_.Name -notin $skipNames
            }
    }
}

$files | ForEach-Object {
    "=== FILE: $($_.FullName.Substring($root.Length + 1)) ==="
    Get-Content $_.FullName -ErrorAction SilentlyContinue
} | Out-File $out -Encoding utf8

Write-Host "Done: $out"
Write-Host "Files: $($files.Count)"