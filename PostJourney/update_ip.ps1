$files = Get-ChildItem -Recurse -Include *.js, *.jsx -Path "postJourneyMobile", "backend"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    if ($content -match '192\.168\.245\.72') {
        $newContent = $content -replace '192\.168\.245\.72', '172.16.230.150'
        Set-Content -Path $file.FullName -Value $newContent -NoNewline
        Write-Host "Updated: $($file.FullName)"
    }
}
Write-Host "Done!"
