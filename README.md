# MDwiki

**English** | [中文](#中文文档)

A 100% static, single-file CMS/Wiki built with vanilla JavaScript and HTML5. No server required — just drop the HTML file anywhere and start writing.

> See http://www.mdwiki.info for the original documentation.

---

## Features

- **Zero server dependencies** — Runs entirely in the browser
- **Single HTML file** — Entire application compiles into one self-contained file
- **Markdown-powered** — Write content in Markdown with GitHub Flavored Markdown support
- **Responsive design** — Bootstrap 5 for mobile-first layouts
- **Plugin system** — Extensible via Gimmick plugins
- **Modern build** — Vite for fast development and optimized production builds
- **XSS hardened** — DOMPurify sanitization on all user-controlled content, URL whitelisting, iframe sandboxing

---

## Quick Start

### Prerequisites

- Node.js >= 18
- npm

### Installation

```bash
git clone https://github.com/Dynalon/mdwiki.git
cd mdwiki
npm install
npm run build
```

### Build Variants

| Variant | Command | Output | Description |
|---------|---------|--------|-------------|
| fat | `npm run build:fat` | `dist/mdwiki.html` | All scripts inlined (offline capable) |
| slim | `npm run build:slim` | `dist/mdwiki-slim.html` | CDN references (smaller size) |
| debug | `npm run build:debug` | `dist/mdwiki-debug.html` | Unminified with debug logging |
| all | `npm run build` | All three | Builds all variants |

---

## Development

```bash
npm run watch          # Start Vite dev server with HMR
npm test               # Run Playwright tests
npm run test:ui        # Open Playwright UI
npm run prettier:write # Format code
```

---

## Architecture

### Tech Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| Vite | 8.0.x | Build tool |
| Bootstrap | 5.3.x | UI framework |
| DOMPurify | 3.2.x | XSS sanitization |
| Prism.js | 1.29.x | Syntax highlighting |
| Playwright | 1.59.x | Testing framework |
| Marked | vendored | Markdown parser |

### Project Structure

```
mdwiki/
├── js/
│   ├── mdwiki.js          # Application entry point
│   ├── init.js             # $.md namespace initialization
│   ├── main.js             # Core logic: markdown fetch, transform, navigation
│   ├── stage.js            # Stage pipeline system
│   ├── modules.js          # Gimmick registration & dispatch
│   ├── bootstrap.js        # Bootstrap UI integration
│   ├── basic_skeleton.js   # DOM skeleton construction
│   ├── util.js             # Utility functions
│   ├── logging.js          # Logger
│   ├── marked.js           # Markdown parser (vendored)
│   └── gimmicks/           # Plugin system
│       ├── alerts.js       # Paragraph alert styling
│       ├── carousel.js     # Image carousel
│       ├── chart.js        # Chart.js integration
│       ├── gist.js         # GitHub Gist embed
│       ├── iframe.js       # Generic iframe embed
│       ├── math.js         # MathJax integration
│       ├── prism.js        # Code syntax highlighting
│       ├── themechooser.js # Bootstrap theme switcher
│       ├── youtube_embed.js# YouTube video embed
│       └── yuml.js         # yUML diagram embed
├── extlib/                 # Vendored external libraries
│   ├── js/
│   │   ├── bootstrap-5.3.3.bundle.min.js
│   │   ├── dompurify-3.2.4.min.js
│   │   └── prism.1.4.1.min.js
│   └── css/
│       ├── bootstrap-5.3.3.min.css
│       └── prism.1.4.1.default.min.css
├── tests/                  # Playwright E2E tests
├── dist/                   # Build output
├── index.html              # HTML template
├── vite-build.js           # Vite build configuration
└── package.json
```

### Stage Pipeline

MDwiki uses a stage-based execution system. Each stage runs to completion before the next begins:

```
init → load → transform → ready → skel_ready → bootstrap → pregimmick → gimmick → postgimmick → all_ready → final_tests
```

Subscribers register callbacks on stages via `$.md.stage(name).subscribe(fn)`. Each callback receives a `done()` function that must be called to signal completion. A 2.5-second timeout guards against stalled callbacks.

### Gimmick System

Gimmicks are plugins activated by markdown link syntax:

```markdown
[gimmick:youtube](https://www.youtube.com/watch?v=dQw4w9WgXcQ)
[gimmick:chart]({chartType:"bar", labelColumn:"Name", dataColumns:["Score"]})
[gimmick:iframe](https://example.com/embed)
[gimmick:themechooser]()
```

Two registration modes:

| Mode | Registration | Execution | Examples |
|------|-------------|-----------|---------|
| `load` | `module.load` subscribes to stages | Automatic on page load | youtube, alerts, prism |
| `once` | `$.md.linkGimmick()` registers link triggers | Triggered when matching link found | iframe, gist, chart, carousel, theme |

---

## Security

This version includes a comprehensive security hardening against XSS and injection attacks.

### DOMPurify Integration

All markdown-rendered HTML is sanitized through [DOMPurify](https://github.com/cure53/DOMPurify) 3.2.x before insertion into the DOM. This covers:

- Main page content (`transformMarkdown` output)
- External includes (`[include]` and `[preview:]` links)
- Navigation bar (`navigation.md` rendering)
- Footer text (`config.json` → `additionalFooterText`)
- Anchor characters (`anchorCharacter`, `tocAnchor`)
- GitHub Gist embedded content

### URL Whitelisting

The `iframe` gimmick only accepts `https://` and `http://` URLs — `javascript:` and `data:` URIs are rejected. All iframes are sandboxed with `allow-scripts allow-same-origin allow-forms`.

### Script Injection Prevention

- The `gist` gimmick hardcodes the GitHub Gist domain — user-provided `scheme`/`path` options are no longer accepted
- Gist IDs are validated against `/^[a-zA-Z0-9\-]+$/`
- `$.md.registerCss()` uses DOM API (`createElement`) instead of HTML string concatenation
- Script tag extraction from `navigation.md` has been removed entirely

### Dead CDN Replacement

| Original URL | Status | Replacement |
|-------------|--------|-------------|
| `cdn.mathjax.org/mathjax/latest/MathJax.js` | Domain retired 2017 | `cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js` |
| `raw.azureedge.net/.../prism.1.4.1.min.js` | Domain decommissioned | `cdn.jsdelivr.net/npm/prismjs@1.29.0/prism.min.js` |

---

## Configuration

Create `config.json` in your wiki root:

```json
{
  "title": "My Wiki",
  "useSideMenu": true,
  "lineBreaks": "gfm",
  "additionalFooterText": "",
  "anchorCharacter": "&para;",
  "tocAnchor": "[ &uarr; ]"
}
```

---

## Changelog

### v0.7.1 — Security Hardening & Bug Fixes

**Security (Critical)**
- Integrate DOMPurify 3.2.4 — sanitize all user-controlled `innerHTML` assignments
- Remove script tag extraction from `navigation.md` rendering (XSS vector)
- Add URL protocol whitelist to `iframe` gimmick (`https://`/`http://` only) + `sandbox` attribute
- Hardcode GitHub Gist domain in `gist` gimmick — prevent user override of `scheme`/`path`
- Add gist ID validation regex `/^[a-zA-Z0-9\-]+$/`
- Replace `$.md.registerCss()` HTML string concatenation with DOM API
- Sanitize GitHub Gist embedded content via DOMPurify

**Bug Fixes (High)**
- Fix `yuml.js` ReferenceError — `links` was undefined, changed to `link` (function was completely broken)
- Replace retired `cdn.mathjax.org` CDN with `cdn.jsdelivr.net/npm/mathjax@3`
- Replace dead `raw.azureedge.net` CDN in slim build with `cdn.jsdelivr.net/npm/prismjs@1.29.0`
- Fix premature `done()` call in `subscribeLinkTrigger` — gimmick callbacks now receive and call `done()` themselves
- Fix `$link[0]` treating native DOM element as jQuery object — changed to `$link`
- Fix `stage.reset()` not clearing `events` array — prevented gimmick duplicate execution on re-navigation
- Fix `getGimmickLinkParts` `throw` breaking all subsequent gimmick registration — now returns `null` gracefully

**Bug Fixes (Medium)**
- Add null check in `hasMarkdownFileExtension()` — prevent TypeError on undefined `str`
- Add `return false` to `isSpecialLink()` — was returning `undefined` instead of `false`
- Add try-catch around `decodeURIComponent()` — prevent URIError on malformed hash fragments
- Fix ReDoS regex in `alerts.js` — `(:|!)+.*` replaced with anchored `^trigger[:!]`
- Fix CSS invalid values — `max-width: !important` and `background-color: !important` (missing property values)

**Consistency**
- Add `done` parameter to all 8 `linkGimmick` callbacks to match pipeline contract
- Rename inner `done` → `stageDone` in nested subscribes (themechooser, chart) to avoid variable shadowing

### v0.7.0 — March 2024

- Removed footer and footer obligation
- Removed gimmicks that are no longer working
- Fix XSS issue (partial)
- Drop master branch with semi-typescript rewrite
- Main branch now builds from js-only 0.6.3 branch
- Add package-lock.json
- Add prettier and reformat code
- Add npm run targets

---

## License

GPLv3 — See [LICENSE.txt](LICENSE.txt)

---

# 中文文档

## 简介

MDwiki 是一个 100% 静态的单文件 CMS/Wiki 系统，完全运行在客户端浏览器中，无需任何服务端支持。

> 原始文档请访问 http://www.mdwiki.info

---

## 特性

- **零服务端依赖** — 完全在浏览器中运行
- **单 HTML 文件** — 整个应用编译为一个自包含文件
- **Markdown 驱动** — 支持 GitHub Flavored Markdown
- **响应式设计** — Bootstrap 5 移动优先布局
- **插件系统** — 通过 Gimmick 插件扩展功能
- **现代构建** — Vite 快速开发与生产构建
- **XSS 加固** — DOMPurify 全覆盖、URL 白名单、iframe 沙箱

---

## 快速开始

### 环境要求

- Node.js >= 18
- npm

### 安装

```bash
git clone https://github.com/Dynalon/mdwiki.git
cd mdwiki
npm install
npm run build
```

### 构建变体

| 变体 | 命令 | 输出 | 说明 |
|------|------|------|------|
| fat | `npm run build:fat` | `dist/mdwiki.html` | 所有脚本内联（可离线使用） |
| slim | `npm run build:slim` | `dist/mdwiki-slim.html` | CDN 引用（体积更小） |
| debug | `npm run build:debug` | `dist/mdwiki-debug.html` | 未压缩，带调试日志 |
| all | `npm run build` | 全部三个 | 构建所有变体 |

---

## 开发

```bash
npm run watch          # 启动 Vite 开发服务器（支持 HMR）
npm test               # 运行 Playwright 测试
npm run test:ui        # 打开 Playwright UI
npm run prettier:write # 格式化代码
```

---

## 架构

### 技术栈

| 组件 | 版本 | 用途 |
|------|------|------|
| Vite | 8.0.x | 构建工具 |
| Bootstrap | 5.3.x | UI 框架 |
| DOMPurify | 3.2.x | XSS 防护 |
| Prism.js | 1.29.x | 代码高亮 |
| Playwright | 1.59.x | 测试框架 |
| Marked | 内置 | Markdown 解析器 |

### 阶段管道

MDwiki 使用基于阶段的执行系统，每个阶段完成后才进入下一个：

```
init → load → transform → ready → skel_ready → bootstrap → pregimmick → gimmick → postgimmick → all_ready → final_tests
```

### Gimmick 系统

Gimmick 是通过 Markdown 链接触发的插件：

```markdown
[gimmick:youtube](https://www.youtube.com/watch?v=dQw4w9WgXcQ)
[gimmick:chart]({chartType:"bar", labelColumn:"名称", dataColumns:["分数"]})
[gimmick:iframe](https://example.com/embed)
[gimmick:themechooser]()
```

---

## 安全

本版本包含全面的 XSS 和注入攻击防护加固。

### DOMPurify 集成

所有 Markdown 渲染的 HTML 在插入 DOM 前均通过 [DOMPurify](https://github.com/cure53/DOMPurify) 3.2.x 进行净化，覆盖：主页面内容、外部 include、导航栏、页脚文本、锚点字符、GitHub Gist 嵌入内容。

### URL 白名单

`iframe` gimmick 仅接受 `https://` 和 `http://` 协议的 URL，`javascript:` 和 `data:` URI 会被拒绝。所有 iframe 均添加 `sandbox` 属性。

### 脚本注入防护

- `gist` gimmick 硬编码 GitHub Gist 域名，用户无法覆盖 `scheme`/`path`
- `$.md.registerCss()` 使用 DOM API 替代 HTML 字符串拼接
- `navigation.md` 中的 script 标签提取已完全移除

---

## 配置

在 Wiki 根目录创建 `config.json`：

```json
{
  "title": "我的 Wiki",
  "useSideMenu": true,
  "lineBreaks": "gfm",
  "additionalFooterText": "",
  "anchorCharacter": "&para;",
  "tocAnchor": "[ &uarr; ]"
}
```

---

## 更新日志

### v0.7.1 — 安全加固与 Bug 修复

**安全（Critical）**
- 集成 DOMPurify 3.2.4 — 净化所有用户可控 innerHTML 赋值
- 移除 navigation.md 渲染中的 script 标签提取（XSS 向量）
- iframe gimmick 添加 URL 协议白名单 + sandbox 属性
- gist gimmick 硬编码 GitHub Gist 域名，禁止用户覆盖 scheme/path
- 添加 gist ID 正则校验
- registerCss 改用 DOM API 替代 HTML 字符串拼接
- GitHub Gist 嵌入内容通过 DOMPurify 净化

**Bug 修复（High）**
- 修复 yuml.js ReferenceError — `links` 未定义改为 `link`（之前完全不可用）
- 替换已废弃的 cdn.mathjax.org CDN 为 jsdelivr
- 替换 slim 构建中已下线的 raw.azureedge.net CDN
- 修复 subscribeLinkTrigger 中 done() 过早调用
- 修复 $link[0] 将原生 DOM 元素当作 jQuery 对象访问
- 修复 stage.reset() 未清除 events 数组（导航时 gimmick 重复执行）
- 修复 getGimmickLinkParts throw 中断所有后续 gimmick 注册

**Bug 修复（Medium）**
- hasMarkdownFileExtension 添加 null 检查
- isSpecialLink 添加 return false
- decodeURIComponent 添加 try-catch
- 修复 alerts.js ReDoS 正则
- 修复 CSS 无效值 `max-width: !important` 等

**一致性**
- 所有 8 个 linkGimmick 回调添加 done 参数
- 嵌套 subscribe 中 done 重命名为 stageDone 避免变量遮蔽

### v0.7.0 — 2024 年 3 月

- 移除页脚和页脚义务
- 移除不再可用的 gimmick
- 修复 XSS 问题（部分）
- 代码格式化与构建系统更新

---

## 许可证

GPLv3 — 详见 [LICENSE.txt](LICENSE.txt)
