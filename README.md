PitchCaps (Phase 1) — Windows Desktop Live Captions MVP

Scope: 实时字幕（Mic）+ 会议记录保存 + 导出（TXT/JSON）
Constraints: Windows 优先；本地 ASR；翻译用 Mock Provider（Phase 2 才接真实 API）
Non-goals: 系统音频 loopback（Phase 1.5/2）；说话人分离；任何隐藏/规避屏幕共享功能

A. 技术路线（MVP 最快、可维护）
Desktop

Electron + React + TypeScript

UI：主窗口（Session 控制 + Transcript 列表 + Export） + 浮窗字幕（Always on Top）

Local ASR（本地）

Python faster-whisper 跑成一个本地 WebSocket 服务（127.0.0.1）

Electron 端负责：Mic capture → 16k mono PCM → chunk 推送到 ASR 服务

ASR 服务回传：partial / final 文本事件流

Translation（Mock）

translate(text, src, dst, context)：先返回一个可预测的 mock（比如 [EN] ... 或 [ZH] ...），用于 UI/数据流打通

Phase 2 再替换为真实 Provider（DeepL/Google/OpenAI 等）

B. Repo 结构（建议）
/apps/desktop               # Electron + React
/apps/asr-service           # Python faster-whisper websocket service
/packages/shared            # TS types + JSON schema + utils
/docs                        # architecture & dev guide

C. 数据模型（v0，先稳定下来）
Session

id (uuid)

startedAt, endedAt

source: "mic"

language: "auto" | "en" | "zh"

settingsSnapshot: JSON（字体大小、透明度、是否双语等）

Segment（转写片段）

sessionId

tStartMs, tEndMs

text

isFinal (boolean)

lang（可选，ASR 如果给得出）

translation（Phase 1 用 mock，可为空）

confidence（可选）

Export

TXT：[mm:ss] text

JSON：Session + segments + events（保留可复现）

D. GitHub Copilot Agent Issue 清单（可直接开工）

下面每个 Issue 都包含：目标、文件路径、实现要点、验收标准（AC）。
建议你在 GitHub Projects 建 4 个 Epic：Bootstrap / ASR / UI / Storage & Export。

Epic 0 — Bootstrap（Day 1）
Issue 0.1 — Monorepo scaffold + tooling

Goal: 初始化仓库、工作区、构建脚本。
Paths:

/apps/desktop

/apps/asr-service

/packages/shared
Tasks:

使用 pnpm workspace（或 npm workspaces）

统一 TS 配置（shared types）

ESLint + Prettier + EditorConfig

dev/build/lint scripts
AC:

pnpm -w install 成功

pnpm -w lint 无报错

pnpm -w build 至少能构建 desktop（可先空壳）

Issue 0.2 — CI workflow (Windows)

Goal: PR 自动跑 lint + build（Windows runner）。
Paths: .github/workflows/ci.yml
AC: PR 触发 CI，能通过。

Epic 1 — Local ASR Service（Day 2–4）
Issue 1.1 — Python ASR WebSocket server skeleton

Goal: 本地 WebSocket 服务可启动，支持 health check。
Paths: /apps/asr-service/src/server.py（或 app.py）
Tasks:

GET /health 或 websocket “ping/pong”

日志输出启动参数（模型名、device、compute type）

预留接口：接收音频 chunk、输出文本事件
AC:

python -m asr_service 能启动

从桌面用 websocket 客户端连上，能收到 welcome/pong

Issue 1.2 — Integrate faster-whisper streaming (chunked)

Goal: 接收 16k PCM chunk（比如 100ms–500ms），持续生成 partial/final。
Tasks:

设计 websocket 消息协议（见下方“协议”）

内部用缓冲区累计音频（滑动窗口），周期性转写

输出事件：

transcript.partial

transcript.final
AC:

麦克风讲话时，能持续输出 partial

停顿后输出 final（可以用简单 VAD 或静音计时阈值）

Issue 1.3 — ASR config & performance defaults (Windows CPU)

Goal: 默认参数在 Windows CPU 上可用且延迟可接受。
Defaults (建议):

model: small（先跑通）

compute_type: int8（CPU）

language: auto（可切换）

beam_size: 1–3（降低延迟）
AC:

连续说话时不崩溃

