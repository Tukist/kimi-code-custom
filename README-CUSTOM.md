# Kimi Code CLI · 定制版

> 基于 [MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code) v0.29.2 的个性化定制版本。

## 效果预览

启动界面采用 Braille 点阵艺术图 + 系统信息面板，左右并排布局：

```
╭──────────────────────────────────────────────────────────────────────╮
│                                                                      │
│  ⣇⣿⠘⣿⣿⣿⡿⡿⣟⣟⢟⢟⢝⠵⡝⣿⡿⢂⣼⣿⣷⣌⠩⡫⡻⣝⠹⢿⣿⣷  Welcome to Kimi Code!             │
│  ⡆⣿⣆⠱⣝⡵⣝⢅⠙⣿⢕⢕⢕⢕⢝⣥⢒⠅⣿⣿⣿⡿⣳⣌⠪⡪⣡⢑⢝⣇  Send /help for help information.  │
│  ...（14 行 Braille 点阵）                                            │
│  ⡝⡵⡕⡀⠑⠳⠿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⠿⠛⢉⡠⡲⡫⡪⡪⡣  Machine:   DESKTOP-KO74AUC           │
│                                                                      │
╰──────────────────────────────────────────────────────────────────────╯
```

## 修改内容

相比原版 Kimi Code CLI，仅修改了 2 个文件：

### 1. 启动欢迎面板 — `apps/kimi-code/src/tui/components/chrome/welcome.ts`

| 改动项 | 原版 | 定制版 |
|--------|------|--------|
| Logo | 2 行 ASCII（`▐█▛█▛█▌`） | 14 行 Braille 点阵艺术图 |
| 布局 | Logo + 文字左右并排 | 艺术图 + 信息面板左右并排 |
| 系统信息 | 仅显示 Directory / Session / Model / Version | 新增 Machine / CPU / Memory / Kernel / Shell / Node |
| 颜色 | 统一灰色标签 | 每行标签使用不同主题色（绿/白/橙/灰/绿/青/琥珀/紫/金/绿） |

**实现思路：**

- 扩展了 `WelcomeComponent.render()` 方法的右侧文字列表
- 使用 `node:os` 模块在构造函数中一次性采集系统信息（hostname、CPU 型号、内存、内核版本、Shell、Node 版本）
- 每行标签通过 `currentTheme.palette` 的不同 token（`accent`、`text`、`primary`、`success`、`warning`、`shellMode`、`roleUser`）实现多彩效果
- 保持原版的窄终端回退逻辑（当终端宽度 < 24 列时降级为纯文字）

### 2. 主题配色 — `apps/kimi-code/src/tui/theme/colors.ts`

| 主题 | 原版 Primary | 定制版 Primary |
|------|-------------|---------------|
| Dark | `#4FA8FF`（蓝） | `#FFA726`（橘黄） |
| Light | `#1565C0`（蓝） | `#E67E00`（橘黄） |

**实现思路：**

- 直接修改 `darkColors` 和 `lightColors` 的 `primary` 字段
- 不影响其他颜色 token（accent、success、warning 等保持不变）
- 所有引用 `primary` token 的 UI 组件（边框、链接、选中态、加载动画等）自动适配新色调

## 为什么只改 2 个文件

Kimi Code 采用清晰的分层架构：

```
apps/kimi-code/src/tui/
├── components/chrome/welcome.ts   ← 欢迎面板（改这里）
├── theme/colors.ts                ← 调色板（改这里）
└── ...                            ← 其他 99% 代码不动
```

- `welcome.ts` 是纯展示组件，不参与核心逻辑
- `colors.ts` 是唯一的颜色定义文件，通过 Theme 单例全局生效
- 不做侵入式修改，随时可通过 `git diff` 看到全部改动

## 构建

```bash
# 环境要求：Node.js ≥ 24.15.0, pnpm 10.33.0

pnpm install
pnpm build
# 产物：apps/kimi-code/dist/main.mjs (17 MB 单文件)
```

## 安装

编译后覆盖原版 kimi 命令即可，详见上方构建步骤。也可直接 `node dist/main.mjs` 体验。

## 许可

本项目基于 [MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code)（MIT License）修改。定制部分同样以 MIT 协议开源。
