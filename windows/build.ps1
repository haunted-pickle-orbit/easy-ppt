param(
    [string]$WorkDir = (Join-Path ([IO.Path]::GetTempPath()) 'Haodu-build'),
    [string]$OutputDir = (Join-Path ([IO.Path]::GetTempPath()) 'Haodu-release'),
    [switch]$PortableOnly
)
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem
. (Join-Path $PSScriptRoot 'icon.ps1')
$WinRoot=$PSScriptRoot
$Root=Split-Path -Parent $WinRoot
$Html=Join-Path $Root '昊好读.html'
if (-not (Test-Path -LiteralPath $Html -PathType Leaf)) {throw '请先在项目根目录执行 node build.mjs'}
$Compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
$WorkDir=[IO.Directory]::CreateDirectory($WorkDir).FullName
$OutputDir=[IO.Directory]::CreateDirectory($OutputDir).FullName
$Version='1.0.3537.50'
$SdkPackage=Join-Path $WorkDir "WebView2.$Version.nupkg"
$Bootstrap=Join-Path $WorkDir 'MicrosoftEdgeWebview2Setup.exe'
if (-not (Test-Path -LiteralPath $SdkPackage)) {
    Invoke-WebRequest -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$Version/microsoft.web.webview2.$Version.nupkg" -OutFile $SdkPackage -UseBasicParsing
}
if ((Get-FileHash -LiteralPath $SdkPackage).Hash -ne '5EA526BBD728ADDA0DA4D31219267E96460494A427E4894C4E09D9F320F4B9AA') {
    throw 'WebView2 SDK 校验失败，请检查 NuGet 下载文件。'
}
if (-not (Test-Path -LiteralPath $Bootstrap)) {
    Invoke-WebRequest -Uri 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $Bootstrap -UseBasicParsing
}
$BootstrapHash=(Get-FileHash -LiteralPath $Bootstrap).Hash
if ($BootstrapHash -ne 'AA0D34BC63AE42C4F6164C2EE6ECFDF573004A2D073234EF23394A8D8ADA2577') {
    $Signature=Get-AuthenticodeSignature -LiteralPath $Bootstrap
    if ($Signature.Status -ne 'Valid' -or $Signature.SignerCertificate.Subject -notmatch '^CN=Microsoft Corporation,') {
        throw '无法核验微软运行环境安装助手的数字签名。'
    }
}
# Never build in the repository. A fresh staging folder prevents packaging extra developer files.
$Stage=[IO.Directory]::CreateDirectory((Join-Path $WorkDir ([guid]::NewGuid().ToString('N')))).FullName
$Sdk=Join-Path $Stage 'sdk'
[IO.Compression.ZipFile]::ExtractToDirectory($SdkPackage,$Sdk)
$Bundle=[IO.Directory]::CreateDirectory((Join-Path $Stage '昊好读')).FullName
$Ico=Join-Path $Stage 'Haodu.ico'
$HashFile=Join-Path $Stage 'Runtime.sha256'
New-HaoduIcon $Ico
[IO.File]::WriteAllText($HashFile,$BootstrapHash)
$Core=Join-Path $Bundle 'Microsoft.Web.WebView2.Core.dll'
$Forms=Join-Path $Bundle 'Microsoft.Web.WebView2.WinForms.dll'
Copy-Item -LiteralPath "$Sdk\lib\net462\Microsoft.Web.WebView2.Core.dll" -Destination $Core
Copy-Item -LiteralPath "$Sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll" -Destination $Forms
Copy-Item -LiteralPath $Bootstrap -Destination $Bundle
foreach ($Arch in @('x86','x64','arm64')) {
    $Dir=[IO.Directory]::CreateDirectory((Join-Path $Bundle $Arch)).FullName
    Copy-Item -LiteralPath "$Sdk\runtimes\win-$Arch\native\WebView2Loader.dll" -Destination $Dir
}
foreach ($Doc in @('LICENSE.txt','NOTICE.txt')) {
    Copy-Item -LiteralPath "$Sdk\$Doc" -Destination "$Bundle\WebView2-$Doc"
}
Copy-Item -LiteralPath "$WinRoot\使用说明.txt" -Destination $Bundle
$Common=@('/nologo','/platform:anycpu','/codepage:65001','/optimize+','/debug-',
    '/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:Microsoft.CSharp.dll',"/win32icon:$Ico")
$AppArgs=$Common+@('/target:winexe',"/win32manifest:$WinRoot\Desktop.manifest","/r:$Core","/r:$Forms",
    '/r:System.Web.Extensions.dll',"/resource:$Html,app.html","/resource:$HashFile,runtime.sha256",
    "/out:$Bundle\昊好读.exe","$WinRoot\Desktop.cs")
& $Compiler @AppArgs
if ($LASTEXITCODE) {throw '桌面应用编译失败'}
if (-not $PortableOnly) { . (Join-Path $Root 'installer\build-package.ps1') }
$ZipName='昊好读-电脑免安装版.zip'
$ZipFile=Join-Path $Stage $ZipName
[IO.Compression.ZipFile]::CreateFromDirectory($Bundle,$ZipFile,[IO.Compression.CompressionLevel]::Optimal,$true,[Text.Encoding]::UTF8)
Copy-Item -LiteralPath $ZipFile -Destination (Join-Path $OutputDir $ZipName) -Force
Write-Output "程序目录 $Bundle"
Get-FileHash -LiteralPath (Join-Path $OutputDir $ZipName) | Format-List Path,Hash
