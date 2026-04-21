# ============================================================================
# regen-types.ps1
# Regenerates MTT's Supabase TypeScript types from the live database schema.
#
# USAGE (from the MTT repo root):
#   .\regen-types.ps1
#
# WHAT IT DOES:
#   1. Verifies you are in the MTT repo (checks package.json name)
#   2. Backs up the current lib/types/database.ts to .bak
#   3. Runs the Supabase CLI types generator against the MTT project
#   4. Validates the new file is well-formed and contains MTT tables
#   5. If anything looks wrong, restores the backup automatically
#
# REQUIREMENTS:
#   - Supabase CLI installed (`npm i -g supabase` or via `npx`)
#   - You must be logged in: `supabase login` (one-time)
#
# PROJECT ID is hard-coded below to prevent copy/paste errors.
# Kirra's ID (znfoftmeggrkpxxvtqey) must NEVER go here.
# ============================================================================

$ErrorActionPreference = 'Stop'

# ----------------------------------------------------------------------------
# Configuration — locked to MTT
# ----------------------------------------------------------------------------
$ProjectId = 'uywejfzwkgghleutwuqq'   # My Teachers Toolbox
$ExpectedPackageName = 'my-teachers-toolbox'
$TypesPath = 'lib/types/database.ts'
$BackupPath = "$TypesPath.bak"

# Tables we expect to find in a valid MTT types file.
# If the regen accidentally pulls a different project's schema, this check catches it.
$ExpectedTables = @(
  'profiles',
  'lesson_plans',
  'curriculum_documents',
  'classroom_inventory'
)

# ----------------------------------------------------------------------------
# Pre-flight: confirm we are in the right repo
# ----------------------------------------------------------------------------
Write-Host ''
Write-Host '===============================================================' -ForegroundColor Cyan
Write-Host 'MTT Supabase types regeneration' -ForegroundColor Cyan
Write-Host '===============================================================' -ForegroundColor Cyan

if (-not (Test-Path 'package.json')) {
  Write-Host "ERROR: package.json not found. Run this from the MTT repo root." -ForegroundColor Red
  exit 1
}

$pkg = Get-Content 'package.json' -Raw | ConvertFrom-Json
if ($pkg.name -ne $ExpectedPackageName) {
  Write-Host "ERROR: package.json name is '$($pkg.name)', expected '$ExpectedPackageName'." -ForegroundColor Red
  Write-Host "You're running this from the wrong repo. Aborting." -ForegroundColor Red
  exit 1
}

Write-Host "Repo verified: $($pkg.name)" -ForegroundColor Green

# ----------------------------------------------------------------------------
# Back up the current types file
# ----------------------------------------------------------------------------
if (Test-Path $TypesPath) {
  Copy-Item -Path $TypesPath -Destination $BackupPath -Force
  $backupSize = (Get-Item $BackupPath).Length
  Write-Host "Backed up existing types to $BackupPath ($backupSize bytes)" -ForegroundColor Green
} else {
  Write-Host "No existing $TypesPath found — will create fresh" -ForegroundColor Yellow
}

# ----------------------------------------------------------------------------
# Run the regen
# ----------------------------------------------------------------------------
Write-Host ''
Write-Host "Regenerating types from project: $ProjectId ..." -ForegroundColor Cyan

# Ensure parent directory exists
$typesDir = Split-Path $TypesPath -Parent
if (-not (Test-Path $typesDir)) {
  New-Item -ItemType Directory -Path $typesDir -Force | Out-Null
}

# Run to a temp file first so a partial/failed run cannot corrupt the real file
$tempFile = "$TypesPath.tmp"

try {
  npx supabase gen types typescript --project-id $ProjectId > $tempFile
  if ($LASTEXITCODE -ne 0) {
    throw "Supabase CLI exited with code $LASTEXITCODE"
  }
} catch {
  Write-Host "ERROR: types generation failed — $_" -ForegroundColor Red
  if (Test-Path $tempFile) { Remove-Item $tempFile -Force }
  if (Test-Path $BackupPath) {
    Write-Host "Your existing $TypesPath was NOT modified." -ForegroundColor Yellow
  }
  exit 1
}

# ----------------------------------------------------------------------------
# Validate the generated file
# ----------------------------------------------------------------------------
$newSize = (Get-Item $tempFile).Length
Write-Host "Generated $tempFile ($newSize bytes)" -ForegroundColor Green

if ($newSize -lt 1000) {
  Write-Host "ERROR: generated file is suspiciously small ($newSize bytes)." -ForegroundColor Red
  Write-Host "Likely an auth issue or the CLI printed an error. Check the file contents." -ForegroundColor Red
  Remove-Item $tempFile -Force
  exit 1
}

$content = Get-Content $tempFile -Raw

# Must contain the Database export
if ($content -notmatch 'export type Database') {
  Write-Host "ERROR: generated file does not contain 'export type Database'." -ForegroundColor Red
  Remove-Item $tempFile -Force
  exit 1
}

# Must contain the MTT tables we expect
$missingTables = @()
foreach ($table in $ExpectedTables) {
  if ($content -notmatch "\b$table\s*:\s*\{") {
    $missingTables += $table
  }
}
if ($missingTables.Count -gt 0) {
  Write-Host "ERROR: generated types are missing expected MTT tables:" -ForegroundColor Red
  foreach ($t in $missingTables) { Write-Host "  - $t" -ForegroundColor Red }
  Write-Host "This usually means the wrong project was queried." -ForegroundColor Red
  Remove-Item $tempFile -Force
  exit 1
}

# Must NOT contain Kirra-specific tables (guard against the wrong project sneaking in)
$kirraSignals = @('companion_dna', 'companion_interests', 'memory_access_log')
foreach ($kt in $kirraSignals) {
  if ($content -match "\b$kt\s*:\s*\{") {
    Write-Host "ERROR: generated types contain Kirra table '$kt'. Wrong project!" -ForegroundColor Red
    Remove-Item $tempFile -Force
    exit 1
  }
}

# ----------------------------------------------------------------------------
# Promote temp → real file
# ----------------------------------------------------------------------------
Move-Item -Path $tempFile -Destination $TypesPath -Force

Write-Host ''
Write-Host '===============================================================' -ForegroundColor Green
Write-Host "SUCCESS" -ForegroundColor Green
Write-Host '===============================================================' -ForegroundColor Green
Write-Host "  $TypesPath updated ($newSize bytes)"
Write-Host "  Backup kept at $BackupPath"
Write-Host ''
Write-Host 'Next steps:' -ForegroundColor Cyan
Write-Host '  1. Remove-Item .next -Recurse -Force   (clear Next.js cache)'
Write-Host '  2. npm run typecheck                   (verify clean)'
Write-Host '  3. npm run build                       (full build)'
Write-Host '  4. git add lib/types/database.ts && git commit -m "chore: regen Supabase types"'
Write-Host ''
