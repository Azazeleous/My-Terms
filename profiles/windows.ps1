# [SS][tdoc-10165] AZAZEL Windows / PowerShell profile
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$env:AZAZEL_ROOT = $Root
$env:AZAZEL_DEVICE_PROFILE = "windows"
$env:AZAZEL_SYNC_TIER = "device"
$AE = "C:\NEXUS"
$env:PATH = "$AE\bin;$AE\autonomous;$env:PATH"
function azazel { node (Join-Path $Root "terminal\azazel-cli.mjs") @args }
New-Item -ItemType Directory -Force -Path "$AE\bin","$AE\autonomous","$AE\logs","$AE\downloads","$AE\system","$AE\docs","$AE\tmp","$AE\cloud\NexusDrive" | Out-Null
& "$Root\scripts\sync-sources.ps1" -Profile windows
npm --prefix $Root install
npm --prefix $Root start
