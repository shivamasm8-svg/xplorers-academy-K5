@echo off
title Xplorers LMS school server
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
echo.
echo  Xplorers LMS - signed-in school server
echo  - Keep this window open during class. Close it to stop the server.
echo  - Teachers sign in with email + password; students with class code + PIN; parents with family code + PIN.
echo  - The SETUP KEY printed below is needed to create extra teacher accounts. Do not share it with students.
echo  - Forgot a teacher password? Close this window, then run:  node server\server.js --reset-password teacher@email
echo.
start "" "http://localhost:8080/lms/"
node server\server.js 8080
pause
