$root = "C:\clinic"
$out  = Join-Path $root "project_dump_filtered.txt"
$exclude = 'node_modules|\.git|dist|build|__pycache__|\.next|coverage|vendor|target|\.venv|venv'
$binary  = '\.(png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|zip|exe|dll|pdf|lock|mp4|mp3|map|sqlite|db|jar|class)$'

Get-ChildItem -Path $root -Recurse -File |
  Where-Object {
    $_.FullName -notmatch $exclude -and
    $_.Name -notmatch $binary -and
    $_.Name -notmatch '^\.env' -and
    $_.Name -notin @('project_dump.txt','project_dump_filtered.txt','dump_filtered.ps1')
  } |
  ForEach-Object {
    "=== FILE: $($_.FullName) ==="
    Get-Content $_.FullName -ErrorAction SilentlyContinue
  } | Out-File $out -Encoding utf8