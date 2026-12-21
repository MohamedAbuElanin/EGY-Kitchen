param([string[]]$Only = @())
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$map = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'pexels-sources.json') | ConvertFrom-Json
foreach ($entry in $map.PSObject.Properties) {
  if ($Only.Count -gt 0 -and $entry.Name -notin $Only) { continue }
  $id = $entry.Value.id
  $width = if ($entry.Name -eq 'hero') { 2200 } else { 1000 }
  $url = "https://images.pexels.com/photos/$id/pexels-photo-$id.jpeg?auto=compress&cs=tinysrgb&w=$width"
  $target = Join-Path $root "public/images/$($entry.Name).jpg"
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $target -TimeoutSec 45
  Write-Host "Downloaded $($entry.Name)"
}
