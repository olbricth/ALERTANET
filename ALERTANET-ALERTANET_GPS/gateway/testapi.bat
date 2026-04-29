@echo off
echo Disabling Windows Search bar...

:: Hide search box / icon on taskbar
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Search" ^
/v SearchboxTaskbarMode /t REG_DWORD /d 0 /f

:: Restart Explorer to apply changes
taskkill /f /im explorer.exe
start explorer.exe

echo Done. Search bar disabled.
pause