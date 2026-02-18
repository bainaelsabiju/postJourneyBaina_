$oldIPs = @('172.20.10.5', '192.168.112.170', '192.168.245.72', '192.168.8.135', '172.16.230.150')
$newIP = '172.20.10.5'

$files = Get-ChildItem -Recurse -Include *.js, *.jsx -Path "postJourneyMobile", "backend"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $changed = $false
    foreach ($oldIP in $oldIPs) {
        if ($content -match [regex]::Escape($oldIP)) {
            $content = $content -replace [regex]::Escape($oldIP), $newIP
            $changed = $true
        }
    }
    if ($changed) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Updated: $($file.FullName)"
    }
}
Write-Host "IP Update Done!"
