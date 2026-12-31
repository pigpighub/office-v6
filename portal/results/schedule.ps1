# Register once in the Windows account that owns the source files and SSH config.
$ErrorActionPreference = 'Stop'
$scriptPath = Join-Path $PSScriptRoot 'sync.py'
$action = New-ScheduledTaskAction -Execute (Get-Command pythonw.exe).Source -Argument "-X utf8 `"$scriptPath`" --scheduled" -WorkingDirectory $PSScriptRoot
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(10) -RepetitionInterval (New-TimeSpan -Minutes 10)
$settings = New-ScheduledTaskSettingsSet -Hidden -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 3)
$principal = New-ScheduledTaskPrincipal -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName 'OfficeOS-Results-Sync' -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Sync internal production results to Singapore.'
