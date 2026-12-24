# 墨绘 Poster Studio · 离线 Markdown 海报工坊

一款**100% 纯离线、零 AI 依赖、开箱即用**的 Markdown 海报排版生成桌面端软件（支持打包 Windows `.exe` / `.msi` 与 macOS `.dmg`）。

---

## 下载与升级

[下载最新版安装包](https://github.com/scsagentclub/md-poster-studio/releases/latest) · [查看全部版本](https://github.com/scsagentclub/md-poster-studio/releases)

Windows x64 提供安装向导、便携版和 MSI。macOS 提供 Apple Silicon 版 DMG。升级前可点击「保存工程」备份当前作品。v1.0.1 能直接读取原有草稿和 v1 工程。

### v1.0.1 体积与内存优化

- 随安装包提供 9,199 个图标和 270 个别名。名称可即时搜索，SVG 图形按需从本地解压。公式、代码高亮和导出模块也在本地按需加载。
- Chromium 界面语言资源保留简体中文、繁体中文和英文。其他语言环境下部分内置提示会回退到英文。海报正文仍可使用系统提供的多语言字体。
- 拖动贴纸按画面刷新频率更新。自动保存合并连续编辑，切页和缩放不重写草稿。若图片超过本地草稿容量，会提示另存工程。
- 桌面版批量导出先选保存位置，再按页写入 ZIP。完成后才替换目标文件。图片尺寸、质量选项和导出倍率保持不变。

## 核心特性

1. **Markdown 自动排版 & 5 种高上限版式**
   - 支持标准 Markdown、GFM 表格、`==荧光高亮==`、KaTeX 数学公式、Highlight.js 离线代码高亮、内联矢量图标 `:icon[lucide:rocket]:` 以及 `---` 多页轮播拆分。
   - 内置 **5 种布局骨架**：经典居中卡片、全画幅满版海报、社论报刊、**信息图分块网格**（自动将 `##` 拆成编号视觉卡片）、极简金句引语。
   - 内置 **12 套设计师级主题**：苹果极简白、瑞士国际网格、极光毛玻璃、多巴胺潮酷风、复古报刊杂志、高定黑金海报、极客暗黑终端、东方雅韵宣纸、奶油手账便签、建筑工程蓝图、清新薄荷森系、落日流光渐变。
2. **海量 100% 离线默认图标与图库**
   - 内置 **6,000+ 离线高清矢量 SVG 图标**（`Lucide` 极简线性 1500+、`Fluent Emoji` 彩色插画 1500+、`Simple Icons` 品牌科技 Logo 3000+），支持**中英文双语即时检索**。
   - 每个图标支持三种用法：设为海报主徽标、作为可自由拖拽贴纸放上画布、或插入 Markdown 正文混排。
   - 内置 **18 款高级弥散渐变**、**10 款矢量艺术纹理叠层**（网格/点阵/蓝图/宣纸/颗粒等）、**6 款主题自适应矢量封面插画**与 **4 款装饰印章贴纸**。
3. **本地图片上传（零跨域、纯离线）**
   - 支持上传本地图片作为：**封面主图**（顶部通栏 / 内嵌圆角 / 左图右文 / 全幅铺底 + 高度/焦点/亮度微调）、**自定义画布背景图**（支持毛玻璃模糊与暗化遮罩）、**品牌 Logo**、**正文插图**（支持直接拖拽进编辑器）以及**可自由拖拽图片贴纸**。
4. **文字自定义 & 自由微调**
   - 内置 6 套中英文风格字体组合，并支持**一键读取电脑本地已安装字体**或手动输入任意系统字体名。
   - 支持字号、主标题倍率、行高、字距、段距、对齐方式、标题/正文/强调色/底色独立覆盖。
   - 自由贴纸层支持添加自由文字、胶囊徽章、矢量图标、上传贴图与**离线二维码**，支持画布上直接拖拽、缩放、旋转、磁吸居中参考线、双击改字与方向键 1px 微调。
5. **长宽比预设 & 多格式高清导出**
   - 内置 8 大平台比例预设（小红书 3:4、自适应长海报、朋友圈 1:1、抖音 9:16、横版 16:9、公众号首图 2.35:1、博客 OG 封面、A4 竖版），支持自定义像素宽高、横竖翻转及固定比例超长文字自动缩放防截断。
   - 支持导出 **PNG / JPEG（质量可调）/ WebP / SVG**，支持 **1x / 2x / 3x 超清倍率**、一键复制剪贴板、多页卡片一键打包 **ZIP**、以及离线工程 `.mdposter.json` 保存与重新导入。

---

## 快速开发与启动

```bash
# 1. 安装依赖（需 Node.js >= 20）
npm install

# 2. 浏览器开发预览模式
npm run dev

# 3. 桌面端 Electron 开发模式
npm run electron:dev
```

---

## 回归测试

`npm test` 校验所有离线 SVG、别名和 KaTeX 字体。开发与构建命令会自动生成本地资源，生成目录无需提交。

`npm run test:desktop` 在有图形界面的环境中启动隔离的 Electron 测试窗口，禁用网络请求并验证旧工程恢复、贴纸拖动、撤销重做、自动保存和多页导出。

## 打包 Windows `.exe` / `.msi` 离线安装包

> 所有图标库、公式字体、代码高亮样式、SVG 纹理与插画均已打包到本地静态资源中，生成的桌面客户端**无需联网即可完整使用全部功能**。

### 方式一：在 Windows 电脑本地直接打包

```bash
npm install

# 仅打包 Windows .exe（NSIS 安装包 + 绿色便携版）
npm run pack:win:exe

# 仅打包 Windows .msi 安装包
npm run pack:win:msi

# 一次性打包 .exe 安装包 + .msi 安装包 + 绿色便携版 .exe
npm run pack:win:all
```

> **国内网络加速提示（Windows PowerShell）**：如果下载 Electron 二进制较慢，先设置镜像环境变量再执行打包：
> ```powershell
> $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
> $env:ELECTRON_BUILDER_BINARIES_MIRROR="https://npmmirror.com/mirrors/electron-builder-binaries/"
> npm install && npm run pack:win:all
> ```

打包产物位于 `release/` 目录：
- `MD-Poster-Studio-Setup-1.0.1.exe`（Windows 安装向导版）
- `MD-Poster-Studio-1.0.1.msi`（Windows MSI 安装包）
- `MD-Poster-Studio-Portable-1.0.1.exe`（免安装绿色单文件版）

### 方式二：无 Windows 电脑？用内置 GitHub Actions 自动云端出包

项目已内置 `.github/workflows/build-release.yml`，将代码推送到 GitHub 后，在仓库的 **Actions → Build Offline Desktop Installers** 点击 **Run workflow**，即可自动产出 Windows `.exe` / `.msi` 与 macOS `.dmg` 安装包供直接下载。

---

## 开源协议

项目采用 **MIT License**，全部内置依赖与素材库均为 MIT / Apache-2.0 / BSD 商业友好协议，可放心进行二次开发与商业产品化。
