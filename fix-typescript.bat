@echo off
echo ========================================
echo Fixing TypeScript Configuration
echo ========================================
echo.

echo Step 1: Installing dependencies...
call npm install

echo.
echo Step 2: Installing TypeScript types...
call npm install --save-dev @types/node @types/react @types/react-dom typescript

echo.
echo ========================================
echo TypeScript Fix Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Restart your code editor (VS Code)
echo 2. Open any .tsx file
echo 3. Press Ctrl+Shift+P and type "TypeScript: Restart TS Server"
echo 4. Red lines should disappear!
echo.
echo If issues persist, see TYPESCRIPT_SETUP.md for more help.
echo.
pause
