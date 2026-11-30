$projectRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$targets = Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {
  $_.CommandLine -and $_.CommandLine.Contains($projectRoot) -and
  ($_.CommandLine.Contains('ts-node') -or $_.CommandLine.Contains('vite'))
}
foreach ($process in $targets) { Stop-Process -Id $process.ProcessId -ErrorAction SilentlyContinue }
Write-Host 'Serviços da Retícula 71 encerrados. O MySQL foi mantido para preservar outros projetos.'
