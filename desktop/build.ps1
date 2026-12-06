# Builds CareCompanion.exe using the C# compiler that ships with Windows.
# Run from VS Code's terminal:  powershell -ExecutionPolicy Bypass -File desktop\build.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$web = Join-Path $root 'web'
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $csc)) { throw "C# compiler not found at $csc (.NET Framework 4 is required)." }

# 1. Make app.ico (16-256 px PNG images) from the web app icon.
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile((Join-Path $web 'icon-512.png'))
$sizes = 16, 32, 48, 256
$pngs = foreach ($s in $sizes) {
    $bmp = New-Object System.Drawing.Bitmap $s, $s
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'
    $g.DrawImage($src, 0, 0, $s, $s)
    $ms = New-Object System.IO.MemoryStream
    $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
    , $ms.ToArray()
}
$src.Dispose()
$ico = New-Object System.IO.MemoryStream
$w = New-Object System.IO.BinaryWriter $ico
$w.Write([uint16]0); $w.Write([uint16]1); $w.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
    $s = $sizes[$i]; $b = if ($s -ge 256) { 0 } else { $s }
    $w.Write([byte]$b); $w.Write([byte]$b); $w.Write([byte]0); $w.Write([byte]0)
    $w.Write([uint16]1); $w.Write([uint16]32)
    $w.Write([uint32]$pngs[$i].Length); $w.Write([uint32]$offset)
    $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Flush()
$icoPath = Join-Path $PSScriptRoot 'app.ico'
[System.IO.File]::WriteAllBytes($icoPath, $ico.ToArray())

# 2. Embed every web file and compile.
$resources = Get-ChildItem $web -File | Where-Object { $_.Extension -ne '.ps1' } |
    ForEach-Object { "/resource:$($_.FullName),web/$($_.Name)" }
$out = Join-Path $root 'CareCompanion.exe'
& $csc /nologo /target:winexe /optimize+ /platform:anycpu "/out:$out" "/win32icon:$icoPath" `
    /reference:System.Management.dll /reference:System.Windows.Forms.dll `
    $resources (Join-Path $PSScriptRoot 'CareCompanion.cs')
if ($LASTEXITCODE -ne 0) { throw "Compile failed." }
"Built $out ({0:N0} KB)" -f ((Get-Item $out).Length / 1KB)
