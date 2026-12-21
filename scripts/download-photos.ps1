param([string[]]$Only = @(), [switch]$Force)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$dest = Join-Path $root 'public/images'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$map = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'photo-sources.json') | ConvertFrom-Json
$credits = @()
foreach ($entry in $map.PSObject.Properties) {
  $id = $entry.Name
  if ($Only.Count -gt 0 -and $id -notin $Only) { continue }
  $name = ([string]$entry.Value).Replace(' ','_')
  $target = Join-Path $dest "$id.jpg"
  if ((Test-Path $target) -and !$Force) { continue }
  $md5 = [System.Security.Cryptography.MD5]::Create()
  $hash = ([BitConverter]::ToString($md5.ComputeHash([Text.Encoding]::UTF8.GetBytes($name)))).Replace('-','').ToLowerInvariant()
  $escaped = [uri]::EscapeDataString($name)
  $size = if ($id -eq 'hero') { 1280 } else { 960 }
  $url = "https://thumb.wikimedia.org/wikipedia/commons/thumb/$($hash.Substring(0,1))/$($hash.Substring(0,2))/$escaped/${size}px-$escaped"
  $temp = Join-Path $env:TEMP "egy-photo-$id"
  try {
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $temp -TimeoutSec 45
    $source = [System.Drawing.Image]::FromFile($temp)
    $max = if ($id -eq 'hero') { 1800 } else { 1000 }
    $scale = [Math]::Min(1.0, $max / [double][Math]::Max($source.Width,$source.Height))
    $w = [int]($source.Width * $scale); $h = [int]($source.Height * $scale)
    $bitmap = New-Object System.Drawing.Bitmap $w,$h
    $g = [System.Drawing.Graphics]::FromImage($bitmap)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.DrawImage($source,0,0,$w,$h)
    $encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
    $parameters = New-Object System.Drawing.Imaging.EncoderParameters 1
    $parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality),([long]85)
    $bitmap.Save($target,$encoder,$parameters)
    $g.Dispose(); $bitmap.Dispose(); $source.Dispose(); $parameters.Dispose()
    Write-Host "OK $id $w x $h"
  } catch { Write-Host "FAILED $id $name : $($_.Exception.Message.Substring(0,[Math]::Min(120,$_.Exception.Message.Length)))" }
  finally { if (Test-Path $temp) { Remove-Item -LiteralPath $temp -Force } }
  Start-Sleep -Milliseconds 700
}
