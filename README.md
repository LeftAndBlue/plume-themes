<div align="center">

<img src="site/logo.svg" alt="Plume Logo" width="84" />

# Plume Themes（Plume 主题库）

**Plume Markdown 编辑器的官方与社区主题库** — 同时服务于网页版主题展厅与 Plume 客户端内的一键在线主题市场。

</div>

- 网页版主题展厅：<https://leftandblue.github.io/plume-themes/>
- 主仓库（Plume 编辑器）：<https://github.com/LeftAndBlue/plume>
- 主题索引 JSON：`registry.json`（由 `scripts/build.mjs` 自动校验并生成）

## 怎么使用

### 方式一：在 Plume 客户端内一键安装（推荐）

1. 打开 Plume，进入 **主题菜单 → 在线主题库…**（或按 `Ctrl+P` 搜索「在线主题库」）。
2. 浏览、搜索或按浅色 / 深色 / 标签筛选主题。
3. 点击 **预览** 可实时在编辑器里试用效果；满意后点击 **安装** 即可落盘启用。
4. 若所在网络直连 GitHub 较慢，可在「镜像源」中输入自定义镜像地址或本地调试地址（如 `http://127.0.0.1:4173`）。

### 方式二：手动导入 / 网页版下载

1. 在网页版主题展厅浏览并下载 `<id>.css`。
2. 在 Plume 的 **主题商店 → 导入 CSS…** 中选择该文件，或直接放进 Plume 主题文件夹（保存后自动热重载）。

## 精选主题一览（20 套）

### 浅色主题（10 套）

| 主题 | ID | 风格标签 |
|---|---|---|
| Phycat Mint（菲猫·薄荷）*(Typora 热门移植)* | `phycat-mint` | 薄荷、水鸭青、清新 |
| Blubook（蓝书）*(Typora 热门移植)* | `blubook` | 扁平、蔚蓝、清爽 |
| Purple（紫韵）*(Typora 热门移植)* | `purple` | 紫色、经典、衬线标题 |
| Catppuccin Latte（猫布奇诺·拿铁） | `catppuccin-latte` | 柔和、现代、编程 |
| Rosé Pine Dawn（玫瑰松·晨曦） | `rose-pine-dawn` | 温暖、柔和、写作 |
| Everforest Light（常青森·浅） | `everforest-light` | 护眼、自然、长文 |
| Academic Paper（学术论文） | `academic-serif` | 学术、衬线、论文 |
| Ink Wash（水墨宣纸） | `ink-wash` | 国风、衬线、散文 |
| Notion Clean（极简笔记） | `notion-clean` | 极简、知识库、笔记 |
| WeChat Emerald（青翠公众号） | `wechat-emerald` | 公众号、排版、清新 |

### 深色主题（10 套）

| 主题 | ID | 风格标签 |
|---|---|---|
| Drake Ayu（阿玉暗夜）*(Typora 热门移植)* | `drake-ayu` | 靛蓝、琥珀金、编程 |
| Ursine Umbra（熊影暗夜）*(Typora 热门移植)* | `ursine-umbra` | Bear 风、衬线标题、写作 |
| Mdmdt Dark（极简暗夜）*(Typora 热门移植)* | `mdmdt-dark` | 极简、钴蓝、代码 |
| Catppuccin Mocha（猫布奇诺·摩卡） | `catppuccin-mocha` | 柔和、现代、编程 |
| Tokyo Night（东京之夜） | `tokyo-night` | 科技、冷静、代码 |
| Gruvbox Dark（复古暖暗） | `gruvbox-dark` | 复古、护眼、暖色 |
| Dracula（德古拉） | `dracula` | 经典、高对比、代码 |
| Rosé Pine（玫瑰松·暗夜） | `rose-pine` | 低饱和、氛围、写作 |
| Everforest Dark（常青森·深） | `everforest-dark` | 护眼、自然、长文 |
| Cyber Ink（赛博墨夜） | `cyber-ink` | 高对比、极客、霓虹 |

## 本地开发与校验（零第三方依赖）

```bash
# 校验全部主题格式、元信息与 CSS 变量完整性
npm run validate

# 生成 registry.json 并构建静态网页到 dist/
npm run build

# 启动本地主题库服务（http://127.0.0.1:4173，带 CORS 头）
# 可同时在浏览器预览网页展厅，或在 Plume 中填入该地址联调在线安装
npm run dev
```

## 投稿你的主题

欢迎提交 PR 分享你制作的主题！请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

本仓库及其内置脚本、精选主题均采用 [MIT License](LICENSE)。
