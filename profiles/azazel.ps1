# [SS][tdoc-10167] PowerShell AZAZEL command profile and tab completion.
$AzazelRoot = $env:AZAZEL_ROOT
if (-not $AzazelRoot) { $AzazelRoot = Split-Path -Parent $PSScriptRoot }
function azazel { node (Join-Path $AzazelRoot "terminal\azazel-cli.mjs") @args }
Register-ArgumentCompleter -CommandName azazel -ScriptBlock {
 param($commandName,$parameterName,$wordToComplete,$commandAst,$fakeBoundParameters)
 "help","status","library","polyglot","sync","sentinel","azazel","nexus","gaia","ai" | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object { [System.Management.Automation.CompletionResult]::new($_,$_, "Command", $_) }
}
