param([int]$Port = 4173)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCommand) {
  $editionNode = $nodeCommand.Source
} else {
  $runtimeRoot = Join-Path $env:LOCALAPPDATA 'OpenAI/Codex/runtimes/cua_node'
  $editionNode = Get-ChildItem -LiteralPath $runtimeRoot -Filter node.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $editionNode) { throw 'Install Node.js 20 or later, then run npm run build and npm start.' }
if (-not (Test-Path -LiteralPath 'dist/editions/winter2026/index.html')) {
  & $editionNode scripts/build.js
  if ($LASTEXITCODE -ne 0) { throw 'The build failed.' }
}
$env:PORT = $Port
& $editionNode scripts/serve.js
