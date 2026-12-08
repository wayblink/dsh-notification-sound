# dsh-notification-sound

[English](README.md) · 简体中文

[![version](https://img.shields.io/badge/version-0.1.0-4d6bfe)](./package.json) [![dsh](https://img.shields.io/badge/dsh-%E2%89%A5%200.2.2--rc.5-4d6bfe)](./package.json) [![node](https://img.shields.io/badge/node-%E2%89%A5%2020-339933)](./package.json) [![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

> 干完了响一声，别让长时间的任务在沉默里结束。

dsh-notification-sound 是一个 DeepSeek Harness 插件：会话完成、报错或取消时播放内置提示音。完成和异常用不同的声音，切到后台仍在跑的会话结束时也会响；子代理的完成不响。

![插件在「设置 → 通用 → 提示音」里的设置行](docs/images/notification.png)

*插件在 DSH 里的设置与状态面板：静音开关、完成音效、异常音效、试听按钮，以及最近一次触发。*

## 功能

- **按结果给不同声音。** 正常完成是短而柔和的完成音；报错或取消是另一种明显不同的异常音。
- **所有主会话都覆盖，不只是当前看的那个。** 切到别的会话、切到别的应用，仍在跑的那些结束时照样会响。
- **该安静的时候安静。** 子代理完成、工具调用步骤、阻塞或中断的轮次、达到 token 上限、以及重连回放的历史，都不出声。
- **九个音效随插件打包。** 不用下载、不依赖 Dozo、不需要额外服务，在设置里直接挑。
- **先试听再决定。** 两个选择器各带试听按钮，整行还有静音开关和最近一次触发的状态。
- **偏好会持久化并跟着账号走。** 通过 DSH 的设置服务保存，同一设置文档下的已认证浏览器共享。
- **对旧偏好宽容。** 保存的音效如果在新版本里被删掉，会自动回退到默认值，不会导致插件加载失败。

## 安装

需要 DeepSeek Harness `0.2.2-rc.5` 或更新版本，以及 Node.js 20+。

1. 克隆本仓库。
2. 在 DSH 里打开 **设置 → 插件 → 添加插件**，选择克隆下来的目录。
3. 刷新页面，打开 **设置 → 通用 → 提示音**。

插件没有发布到 npm，DSH 直接从目录安装。所有 WAV 都在仓库里，不需要其它东西。

## 使用

打开 **设置 → 通用 → 提示音**，这一行提供：

- 开启 / 静音开关；
- 完成音效选择器；
- 异常音效选择器，报错和取消共用；
- 每个音效的试听按钮。

### 什么时候响

| 情况 | 声音 |
| --- | --- |
| 当前会话：`completed` 且有可见的助手文本 | 完成音 |
| 当前会话：`error` 或 `aborted` | 异常音 |
| 其它会话从「运行中」变为「已结束」 | 完成音（那里拿不到结束原因） |
| 子代理完成 | 不响 |
| 插件加载时已经结束的对话 | 不响 |
| 阻塞、中断、达到 token 上限；工具调用与工具返回步骤；重连时回放的历史 | 不响 |

同一次完成不会响两遍。切到别的应用时，只要 DSH 还在运行，页面内的播放器仍会响；应用被完全挂起或退出，就什么都不播。

### 浏览器自动播放

浏览器要求先与页面发生一次鼠标或键盘交互，之后才允许播放。插件会在交互后预热当前音效；如果自动播放仍被拦截，会显示一次性提示。每个打开的页面独立监听，所以两个页面同时显示同一个 Host 会话时，可能各响一次。

## 配置

Host 条目名是 `notification-sound`，三个 volatile 字段为 `enabled`（默认 `true`）、`soundId`（默认 `abstract-sound4`）和 `issueSoundId`（默认 `abstract-sound3`）。偏好通过 DSH 的设置服务保存，同一设置文档下的已认证浏览器共享。

完成音默认是 `abstract-sound4`（界面显示为「抽象音效 1」）：时长约 1.08 秒、起音柔和，峰值余量比动物音效大。异常音默认是区分度明显、中性的 `abstract-sound3`（显示为「抽象音效 3」）。三个抽象音效按 `abstract-sound4 → 1`、`abstract-sound1 → 2`、`abstract-sound3 → 3` 重新编号，因为原始素材里没有 `abstract-sound2`。

## 开发

```bash
node --test
```

代码结构：`index.js`（Host 设置条目与 WAV 路由）、`lib/audio.js`（播放与事件过滤）、`lib/sounds.js`（音效 ID、偏好归一化、完成事件）、`client.js`（设置行与播放器）、`sounds/`（九个 WAV）、`locale/`（插件管理页元数据）、`test/`（Node 测试）。

## 素材与授权

插件自身的代码是 MIT（见 [LICENSE](LICENSE)）。

WAV 文件来自两处，详见 [NOTICE.md](NOTICE.md)：

- **Dozo 的八个文件。** `abstract-sound1.wav`、`abstract-sound3.wav`、`abstract-sound4.wav`、`cow-mooing.wav`、`drum-hit.wav`、`horse-neigh-3.wav`、`phone-vibration.wav`、`rooster.wav` 来自 Dozo 项目（`apps/web/public/sounds/`）。Dozo 的来源说明记录：这些素材从 CCCC 迁移而来，并已获得所有者和开发者明确授权供 Dozo 使用。本插件没有复制 Dozo 的源码或样式。
- **Wikimedia Commons 的橡皮鸭。** `rubber-duck.wav` 由 Dragonhawk12 的「Rubber Duck Squeaker.ogg」剪裁而来，采用 CC BY-SA 4.0 授权。它是衍生作品，仍属 CC BY-SA 4.0，不在本插件的 MIT 授权范围内。

如果在本插件之外再分发这些素材，请保留或补充原始音频可审计的授权证据。

## License

[MIT](LICENSE)，仅覆盖代码；音效文件的授权见[素材与授权](#素材与授权)。
