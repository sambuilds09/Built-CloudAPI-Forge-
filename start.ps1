$root = $PSScriptRoot
$port = 9100
Write-Host "CloudAPI Forge: http://localhost:$port" -ForegroundColor Cyan
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) { & $node.Source "$root\server.mjs"; exit $LASTEXITCODE }
$python = Get-Command python -ErrorAction SilentlyContinue
if ($python) { & $python.Source -m http.server $port -d $root; exit $LASTEXITCODE }
$py = Get-Command py -ErrorAction SilentlyContinue
if ($py) { & $py.Source -3 -m http.server $port -d $root; exit $LASTEXITCODE }
Write-Host "Node.js or Python was not found." -ForegroundColor Red
exit 1
