# Compatible entry point for developers who built earlier installers here.
param(
    [string]$OutputDir = (Join-Path ([IO.Path]::GetTempPath()) 'Haodu-release'),
    [string]$WorkDir = (Join-Path ([IO.Path]::GetTempPath()) 'Haodu-build')
)
& (Join-Path (Split-Path -Parent $PSScriptRoot) 'windows\build.ps1') -OutputDir $OutputDir -WorkDir $WorkDir
