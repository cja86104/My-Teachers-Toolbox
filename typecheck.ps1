# ============================================================================
# typecheck.ps1
# Runs TypeScript type-checking on the current project.
# Project-agnostic — works for MTT, UnderFire, Kirra, Founders Helm, etc.
#
# USAGE (from any project root):
#   .\scripts\typecheck.ps1
#
# WHAT IT DOES:
#   1. Verifies you're in a TypeScript project (package.json + tsconfig.json)
#   2. Runs `npx tsc --noEmit` using the project's installed TypeScript
#   3. Groups errors by file with counts, so you can see where to focus
#   4. Prints full compiler output for drill-down
#   5. Exits 0 on clean, 1 on errors (suitable for CI / pre-commit hooks)
#
# WHY NOT JUST `npm run typecheck`?
#   You can also add this to package.json:
#       "scripts": { "typecheck": "tsc --noEmit" }
#   Both work. This script adds a per-file summary on top, which is nicer
#   when you're staring at 50+ errors and need to triage.
# ============================================================================

$ErrorActionPreference = 'Stop'

# ----------------------------------------------------------------------------
# Pre-flight checks
# ----------------------------------------------------------------------------
Write-Host ''
Write-Host '===============================================================' -ForegroundColor Cyan
Write-Host 'TypeScript type check' -ForegroundColor Cyan
Write-Host '===============================================================' -ForegroundColor Cyan

if (-not (Test-Path 'package.json')) {
  Write-Host "ERROR: package.json not found. Run this from a project root." -ForegroundColor Red
  exit 1
}

if (-not (Test-Path 'tsconfig.json')) {
  Write-Host "ERROR: tsconfig.json not found. This is not a TypeScript project." -ForegroundColor Red
  exit 1
}

$pkg = Get-Content 'package.json' -Raw | ConvertFrom-Json
$projectName = if ($pkg.name) { $pkg.name } else { '(unnamed)' }

Write-Host ("Project: {0}" -f $projectName) -ForegroundColor Gray
Write-Host "Running: npx tsc --noEmit" -ForegroundColor Gray
Write-Host ''

# ----------------------------------------------------------------------------
# Run tsc and capture output
# ----------------------------------------------------------------------------
$startTime = Get-Date

# Capture both stdout and stderr into a single variable.
# 2>&1 merges the streams so we can scan all error lines together.
$output = (& npx tsc --noEmit 2>&1) | Out-String
$exitCode = $LASTEXITCODE

$elapsed = ((Get-Date) - $startTime).TotalSeconds
$elapsedStr = '{0:N1}' -f $elapsed

# ----------------------------------------------------------------------------
# Clean run
# ----------------------------------------------------------------------------
if ($exitCode -eq 0) {
  Write-Host '===============================================================' -ForegroundColor Green
  Write-Host "CLEAN — no type errors" -ForegroundColor Green
  Write-Host '===============================================================' -ForegroundColor Green
  Write-Host ("Completed in {0}s" -f $elapsedStr) -ForegroundColor Gray
  Write-Host ''
  exit 0
}

# ----------------------------------------------------------------------------
# Parse errors — tsc output format:
#   path/to/file.ts(lineNum,col): error TSxxxx: Message here
# ----------------------------------------------------------------------------
$errorPattern = '^(.+?)\((\d+),(\d+)\):\s+error\s+(TS\d+):\s+(.+)$'
$errorLines = $output -split "`r?`n" | Where-Object { $_ -match $errorPattern }
$errorCount = $errorLines.Count

# Group errors by file
$fileGroups = @{}
foreach ($line in $errorLines) {
  if ($line -match $errorPattern) {
    $file = $matches[1]
    if (-not $fileGroups.ContainsKey($file)) {
      $fileGroups[$file] = 0
    }
    $fileGroups[$file]++
  }
}

$fileCount = $fileGroups.Count

# ----------------------------------------------------------------------------
# Print summary
# ----------------------------------------------------------------------------
$errorWord = if ($errorCount -eq 1) { 'error' } else { 'errors' }
$fileWord = if ($fileCount -eq 1) { 'file' } else { 'files' }

Write-Host '===============================================================' -ForegroundColor Red
Write-Host ("FAILED — {0} type {1} across {2} {3}" -f $errorCount, $errorWord, $fileCount, $fileWord) -ForegroundColor Red
Write-Host '===============================================================' -ForegroundColor Red
Write-Host ''

# Per-file summary, sorted by error count (worst first)
if ($fileCount -gt 0) {
  Write-Host 'Errors by file (worst first):' -ForegroundColor Yellow
  $sorted = $fileGroups.GetEnumerator() | Sort-Object -Property Value -Descending
  foreach ($entry in $sorted) {
    $count = $entry.Value
    $file = $entry.Key
    $countStr = '{0,4}' -f $count
    Write-Host ("  {0}  {1}" -f $countStr, $file) -ForegroundColor White
  }
  Write-Host ''
}

# ----------------------------------------------------------------------------
# Full compiler output (scroll up to see details)
# ----------------------------------------------------------------------------
Write-Host 'Full compiler output:' -ForegroundColor Yellow
Write-Host '---------------------------------------------------------------' -ForegroundColor DarkGray
Write-Host $output
Write-Host '---------------------------------------------------------------' -ForegroundColor DarkGray
Write-Host ''

Write-Host ("Completed in {0}s" -f $elapsedStr) -ForegroundColor Gray
Write-Host ''

exit 1