1–3 秒内出现字幕（允许波动）

Epic 2 — Desktop Mic Capture + IPC（Day 3–6）
Issue 2.1 — Electron app shell + React UI scaffold

Goal: 主窗口 UI 跑起来。
Paths: /apps/desktop
Screens:

Start / Pause / Stop 按钮

Live transcript 列表

“Open Overlay” 按钮
AC: pnpm --filter desktop dev 能启动窗口。

Issue 2.2 — Mic capture (16k mono PCM) in renderer

Goal: 获取麦克风音频并转为 16k mono PCM chunks。
Tasks:

使用 WebAudio API 捕获 getUserMedia

下采样到 16k

chunk 大小固定（例如 3200 samples = 200ms）

每个 chunk 打包为 websocket binary frame 或 base64
AC:

有稳定的音频 chunk 输出（可打印每秒 chunk 数）

静音时也能持续发（或按 VAD 决定）

Issue 2.3 — Desktop ↔ ASR service websocket client

Goal: Electron 连接本地 ASR 服务并收事件。
Tasks:

自动启动 asr-service（dev 环境可以手动启动；后续再做自动启动）

websocket 重连策略（断线自动重连）

事件分发到 UI store（Zustand/Redux 任选）
AC:

服务开着时自动连上

收到 transcript.partial/final 就更新 UI

Epic 3 — Overlay Subtitle Window（Day 6–9）
Issue 3.1 — Overlay window creation + always-on-top

Goal: 独立字幕浮窗（透明背景 + 置顶）。
Tasks:

Electron BrowserWindow：frameless、transparent、alwaysOnTop

点击穿透（先不做，保持可拖动）

最少展示最近 N 行字幕（默认 2–3 行）
AC:

主窗口点击 “Open Overlay” 可打开浮窗

浮窗总在最上层

Issue 3.2 — Overlay settings (font size / opacity / max lines)

Goal: 浮窗可调字体、透明度、显示行数。
Tasks:

settings store（shared）

UI slider + 实时同步到 overlay
AC:

调整 slider 即刻生效

重启 app 仍能记住（后续配合本地配置文件）

Epic 4 — Session Recording + Export（Day 8–12）
Issue 4.1 — Session manager + SQLite schema

Goal: 会话开始就创建 session，segments 落库。
Paths:

/apps/desktop/src/main/db/*

/packages/shared/src/schema/*
Tasks:

SQLite（better-sqlite3 或 sqlite3）

tables: sessions, segments

将 final segments 写入（partial 不落库或按策略落）
AC:

Start/Stop 后能在 DB 查到 session + segments

崩溃重启不会丢失已写入 final

Issue 4.2 — Export TXT/JSON

Goal: 导出当前 session。
Tasks:

Export TXT：按时间戳 + 文本

Export JSON：包含 settingsSnapshot + segments

UI：导出按钮 + 保存路径选择（Windows）
AC:

导出的文件可打开、编码正常（UTF-8）

JSON 可被重新导入验证结构（可选）

Epic 5 — Mock Translation (plumbing only)（Day 11–14）
Issue 5.1 — Translation provider interface + mock implementation

Goal: 打通“转写 → 翻译（mock）→ UI 展示”的管线。
Paths: /packages/shared/src/translation/*
Mock behavior (建议):

target=en: "[EN] " + text

target=zh: "[ZH] " + text

支持 context 参数（暂不使用）
AC:

开启双语开关后，UI 能显示两行（原文+mock译文）

导出 JSON 中有 translation 字段（可选）

E. WebSocket 消息协议（建议先定死，减少扯皮）
Client → Server

config（JSON text frame）

language: auto|en|zh

sample_rate: 16000

audio_chunk（binary frame）

PCM16 little-endian

Server → Client

transcript.partial（JSON）

text, tStartMs, tEndMs, isFinal=false

transcript.final（JSON）

text, tStartMs, tEndMs, isFinal=true

error（JSON）

message, code

F. 验收用例（你用来检查 Agent 是否真的做完）

打开 desktop → Start → 说话

主窗口实时出现 partial，停顿后出现 final

打开 overlay → 能看到最近两行字幕

Stop → Export TXT/JSON → 文件正确

打开双语 → 显示 mock 翻译行