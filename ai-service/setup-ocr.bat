@echo off
title DPA OCR Setup
echo Checking Tesseract...
where tesseract >nul 2>&1
if errorlevel 1 goto NOT_FOUND
echo Tesseract found.
tesseract --version
echo.
tesseract --list-langs
goto END
:NOT_FOUND
echo Tesseract is not installed or PATH is missing.
start https://github.com/UB-Mannheim/tesseract/wiki
echo Install Hindi and English language data.
:END
pause
