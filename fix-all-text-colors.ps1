Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Fixing ALL text colors across entire app" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Get all TSX files
$files = Get-ChildItem -Path "app","components" -Recurse -Filter "*.tsx" -ErrorAction SilentlyContinue

$count = 0
$totalFiles = $files.Count

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $content) { continue }
    
    $originalContent = $content
    
    # Replace ALL light text colors with dark slate-900
    $content = $content -replace 'text-slate-500', 'text-slate-900'
    $content = $content -replace 'text-slate-600', 'text-slate-900'
    $content = $content -replace 'text-slate-700', 'text-slate-900'
    $content = $content -replace 'text-gray-500', 'text-slate-900'
    $content = $content -replace 'text-gray-600', 'text-slate-900'
    $content = $content -replace 'text-gray-700', 'text-slate-900'
    
    # Fix white text on light backgrounds (common mistake)
    $content = $content -replace 'text-white([^-])', 'text-slate-900$1'
    
    # Ensure input/textarea text is dark
    $content = $content -replace 'className="([^"]*?)(bg-white[^"]*?)"', 'className="$1$2 text-slate-900"'
    $content = $content -replace 'className="([^"]*?)(bg-slate-[0-9]+[^"]*?)"', 'className="$1$2 text-slate-900"'
    
    # Fix Label components without explicit color
    $content = $content -replace '<Label>', '<Label className="text-slate-900">'
    $content = $content -replace '<Label ', '<Label className="text-slate-900" '
    
    # Fix CardDescription without explicit color
    $content = $content -replace '<CardDescription>', '<CardDescription className="text-slate-900">'
    $content = $content -replace '<CardDescription ', '<CardDescription className="text-slate-900" '
    
    # Fix common paragraph tags
    $content = $content -replace '<p className="text-sm">', '<p className="text-sm text-slate-900">'
    $content = $content -replace '<p className="text-xs">', '<p className="text-xs text-slate-900">'
    
    # Fix span elements that might not have color
    $content = $content -replace '<span className="text-sm">', '<span className="text-sm text-slate-900">'
    $content = $content -replace '<span className="text-xs">', '<span className="text-xs text-slate-900">'
    
    # Only write if content changed
    if ($content -ne $originalContent) {
        Set-Content $file.FullName $content -NoNewline
        $count++
        Write-Host "✓ Fixed: $($file.FullName)" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "COMPLETE!" -ForegroundColor Green
Write-Host "Fixed $count out of $totalFiles files" -ForegroundColor Yellow
Write-Host "All text should now be dark and readable" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan