@echo off
setlocal
title Kittens Auto v2 - one-time setup
rem Picks a Python that has pip (prefers the official "py" launcher over MSYS2/other pythons),
rem installs Playwright + its Chromium, and saves the chosen interpreter for the runner.
cd /d "%~dp0"
set "PY="
py -3 -m pip --version >nul 2>nul && set "PY=py -3"
if not defined PY python -m pip --version >nul 2>nul && set "PY=python"
if not defined PY (
  echo No Python with pip was found.
  echo Install the official Python from https://www.python.org/downloads/ ^(tick "Add python.exe to PATH"^)
  echo or run in PowerShell:  winget install --id Python.Python.3.12 -e
  echo Then run this setup again.
  pause & exit /b 1
)
echo Using: %PY%
%PY% -m pip install --upgrade playwright || (echo pip install failed & pause & exit /b 1)
%PY% -m playwright install chromium || (echo Chromium download failed & pause & exit /b 1)
%PY% -c "import sys; print(sys.executable)" > python.txt
%PY% -c "import playwright; print('Playwright OK')" || (echo Playwright check failed & pause & exit /b 1)
echo.
echo Setup done. Start the runner with: %~dp0start_runner.bat
pause
