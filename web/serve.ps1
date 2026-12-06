# Tiny local web server for testing Care Companion: http://localhost:8080
# Also answers the login requests (/api/...) using the same accounts file as the desktop app.
param([int]$Port = 8080)
$root = $PSScriptRoot
$usersFile = Join-Path (Split-Path $root -Parent) 'data\users.json'
. (Join-Path (Split-Path $root -Parent) 'desktop\users-api.ps1')
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
            '.webmanifest'='application/manifest+json'; '.svg'='image/svg+xml'; '.png'='image/png'; '.json'='application/json' }
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Care Companion running at http://localhost:$Port  (Ctrl+C to stop)"
while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
        if (Invoke-CareUsersApi $ctx $usersFile "http://localhost:$Port") { continue }
        $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
        if ($path -eq '') { $path = 'index.html' }
        $file = [IO.Path]::GetFullPath((Join-Path $root $path))
        if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf) -and $file -notlike '*.ps1') {
            $bytes = [IO.File]::ReadAllBytes($file)
            $ext = [IO.Path]::GetExtension($file)
            $ctx.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { 'application/octet-stream' }
            $ctx.Response.Headers.Add('Cache-Control', 'no-cache')
            $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $ctx.Response.StatusCode = 404
        }
    } catch {
        try { $ctx.Response.StatusCode = 500 } catch { }
    } finally {
        try { $ctx.Response.Close() } catch { }
    }
}
