@echo off
title AlertaNet
color 0E

echo.
echo.
echo   ####  #     #####  ####  #####  ####  #   #  #####  #####
echo  #   #  #     #      #  #    #   #   #  ##  #  #        #
echo  #####  #     ###    ####    #   #####  # # #  ###      #
echo  #   #  #     #      #  #    #   #   #  #  ##  #        #
echo  #   #  ####  #####  #   #   #   #   #  #   #  #####    #
echo.
echo  ================================================================
echo   Barangay Incident Reporting System
echo  ================================================================
echo   Backend Developer  :  Russell Roy Ignacio
echo   Frontend Developer :  Olbritch Maliwat
echo  ================================================================
echo.
echo  Starting AlertaNet, please wait...
echo.

REM ── Auto-detect best local IP, save to temp file ──
powershell -NoProfile -Command ^
    "$ip = Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Sort-Object { switch -Wildcard ($_.InterfaceAlias) { 'Wi-Fi*' {1} 'Ethernet*' {2} default {3} } } | Select-Object -First 1 -ExpandProperty IPAddress; $ip | Out-File -FilePath '%TEMP%\alertanet_ip.txt' -Encoding ASCII -NoNewline"

set /p HOST_IP=<%TEMP%\alertanet_ip.txt
del %TEMP%\alertanet_ip.txt >nul 2>&1

if not defined HOST_IP (
    echo  [ERROR] Could not detect a local IP address.
    echo  Make sure you are connected to a network.
    pause
    exit /b 1
)

REM ── Write to .env silently ──
echo HOST_IP=%HOST_IP%> .env

REM ── Check Docker is running ──
docker info >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

REM ── Stop and rebuild silently ──
docker-compose down --remove-orphans >nul 2>&1
docker rm -f alertanet_redis alertanet_django alertanet_java alertanet_react alertanet_gateway alertanet_php >nul 2>&1
docker rmi alertanet-new-update-react alertanet-new-update-java alertanet-new-update-django alertanet-new-update-gateway alertanet-new-update-php >nul 2>&1
docker-compose up --build --force-recreate -d
if errorlevel 1 (
    echo.
    echo  [ERROR] Docker failed to start containers.
    echo  Check the output above for details.
    pause
    exit /b 1
)

cls
color 0E
echo.
echo.
echo   ####  #     #####  ####  #####  ####  #   #  #####  #####
echo  #   #  #     #      #  #    #   #   #  ##  #  #        #
echo  #####  #     ###    ####    #   #####  # # #  ###      #
echo  #   #  #     #      #  #    #   #   #  #  ##  #        #
echo  #   #  ####  #####  #   #   #   #   #  #   #  #####    #
echo.
echo  ================================================================
echo   Barangay Incident Reporting System
echo  ================================================================
echo   Backend Developer  :  Russell Roy Ignacio
echo   Frontend Developer :  Olbritch Maliwat
echo  ================================================================
echo.
echo  *** Application has started ***
echo.
echo   Detected IP  :  %HOST_IP%
echo.
echo  ----------------------------------------------------------------
echo   Dashboard    ^|  http://localhost:3000
echo  ----------------------------------------------------------------
echo   Report Form  ^|  https://%HOST_IP%:8443/report/
echo  ----------------------------------------------------------------
echo.
echo  The Report Form link is for phones on the same Wi-Fi.
echo  Accept the certificate warning on first visit.
echo.
echo  ================================================================
echo   Close this window to stop AlertaNet.
echo  ================================================================
echo.

REM ── Keep terminal open, block input, exit on window close ──
powershell -NoProfile -Command "$host.UI.RawUI.WindowTitle = 'AlertaNet'; [console]::TreatControlCAsInput = $true; while($true){ if([console]::KeyAvailable){ $null = [console]::ReadKey($true) } Start-Sleep -Milliseconds 200 }"
