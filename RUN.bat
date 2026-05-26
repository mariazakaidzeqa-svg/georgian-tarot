@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo  ტაროს სარკე — სერვერი იწყება...
echo  გახსენი ბრაუზერში: http://localhost:3456
echo  გასაჩერებლად დააჭირე Ctrl+C ამ ფანჯარაში.
echo.

REM ჯერ ბრაუზერი ოდნავ დაგვიანებით, რომ სერვერი მოასწროს
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3456"

node server.mjs
pause
