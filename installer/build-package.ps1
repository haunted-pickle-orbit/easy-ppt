# Called by windows/build.ps1 with an isolated staging folder and a complete portable application.
$InstallerRoot=Join-Path $Root 'installer'
$SetupArgs=$Common+@('/target:winexe','/r:System.IO.Compression.dll')
$Remove=Join-Path $Bundle '卸载昊好读.exe'
$Package=Join-Path $Stage 'program.zip'
$OutputName='昊好读-Windows安装版.exe'
$Setup=Join-Path $Stage $OutputName
& $Compiler @SetupArgs "/out:$Remove" "$InstallerRoot\Installation.cs" "$InstallerRoot\Uninstall.cs"
if($LASTEXITCODE) {throw '卸载程序编译失败'}
try {
    [IO.Compression.ZipFile]::CreateFromDirectory($Bundle,$Package,[IO.Compression.CompressionLevel]::Optimal,$false,[Text.Encoding]::UTF8)
} finally {
    # The uninstaller is not needed in the separate, portable ZIP.
    Remove-Item -LiteralPath $Remove
}
& $Compiler @SetupArgs "/resource:$Package,program.zip" "/out:$Setup" "$InstallerRoot\Installation.cs" "$InstallerRoot\Program.cs"
if($LASTEXITCODE) {throw '安装程序编译失败'}
Copy-Item -LiteralPath $Setup -Destination (Join-Path $OutputDir $OutputName) -Force
Get-FileHash -LiteralPath (Join-Path $OutputDir $OutputName) | Format-List Path,Hash
