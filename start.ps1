# Auto-detect current local IP and start the app

$IP = (Get-NetIPAddress -AddressFamily IPv4 |
       Where-Object { $_.InterfaceAlias -notmatch "Loopback|vEthernet" -and $_.IPAddress -notmatch "^169" } |
       Select-Object -First 1).IPAddress

if (-not $IP) {
    Write-Host "Could not detect IP, falling back to localhost"
    $IP = "localhost"
}

$DOMAIN = "alertanet.duckdns.org"

Write-Host "Detected IP: $IP"
Write-Host "Domain: $DOMAIN"

# Update DuckDNS with current IP
Invoke-WebRequest -Uri "https://www.duckdns.org/update?domains=alertanet&token=3a33400f-72e0-4d86-9931-3e23891b596d&ip=$IP" -UseBasicParsing | Out-Null

"HOST_IP=$IP`nDOMAIN=$DOMAIN" | Out-File -FilePath ".env" -Encoding utf8 -NoNewline

docker-compose down
docker-compose up -d --build

Write-Host ""
Write-Host "App is running:"
Write-Host "  Dashboard   -> http://${DOMAIN}:3000"
Write-Host "  Report Form -> https://${IP}:8443/report/"
Write-Host "  API Gateway -> http://${IP}:8080"
Write-Host ""
Write-Host "NOTE: First time on phone - open https://${IP}:8443 and accept the cert warning once."
