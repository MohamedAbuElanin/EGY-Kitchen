param([string[]]$Only = @())
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$map = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'photo-sources.json') | ConvertFrom-Json
$creditsPath = Join-Path $root 'photo-credits.json'
$credits = if ($Only.Count -gt 0 -and (Test-Path $creditsPath)) {
  @(Get-Content -Raw -Encoding UTF8 $creditsPath | ConvertFrom-Json | Where-Object { $_.id -notin $Only })
} else { @() }
foreach ($entry in $map.PSObject.Properties) {
  if ($entry.Name -eq 'hero') { continue }
  if ($Only.Count -gt 0 -and $entry.Name -notin $Only) { continue }
  $name = ([string]$entry.Value).Replace(' ','_')
  $url = 'https://commons.wikimedia.org/wiki/File:' + [uri]::EscapeDataString($name)
  try {
    $html = (Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 25).Content
    $author = [regex]::Match($html,'id="fileinfotpl(?:&#95;|_)aut"[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>','Singleline').Groups[1].Value
    $author = [regex]::Replace($author,'<style[^>]*>.*?</style>','', 'Singleline')
    $author = [System.Net.WebUtility]::HtmlDecode(([regex]::Replace($author,'<[^>]+>',''))).Trim()
    if ($author.Length -gt 150) { $author = ($author -split '[\r\n]')[0].Trim() }
    $licenses = @([regex]::Matches($html,'class="licensetpl(?:&#95;|_)short"[^>]*>(.*?)</span>','Singleline') | ForEach-Object { $_.Groups[1].Value.Trim() })
    $license = ($licenses | Where-Object { $_ -match '^CC (BY|0)' } | Select-Object -First 1)
    if (!$license) { $license = $licenses | Select-Object -First 1 }
    $licenseUrl = [regex]::Match($html,'<link rel="license" href="([^"]+)"').Groups[1].Value
    if (!$license) { $license = if ($html -match 'public domain') {'Public domain'} else {'See source license'} }
    if (!$author) { $author = 'See source for attribution' }
    $credits += [pscustomobject]@{id=$entry.Name; file=$name; author=$author; license=$license; licenseUrl=$licenseUrl; url=$url}
    Write-Host "OK $($entry.Name)"
  } catch { Write-Host "FAILED $($entry.Name)" }
  Start-Sleep -Milliseconds 700
}
$credits | ConvertTo-Json -Depth 5 | Set-Content -Encoding UTF8 (Join-Path $root 'photo-credits.json')
