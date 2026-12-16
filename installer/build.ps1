param(
    [string] $OutputDir = (Join-Path ([IO.Path]::GetTempPath()) 'Haodu-release')
)
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'Program.cs'
$html = Join-Path (Split-Path -Parent $PSScriptRoot) '昊好读.html'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
if (-not (Test-Path -LiteralPath $html -PathType Leaf)) { throw '请先在项目根目录运行 node build.mjs' }
if (-not (Test-Path -LiteralPath $csc -PathType Leaf)) { throw '未找到 Windows .NET Framework C# 编译器。' }
if ((Get-Item -LiteralPath $html).Length -gt 64MB) { throw '单文件课件工具超过 64 MB。' }
$OutputDir = [IO.Directory]::CreateDirectory($OutputDir).FullName
$output = Join-Path $OutputDir '昊好读-安装-v0.2.0.exe'
$temporary = Join-Path $OutputDir ([guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($temporary)
$icon = Join-Path $temporary 'Haodu.ico'
$staged = Join-Path $temporary 'HaoduSetup.exe'

function New-HaoduIcon([string]$Destination) {
    Add-Type -AssemblyName System.Drawing
    $bitmap = [Drawing.Bitmap]::new(96,96)
    $graphics = [Drawing.Graphics]::FromImage($bitmap)
    $ink = [Drawing.Pen]::new([Drawing.ColorTranslator]::FromHtml('#174a38'),5)
    $sun = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#e99b3d'))
    $paper = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml('#fffdf5'))
    $ray = [Drawing.Pen]::new($sun,4)
    try {
        $graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $graphics.Clear([Drawing.Color]::Transparent)
        $graphics.FillEllipse($paper,0,0,96,96)
        $graphics.FillEllipse($sun,33,22,30,30)
        $graphics.DrawLine($ray,48,11,48,17)
        $graphics.DrawLine($ray,28,17,33,22)
        $graphics.DrawLine($ray,68,17,63,22)
        $graphics.FillRectangle($paper,17,36,62,32)
        $ink.LineJoin = [Drawing.Drawing2D.LineJoin]::Round
        $graphics.DrawBezier($ink,19,34,29,34,41,38,48,45)
        $graphics.DrawBezier($ink,77,34,67,34,55,38,48,45)
        $graphics.DrawLine($ink,19,32,19,63)
        $graphics.DrawLine($ink,77,32,77,63)
        $graphics.DrawLine($ink,48,45,48,73)
        $graphics.DrawBezier($ink,19,61,29,61,40,65,48,73)
        $graphics.DrawBezier($ink,77,61,67,61,56,65,48,73)
        $graphics.DrawBezier($ink,15,69,27,69,38,74,48,80)
        $graphics.DrawBezier($ink,81,69,69,69,58,74,48,80)
        $png = [IO.MemoryStream]::new()
        $bitmap.Save($png,[Drawing.Imaging.ImageFormat]::Png)
        $writer = [IO.BinaryWriter]::new([IO.File]::Create($Destination))
        try {
            $writer.Write([byte[]](0,0,1,0,1,0,96,96,0,0,1,0,32,0))
            $writer.Write([int]$png.Length)
            $writer.Write([int]22)
            $writer.Write($png.ToArray())
        } finally { $writer.Dispose(); $png.Dispose() }
    } finally {
        $graphics.Dispose(); $bitmap.Dispose(); $ink.Dispose(); $ray.Dispose(); $sun.Dispose(); $paper.Dispose()
    }
}

try {
    New-HaoduIcon $icon
    $arguments = @(
        '/nologo','/target:winexe','/platform:anycpu','/codepage:65001','/optimize+','/debug-',
        '/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:Microsoft.CSharp.dll',
        "/resource:$html,app.html","/resource:$icon,app.ico","/win32icon:$icon","/out:$staged",$source
    )
    & $csc @arguments
    if ($LASTEXITCODE -ne 0) { throw '未能编译昊好读安装器。' }
    [IO.File]::Copy($staged,$output,$true)
    Get-FileHash -LiteralPath $output -Algorithm SHA256
} finally {
    foreach ($file in @($icon,$staged)) {
        if (Test-Path -LiteralPath $file -PathType Leaf) { Remove-Item -LiteralPath $file }
    }
    [IO.Directory]::Delete($temporary,$false)
}
