# dsh-notification-sound

DeepSeek Harness 插件：主会话完成、报错或取消时，播放不同的内置提示音。

[English](README.md) | 中文

## 安装

需要 DeepSeek Harness `0.2.2-rc.5` 或更新版本。

1. 克隆本仓库。
2. 在 DSH Desktop 打开 **设置 → 插件 → Add plugin**，选择克隆下来的目录。
3. 刷新页面，打开 **设置 → 通用设置 → 提示音**。

音效文件随插件打包，无需额外下载，也不需要本地存在 Dozo 项目。

## 使用

打开 **设置 → 通用设置 → 提示音**，可以：

- 开启或静音；
- 分别选择「完成音效」和「异常音效」；
- 分别试听两类音效。

完成音效默认 `abstract-sound4`（界面显示为「抽象音效 1」）：时长约 1.08 秒、起音柔和、峰值余量较大。异常音效默认 `abstract-sound3`（界面显示为「抽象音效 3」），与完成音效有明显区分。三个抽象音效按 `abstract-sound4 → 1`、`abstract-sound1 → 2`、`abstract-sound3 → 3` 重新编号，因为原始素材没有 `abstract-sound2`。9 个 WAV 全部随插件打包，不需要安装或运行 Dozo。

## 触发口径

插件只监听主会话的持久事件流：

- `completed` 且该轮有可见助手文本时，播放完成音效；
- `error` 或 `aborted` 时，播放异常音效，即使还没有输出文本也会响；
- 首次基线加载的历史事件不会补播；
- 后续 append/replace 事件按序列号去重。

以下情况不会响：

- 阻塞、中断或达到 token 上限；
- 工具调用与工具返回等步骤；
- 子代理完成；
- 重连或回放时加载的历史事件。

浏览器自动播放策略要求先与页面发生一次鼠标或键盘交互，之后才会解锁声音。插件在交互后预热当前音效；若自动播放仍被阻止，会显示一次性提示。每个打开的页面独立监听，因此两个页面同时显示同一 Host 会话时，可能各响一次。

## 配置

Host 条目名为 `notification-sound`，三个 volatile 字段为 `enabled`（默认 `true`）、`soundId`（默认 `abstract-sound4`）和 `issueSoundId`（默认 `abstract-sound3`）。偏好通过 DSH 设置服务持久化，同一设置文档下的已认证浏览器共享这些偏好。

## 素材来源

WAV 文件来自 Dozo 项目的 `apps/web/public/sounds/`。Dozo 的来源说明记录：这些素材从 CCCC 迁移而来，并已获得所有者和开发者明确授权供 Dozo 使用。本插件没有复制 Dozo 源码或样式。若在本插件之外再分发这些素材，请保留或补充原始音频可审计的授权证据。
