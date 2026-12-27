@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================================
echo   班长点名助手 - 一键推送至 GitHub 云端免费编译 iOS .ipa
echo ==========================================================
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Git，请先安装 Git for Windows。
  pause
  exit /b 1
)
set /p REPO_URL=请粘贴你刚新建的 GitHub 仓库地址（例如 https://github.com/用户名/roll-call-ios.git）: 
if "%REPO_URL%"=="" (
  echo 未输入仓库地址，已取消。
  pause
  exit /b 1
)
if not exist ".git" (
  git init
  git branch -M main
)
git config user.name >nul 2>nul || git config user.name "RollCall Builder"
git config user.email >nul 2>nul || git config user.email "builder@rollcall.local"
git add .
git diff --cached --quiet || git commit -m "build: roll-call iOS Expo app"
git remote remove origin >nul 2>nul
git remote add origin "%REPO_URL%"
echo.
echo 正在推送代码到 GitHub（首次推送可能弹出 GitHub 登录授权窗口，请按提示完成登录）...
git push -u origin main
if errorlevel 1 (
  echo.
  echo [推送失败] 请确认仓库地址正确且已登录 GitHub 账号。
  pause
  exit /b 1
)
set ACTIONS_URL=%REPO_URL:.git=%/actions
echo.
echo [推送成功] GitHub Actions 云端 macOS 正在编译 RollCallMobile-unsigned.ipa（约需 5~8 分钟）。
echo 即将自动打开构建页面：%ACTIONS_URL%
start "" "%ACTIONS_URL%"
pause
