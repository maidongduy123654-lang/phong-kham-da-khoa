$root = "C:\clinic\backend\src"

function Convert-Relations {
    param([string]$content)

    # Tìm relations: [ ... ] (kể cả as any phía sau)
    $pattern = "relations\s*:\s*\[([^\]]*)\]\s*(as\s+any)?"
    $evaluator = {
        param($m)
        $inner = $m.Groups[1].Value

        # Tách các phần tử trong mảng, bỏ quote và khoảng trắng
        $items = $inner -split ',' | ForEach-Object {
            $_.Trim().Trim("'").Trim('"')
        } | Where-Object { $_ -ne '' }

        if ($items.Count -eq 0) { return $m.Value }

        # Xây object lồng nhau: 'visit.patient' -> visit: { patient: true }
        $tree = @{}
        foreach ($item in $items) {
            $parts = $item -split '\.'
            $node = $tree
            for ($i = 0; $i -lt $parts.Count; $i++) {
                $key = $parts[$i]
                if ($i -eq $parts.Count - 1) {
                    if (-not $node.ContainsKey($key)) { $node[$key] = $true }
                } else {
                    if (-not $node.ContainsKey($key) -or $node[$key] -isnot [hashtable]) {
                        $node[$key] = @{}
                    }
                    $node = $node[$key]
                }
            }
        }

        # Chuyển hashtable thành chuỗi object TS
        function To-TsObject($node) {
            $pairs = foreach ($k in $node.Keys) {
                $v = $node[$k]
                if ($v -is [hashtable]) {
                    "$k`: $(To-TsObject $v)"
                } else {
                    "$k`: true"
                }
            }
            "{ " + ($pairs -join ", ") + " }"
        }

        return "relations: " + (To-TsObject $tree)
    }

    return [regex]::Replace($content, $pattern, $evaluator)
}

$changed = 0
Get-ChildItem -Path $root -Recurse -File -Filter *.ts | ForEach-Object {
    $path = $_.FullName
    $original = Get-Content -Path $path -Raw -Encoding UTF8
    if ($original -match "relations\s*:\s*\[") {
        $updated = Convert-Relations -content $original
        if ($updated -ne $original) {
            Set-Content -Path $path -Value $updated -Encoding UTF8 -NoNewline
            Write-Host "FIXED: $path"
            $changed++
        }
    }
}

Write-Host "Done. Files changed: $changed"