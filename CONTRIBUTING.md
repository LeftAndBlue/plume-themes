# 贡献 Plume 主题指南

感谢你为 Plume 贡献主题！所有主题均为**单文件 CSS**，可直接在 Plume 中导出、编辑与热重载。

## 1. 创建主题

最快的方式是直接在 Plume 中：

1. 打开 **主题 → 新建自定义主题…**，基于 `white`（浅色）或 `night`（深色）调整配色与附加 CSS。
2. 点击 **导出 .css**，得到一个自带 `/* @plume-theme ... */` 元信息头和 `:root[data-theme="<id>"]` 变量的 CSS 文件。
3. 按下方规范补充元信息，放入 `themes/<id>.css`。

## 2. 文件名与 ID 规范

- 文件名必须为 `<id>.css`，放在 `themes/` 目录下。
- `<id>` 仅允许小写字母、数字、连字符 `-`、下划线 `_`，以字母或数字开头，长度 1–48。
- 不能与 Plume 的 14 套内置主题或 `base` 重名：`white`、`sepia`、`vue`、`night`、`github`、`newsprint`、`pixyll`、`gothic`、`lapis`、`orangeheart`、`solarized`、`drake`、`nord`、`onedark`、`base`。
- 文件体积上限为 `512 KB`，禁止外链恶意脚本或超大 base64 图片。

## 3. `@plume-theme` 元信息头

在文件顶部添加如下注释块（必填：`name`、`author`、`version`、`base`、`dark`、`description`）：

```css
/* @plume-theme
 * name: 薄荷晨光
 * name-en: Mint Dawn
 * author: YourName
 * version: 1.0.0
 * base: white
 * dark: false
 * tags: light, fresh, minimal
 * description: 清爽低饱和度的浅色薄荷写作主题。
 * description-en: Clean low-saturation light mint theme for writing.
 * license: MIT
 */
```

## 4. 必需的 CSS 变量

主题必须包含 `:root[data-theme="<id>"] { ... }` 选择器，并至少定义以下变量（建议完整覆盖全套 Plume 变量，含代码高亮 `--syn-*`）：

- `--bg`、`--bg-soft`、`--chrome-bg`
- `--text`、`--heading`、`--accent`、`--border`
- `--code-bg`、`--quote-bar`、`--syn-keyword`

如需针对标题、引用、表格、代码块做个性化排版微调，请在变量块之后添加：

```css
/* @plume-custom-css */
:root[data-theme="your-id"] .cm-heading-1 {
  letter-spacing: 0.02em;
}
```

## 5. 本地校验与提交流程

```bash
npm run validate   # 检查元信息、ID、必需变量与体积
npm run build      # 生成 registry.json 与 dist/
npm run dev        # 本地预览网页展厅并可在 Plume 中填 http://127.0.0.1:4173 实测
```

确认通过后提交 PR，CI 会自动运行 `validate` 与 `build`。合入 `main` 分支后，GitHub Pages 网页展厅与 `registry.json` 将自动更新。
