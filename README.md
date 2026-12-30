# 鸣潮入场动画

为 DeepSeek Harness（DSH）桌面端提供 20 个角色的静音开场动画，含线稿入场、完整播放、快速开场和粒子退场。视频为 3840×1488、60 帧/秒。

![守岸人动画预览](assets/characters/shorekeeper.webp)

当前版本 **0.5.1**。插件声明支持 DSH `>=0.2.2-rc.1 <0.3.0-0 || 0.3.0-rc.1 || 0.3.0-rc.2 || 0.3.0-rc.4 || 0.3.0-rc.5 || 0.4.0-rc.1 || 0.4.0-rc.2`。仓库安装和手动升级流程已在 DSH `0.2.2-rc.3` 验证。

## 启动时自动更新

在「插件 → 已安装」中打开已启用的插件，标题旁会显示本次检查结果。发现新版时显示版本号和下载或校验进度。看到「退出后安装」后，从托盘完全退出 DSH，下次启动即可使用新版。打开详情页不会触发额外检查。

Windows 桌面端每次启动后在后台检查一次，运行期间不轮询。只下载 GitHub Releases 中本插件的更高正式版本。检查安装包名称、版本、SHA-256 和 DSH 兼容声明后，等待从托盘完全退出，再通过 DSH 自带的 CLI 安装。下次启动时加载新版。网络不可用、校验失败或版本不兼容时跳过本次更新。

只有启用且能被宿主加载的插件才会检查更新。若升级 DSH 后旧插件已被宿主停用，请手动安装兼容版本。自动更新后的依赖指向校验过的本地文件，请保留 `.dsh-plugin-updates` 中正在使用的安装包。

默认开启。要关闭，请在 `~\.dsh\profiles\desktop\dsh-wuthering-waves-intro.auto-update.json` 写入 `false`，改回 `true` 即可恢复。最近一次检查状态在 `~\.dsh\profiles\desktop\.dsh-plugin-updates\dsh-wuthering-waves-intro.json`。使用自定义 `DSH_HOME` 时，以该目录替换 `~\.dsh`。

## 安装与升级

在 DSH「插件 → 添加插件」的顶部输入框粘贴 GitHub Release 的安装包地址，安装后启用插件。

```text
https://github.com/kun111-web/dsh-wuthering-waves-intro/releases/download/dsh-wuthering-waves-intro-v0.5.1/dsh-wuthering-waves-intro-0.5.1.tgz
```

如需手动升级，请从托盘完全退出 DSH，再用桌面端提供的 `dsh` 命令安装新版附件。重新打开 DSH 后，核对插件版本和启用状态。

```powershell
dsh plugin --profile desktop add 'https://github.com/kun111-web/dsh-wuthering-waves-intro/releases/download/dsh-wuthering-waves-intro-v0.5.1/dsh-wuthering-waves-intro-0.5.1.tgz'
```

离线安装时，先下载约 288 MiB 的 `dsh-wuthering-waves-intro-0.5.1.tgz`，再把完整文件路径填入「添加插件」。安装包内含全部素材，校验值见同页的 `SHA256SUMS.txt`。[最新安装包](https://github.com/kun111-web/dsh-wuthering-waves-intro/releases/latest)

## 使用

在「设置 → 鸣潮入场动画」选择角色和播放模式，也可预览或关闭启动播放。播放中点击画面或按 Esc 可跳过。动画从本地读取，偏好保存在 DSH 的 WebView。

## 素材与打包

20 个 H.264 视频和预览图位于 `assets/characters/`，角色和片段信息见 `src/characters.json`。重新制作素材时，先用 FFmpeg 与 FFprobe 执行 `npm run split -- '<源视频完整路径>'`，再用配置了 OpenCV 和 NumPy 的 Python 环境执行 `npm run trace`。

运行 `npm run pack:plugin` 生成版本化 `.tgz` 和 SHA-256 记录。打包检查版本、运行入口和全部素材。

GitHub Releases 只保留最新版。新版发布并通过公开下载和 SHA-256 校验后，删除旧 Release，保留历史 Git 标签。具体步骤见 [发版规则](https://github.com/kun111-web/dsh-wuthering-waves-intro/blob/main/AGENTS.md)。

## 许可

插件原创代码采用 Apache-2.0。鸣潮角色、视频、预览图及衍生线稿归库洛游戏和相关权利人所有。线稿入场和粒子退场的构思参考了 SoliSpark 的守岸人主题。[代码许可证](LICENSE) · [素材与署名](NOTICE.md)
