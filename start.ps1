# Auto-detect current local IP and start the app

$IP = (Get-NetIPAddress -AddressFamily IPv4 |
       Where-Object { $_.InterfaceAlias -notmatch "Loopback|vEthernet" -and $_.IPAddress -notmatch "^169" } |
       Select-Object -First 1).IPAddress

if (-not $IP) {
    Write-Host "Could not detect IP, falling back to localhost"
    $IP = "localhost"
}

Write-Host "Detected IP: $IP"
"HOST_IP=$IP" | Out-File -FilePath ".env" -Encoding utf8 -NoNewline

docker-compose down
docker-compose up -d --build

Write-Host ""
Write-Host "App is running:"
Write-Host "  Dashboard   -> http://${IP}:3000"
Write-Host "  Report Form -> http://${IP}:8001"
Write-Host "  API Gateway -> http://${IP}:8080"
