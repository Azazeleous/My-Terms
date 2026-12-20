# [SS][tdoc-10166] Windows source synchronization; fast-forward only, local changes preserved.
param([string]$Profile = "windows")
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Vendor = Join-Path $Root "vendor"
$AE = "C:\NEXUS"
New-Item -ItemType Directory -Force -Path $Vendor,"$AE\bin","$AE\autonomous","$AE\logs","$AE\downloads","$AE\system","$AE\docs","$AE\tmp","$AE\cloud\NexusDrive" | Out-Null
if (Get-Command gh -ErrorAction SilentlyContinue) { gh auth setup-git | Out-Null }
$Manifest = Get-Content (Join-Path $Root "library\source-manifest.json") -Raw | ConvertFrom-Json
$Map = Get-Content (Join-Path $Root "library\device-sources.json") -Raw | ConvertFrom-Json
$Wanted = @($Map.profiles.$Profile)
foreach ($Source in $Manifest.sources) {
  if ($Source.tier -ne "core" -and $Source.repo -notin $Wanted) { continue }
  $Name = ($Source.repo -split "/")[-1]
  $Dest = Join-Path $Vendor $Name
  if (Test-Path (Join-Path $Dest ".git")) {
    $Dirty = git -C $Dest status --porcelain
    if ($Dirty) { Write-Warning "Preserving local edits: $Dest"; continue }
    git -C $Dest fetch --prune origin $Source.branch
    git -C $Dest merge --ff-only ("origin/" + $Source.branch)
  } else {
    git clone --filter=blob:none --depth 1 --branch $Source.branch ("https://github.com/" + $Source.repo + ".git") $Dest
  }
  $Link = Join-Path "$AE\cloud\NexusDrive" $Name
  if (-not (Test-Path $Link)) { New-Item -ItemType Junction -Path $Link -Target $Dest | Out-Null }
  Write-Host "[PULL/LINK] $($Source.repo)"
}
python (Join-Path $Root "scripts\build-library-index.py")
