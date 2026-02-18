$oldIP = "172.20.10.5"
$newIP = "172.20.10.5"
$rootPath = "c:\Users\baina\OneDrive\Desktop\postJourney_doctor\PostJourney"

Write-Host "Replacing $oldIP with $newIP in $rootPath..."

# Get all files excluding node_modules, .git, .expo
$files = Get-ChildItem -Path $rootPath -Recurse -File -Exclude "node_modules", ".git", ".expo"

foreach ($file in $files) {
    try {
        $content = [System.IO.File]::ReadAllText($file.FullName)
        if ($content.Contains($oldIP)) {
            Write-Host "Updating: $($file.FullName)"
            $newContent = $content.Replace($oldIP, $newIP)
            [System.IO.File]::WriteAllText($file.FullName, $newContent)
        }
    } catch {
        Write-Host "Error processing $($file.FullName): $($_.Exception.Message)"
    }
}

Write-Host "Complete!"
