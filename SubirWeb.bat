@echo off
echo ========================================================
echo Subiendo los ultimos cambios a la pagina oficial...
echo ========================================================
git add .
git commit -m "Actualizacion rapida desde el PC de Ivan"
git push
echo.
echo Cambios enviados a GitHub (la web se actualizara sola en un par de minutos).
pause
