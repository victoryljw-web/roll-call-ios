# 方案二：原生 iOS `.ipa` 编译与免 App Store 安装全流程指南

本工程位于 `expo-ios-app\`，已 100% 还原原安卓包「班长点名助手」的全部页面、逻辑、配色与持久化键，并通过本地 TypeScript、Expo iOS 工程生成及 Metro iOS 打包校验。

整个流程无需 Mac 电脑，无需付费苹果开发者账号，共分两大步：

---

## 第一步：免费云端获取原生 `RollCallMobile-unsigned.ipa`（约 6 分钟）

### 1. 创建免费 GitHub 仓库（30 秒）
1. 浏览器访问 https://github.com/new 并登录你的 GitHub 账号。
2. **Repository name** 填写 `roll-call-ios`。
3. 权限务必选择 **Public**（公开仓库可免费无限使用 macOS 云端构建机）。
4. 其余选项保持默认（不要勾选 Add a README），点底部绿色按钮 **Create repository**。
5. 复制页面上的 HTTPS 仓库地址，格式类似：
   `https://github.com/你的用户名/roll-call-ios.git`

### 2. 双击一键推送并自动触发编译
1. 在 `expo-ios-app\` 文件夹中，双击运行 **`一键推送到GitHub编译IPA.bat`**。
2. 在窗口中粘贴刚才复制的 GitHub 仓库地址，按回车。
3. 若首次在电脑推送 GitHub，系统会弹出 GitHub 浏览器登录授权窗，点 Authorize 确认即可。
4. 推送完成后，脚本会自动在浏览器打开仓库的 **Actions** 构建页面。

### 3. 下载编译好的 `.ipa`
1. 在 Actions 页面等待 **Build Unsigned iOS IPA** 变为绿色对勾（约 5~8 分钟）。
2. 点进这条构建记录，划到页面最底部的 **Artifacts** 区域。
3. 点击 **`RollCallMobile-unsigned-ipa`** 下载压缩包并解压，即可得到真原生安装包 **`RollCallMobile-unsigned.ipa`**。

---

## 第二步：将 `.ipa` 免 App Store 安装到 iPhone

### 推荐方式 A：Windows 用 Sideloadly 免费个人签名安装（兼容全部 iOS 版本）

1. **准备驱动**：从苹果官网下载安装传统桌面版 **iTunes**（不要使用微软应用商店版本）和 **iCloud**，确保数据线插上 iPhone 后电脑能正常识别。
2. **下载工具**：在电脑下载并安装 **Sideloadly**（https://sideloadly.io）。
3. **连接手机**：用数据线把 iPhone 连接到 Windows 电脑，手机弹出「要信任此电脑吗？」时点击 **「信任」** 并输入锁屏密码。
4. **导入并签名安装**：
   - 打开 Sideloadly，确认 `iDevice` 下拉栏显示你的 iPhone 型号。
   - 点击左侧 IPA 图标，选中第一步解压得到的 `RollCallMobile-unsigned.ipa`。
   - 在 `Apple ID` 输入框填写你的普通免费 Apple ID 邮箱（无需付费会员）。
   - 点击 **Start**，按弹窗依次输入 Apple ID 密码和手机收到的 6 位双重验证码。
   - 等待进度条跑完并显示 **Done**，iPhone 桌面即出现「班长点名助手」图标。

### 推荐方式 B：Windows 用爱思助手自签安装（全中文界面）

1. 安装并打开 **爱思助手**，数据线连接 iPhone 并信任电脑。
2. 顶部点击 **工具箱 -> IPA 签名 -> 添加 IPA 文件**，选中 `RollCallMobile-unsigned.ipa`。
3. 勾选 **使用 Apple ID 签名 -> 添加 Apple ID**，登录普通免费 Apple ID 后点 **开始签名**。
4. 签名完成后点 **打开已签名 IPA 位置**，切回 **我的设备 -> 应用游戏 -> 导入安装**，选中签名后的 `.ipa` 即可安装到手机。

### 首次打开前必须在 iPhone 上完成的两项设置

1. **信任开发者证书**：
   - 打开 iPhone **设置 -> 通用 -> VPN与设备管理**。
   - 在「开发者 App」下方点击你的 Apple ID 邮箱，点击 **信任** 并再次确认。
2. **开启开发者模式（iOS 16 及以上必需）**：
   - 打开 iPhone **设置 -> 隐私与安全性**，滑到页面最底部点击 **开发者模式**。
   - 打开开关并按提示重启手机；重启开机后弹窗点 **打开** 并输入锁屏密码。
3. **关于有效期与续签**：
   - 免费个人 Apple ID 签名的应用每 **7 天** 到期，到期前用同一 Apple ID 重新签名覆盖安装即可，已导入的学生名单数据不会丢失。
   - 若希望 Wi-Fi 无线自动续签、摆脱每 7 天插线，可改用 **AltStore**（https://altstore.io）或 **SideStore**（https://sidestore.io）导入同一个 `RollCallMobile-unsigned.ipa`。
