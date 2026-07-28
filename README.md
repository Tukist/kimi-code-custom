# Kimi Code CLI · 定制版

> 基于 [MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code) v0.29.2 的个性化定制版本。

## 效果预览

![启动界面截图](screenshot.png)

> Braille 点阵艺术图 + 系统信息面板，左右并排布局，橘黄色主色调。

## 快速下载使用

### 方式一：直接下载二进制（推荐）

从 [Releases](../../releases) 页面下载 `kimi-custom.exe`，放到 `%USERPROFILE%\.kimi-code\bin\` 目录下，替换原有的 `kimi.exe` 即可。

### 方式二：从源码构建

```bash
# 环境要求：Node.js ≥ 24.15.0, pnpm 10.33.0
git clone https://github.com/Tukist/kimi-code-custom.git
cd kimi-code-custom
pnpm install
pnpm build
```

产物在 `apps/kimi-code/dist/main.mjs`，运行：

```bash
node apps/kimi-code/dist/main.mjs
```

或替换系统 kimi 命令（参考下方的"替换现有 kimi"）。

### 方式三：替换现有 kimi 命令

```bash
# 备份原版
mv ~/.kimi-code/bin/kimi.exe ~/.kimi-code/bin/kimi_orig.exe

# 创建 wrapper 指向定制版
echo '#!/usr/bin/env bash' > ~/.kimi-code/bin/kimi
echo 'exec node "$HOME/.kimi-code/bin/custom/main.mjs" "$@"' >> ~/.kimi-code/bin/kimi
chmod +x ~/.kimi-code/bin/kimi
```

## 修改内容

相比原版 Kimi Code CLI，仅修改了 2 个文件：

### 1. 启动欢迎面板 — `apps/kimi-code/src/tui/components/chrome/welcome.ts`

| 改动项 | 原版 | 定制版 |
|--------|------|--------|
| Logo | 2 行 ASCII（`▐█▛█▛█▌`） | 14 行 Braille 点阵艺术图 |
| 布局 | Logo + 文字左右并排 | 艺术图 + 信息面板左右并排 |
| 系统信息 | 仅 4 项 | 新增 Machine / CPU / Memory / Kernel / Shell / Node |
| 标签颜色 | 统一灰色 | 每行不同主题色 |

**实现思路：**

- 扩展了 `WelcomeComponent.render()` 方法的右侧文字列表
- 使用 `node:os` 模块在构造函数中一次性采集系统信息
- 每行标签通过 `currentTheme.palette` 的不同 token 实现多彩效果
- 保持原版窄终端回退逻辑

### 2. 主题配色 — `apps/kimi-code/src/tui/theme/colors.ts`

| 主题 | 原版 Primary | 定制版 Primary |
|------|-------------|---------------|
| Dark | `#4FA8FF`（蓝） | `#FFA726`（橘黄） |
| Light | `#1565C0`（蓝） | `#E67E00`（橘黄） |

**实现思路：**

- 直接修改 `darkColors` / `lightColors` 的 `primary` 字段
- 所有引用 `primary` token 的 UI 组件自动适配新色调
- 不影响其他颜色 token

## 许可

MIT License — 基于 [MoonshotAI/kimi-code](https://github.com/MoonshotAI/kimi-code)
