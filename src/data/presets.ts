import { AspectPreset, TextureType } from '../types/poster';

export const ASPECT_PRESETS: AspectPreset[] = [
  {
    id: 'xhs-3-4',
    name: '小红书竖图',
    tag: '社媒爆款',
    ratioLabel: '3 : 4',
    width: 810,
    height: 1080,
  },
  {
    id: 'auto-long',
    name: '自适应长海报',
    tag: '长文无截断',
    ratioLabel: '长图',
    width: 780,
    height: null,
  },
  {
    id: 'square-1-1',
    name: '朋友圈 / 方图',
    tag: '通用',
    ratioLabel: '1 : 1',
    width: 900,
    height: 900,
  },
  {
    id: 'story-9-16',
    name: '抖音 / 手机海报',
    tag: '竖屏全幅',
    ratioLabel: '9 : 16',
    width: 720,
    height: 1280,
  },
  {
    id: 'wide-16-9',
    name: '横版封面 / PPT',
    tag: '视频/演示',
    ratioLabel: '16 : 9',
    width: 1280,
    height: 720,
  },
  {
    id: 'wechat-cover',
    name: '公众号首图',
    tag: '2.35:1',
    ratioLabel: '2.35 : 1',
    width: 940,
    height: 400,
  },
  {
    id: 'og-cover',
    name: '博客 / OG 封面',
    tag: '技术文章',
    ratioLabel: '1.91 : 1',
    width: 1200,
    height: 630,
  },
  {
    id: 'a4-print',
    name: 'A4 竖版宣发',
    tag: '印刷比例',
    ratioLabel: '1 : 1.41',
    width: 840,
    height: 1188,
  },
];

export interface GradientPreset {
  id: string;
  name: string;
  css: string;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'mesh-aurora', name: '深海极光', css: 'radial-gradient(at 15% 20%, #4f46e5 0px, transparent 52%), radial-gradient(at 88% 18%, #ec4899 0px, transparent 48%), radial-gradient(at 72% 88%, #06b6d4 0px, transparent 50%), linear-gradient(135deg, #0b1020 0%, #111827 100%)' },
  { id: 'mesh-sunset', name: '落日流光', css: 'radial-gradient(at 0% 0%, #ff7e5f 0px, transparent 55%), radial-gradient(at 100% 0%, #8b5cf6 0px, transparent 55%), radial-gradient(at 100% 100%, #ec4899 0px, transparent 55%), linear-gradient(135deg, #f97316 0%, #7c3aed 100%)' },
  { id: 'soft-cloud', name: '苹果云雾', css: 'linear-gradient(145deg, #f3f4f8 0%, #e4e7f0 100%)' },
  { id: 'warm-cream', name: '奶油杏桃', css: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 45%, #fed7aa 100%)' },
  { id: 'mint-breeze', name: '清风薄荷', css: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 45%, #e0f2fe 100%)' },
  { id: 'peach-milk', name: '水蜜桃奶昔', css: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' },
  { id: 'lavender-dream', name: '莫兰迪紫雾', css: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)' },
  { id: 'dopamine-pop', name: '多巴胺撞色', css: 'linear-gradient(135deg, #fde047 0%, #fb923c 55%, #f472b6 100%)' },
  { id: 'obsidian', name: '黑曜鎏金', css: 'radial-gradient(circle at 80% 10%, #2b2316 0%, #0d0d0f 60%, #050506 100%)' },
  { id: 'midnight-blue', name: '午夜深蓝', css: 'linear-gradient(135deg, #090d16 0%, #1e293b 50%, #0f172a 100%)' },
  { id: 'blueprint', name: '普鲁士蓝图', css: 'linear-gradient(135deg, #0c2d5e 0%, #103a78 100%)' },
  { id: 'emerald-dark', name: '森系深翠', css: 'radial-gradient(at 20% 20%, #065f46 0px, transparent 55%), linear-gradient(135deg, #022c22 0%, #064e3b 100%)' },
  { id: 'paper-warm', name: '复古米纸', css: 'linear-gradient(180deg, #ede5d2 0%, #e4d9c0 100%)' },
  { id: 'rose-quartz', name: '樱花微醺', css: 'radial-gradient(at 10% 10%, #fda4af 0px, transparent 55%), radial-gradient(at 90% 90%, #f9a8d4 0px, transparent 55%), linear-gradient(135deg, #fff1f2 0%, #fce7f3 100%)' },
  { id: 'cyber-violet', name: '赛博电紫', css: 'radial-gradient(at 0% 100%, #7c3aed 0px, transparent 50%), radial-gradient(at 100% 0%, #06b6d4 0px, transparent 50%), linear-gradient(135deg, #0f0728 0%, #1e1b4b 100%)' },
  { id: 'ocean-glass', name: '冰川海盐', css: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 50%, #c7d2fe 100%)' },
  { id: 'crimson-noir', name: '暗红绒幕', css: 'radial-gradient(at 80% 20%, #991b1b 0px, transparent 55%), linear-gradient(145deg, #18090c 0%, #2d0a12 100%)' },
  { id: 'swiss-ivory', name: '瑞士象牙白', css: '#f5f2eb' },
];

export const TEXTURE_PRESETS: { id: TextureType; name: string }[] = [
  { id: 'none', name: '无纹理' },
  { id: 'dots', name: '精致点阵' },
  { id: 'grid', name: '极简方格' },
  { id: 'blueprint', name: '工程蓝图' },
  { id: 'diagonal', name: '斜纹线条' },
  { id: 'noise', name: '胶片颗粒' },
  { id: 'paper', name: '宣纸肌理' },
  { id: 'rings', name: '同心光环' },
  { id: 'waves', name: '极简波纹' },
  { id: 'cross', name: '十字坐标' },
];

export function getTextureSvgDataUri(type: TextureType, isDark: boolean): string | null {
  const stroke = isDark ? 'rgba(255,255,255,0.65)' : 'rgba(15,23,42,0.55)';
  const subtle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.22)';
  let svg = '';
  switch (type) {
    case 'none':
      return null;
    case 'dots':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='3' cy='3' r='1.5' fill='${stroke}'/></svg>`;
      break;
    case 'grid':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><path d='M 32 0 L 0 0 0 32' fill='none' stroke='${stroke}' stroke-width='0.8'/></svg>`;
      break;
    case 'blueprint':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><path d='M 16 0 L 0 0 0 16 M 32 0 L 32 80 M 48 0 L 48 80 M 64 0 L 64 80 M 0 32 L 80 32 M 0 48 L 80 48 M 0 64 L 80 64' fill='none' stroke='${subtle}' stroke-width='0.6'/><path d='M 80 0 L 0 0 0 80' fill='none' stroke='${stroke}' stroke-width='1.2'/></svg>`;
      break;
    case 'diagonal':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='20' height='20'><path d='M-5,5 l10,-10 M0,20 l20,-20 M15,25 l10,-10' stroke='${stroke}' stroke-width='0.9'/></svg>`;
      break;
    case 'noise':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='180' height='180' filter='url(%23n)' opacity='0.85'/></svg>`;
      break;
    case 'paper':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.04' numOctaves='4' result='noise'/><feDiffuseLighting in='noise' lighting-color='white' surfaceScale='1.6'><feDistantLight azimuth='45' elevation='60'/></feDiffuseLighting></filter><rect width='200' height='200' filter='url(%23p)'/></svg>`;
      break;
    case 'rings':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><circle cx='70' cy='70' r='26' fill='none' stroke='${subtle}' stroke-width='0.9'/><circle cx='70' cy='70' r='52' fill='none' stroke='${stroke}' stroke-width='0.8'/></svg>`;
      break;
    case 'waves':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='28'><path d='M0 14 Q 20 2, 40 14 T 80 14' fill='none' stroke='${stroke}' stroke-width='1'/></svg>`;
      break;
    case 'cross':
      svg = `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><path d='M18 14 V22 M14 18 H22' stroke='${stroke}' stroke-width='1.1' stroke-linecap='round'/></svg>`;
      break;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export interface BuiltinArtItem {
  id: string;
  name: string;
  category: 'cover' | 'sticker';
  buildSvg: (accent: string) => string;
}

/**
 * Pure offline, theme-adaptive vector illustrations & decorative graphics.
 * Zero network dependency, crisp at any export scale (1x/2x/3x/SVG).
 */
export const BUILTIN_ARTWORKS: BuiltinArtItem[] = [
  {
    id: 'art-orbital-tech',
    name: '星轨科技几何',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <radialGradient id="glow" cx="72%" cy="42%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="360" fill="url(#g1)"/>
      <rect width="800" height="360" fill="url(#glow)"/>
      <g fill="none" stroke="${accent}" stroke-opacity="0.35">
        <ellipse cx="560" cy="180" rx="220" ry="72" transform="rotate(-18 560 180)" stroke-width="1.5"/>
        <ellipse cx="560" cy="180" rx="150" ry="48" transform="rotate(-18 560 180)" stroke-width="1.2"/>
        <circle cx="560" cy="180" r="105" stroke-dasharray="6 8" stroke-width="1.2"/>
      </g>
      <circle cx="560" cy="180" r="46" fill="${accent}" fill-opacity="0.88"/>
      <circle cx="560" cy="180" r="24" fill="#ffffff" fill-opacity="0.9"/>
      <circle cx="380" cy="112" r="8" fill="#ffffff"/>
      <circle cx="715" cy="128" r="6" fill="${accent}"/>
      <g opacity="0.22" stroke="#ffffff" stroke-width="1">
        <line x1="60" y1="70" x2="260" y2="70"/>
        <line x1="60" y1="95" x2="190" y2="95"/>
        <rect x="60" y="240" width="90" height="52" rx="10" fill="none"/>
        <rect x="166" y="240" width="120" height="52" rx="10" fill="none"/>
      </g>
    </svg>`,
  },
  {
    id: 'art-bauhaus-blocks',
    name: '包豪斯几何海报',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <rect width="800" height="360" fill="#f5f0e6"/>
      <rect x="0" y="0" width="260" height="360" fill="#18181b"/>
      <circle cx="260" cy="180" r="130" fill="${accent}"/>
      <path d="M260 50 A130 130 0 0 0 260 310 Z" fill="#facc15"/>
      <rect x="440" y="55" width="140" height="140" fill="#18181b"/>
      <circle cx="510" cy="125" r="44" fill="#f5f0e6"/>
      <polygon points="620,305 745,75 745,305" fill="${accent}" opacity="0.85"/>
      <g stroke="#18181b" stroke-width="3">
        <line x1="440" y1="235" x2="745" y2="235"/>
        <line x1="440" y1="265" x2="640" y2="265"/>
        <line x1="440" y1="295" x2="580" y2="295"/>
      </g>
    </svg>`,
  },
  {
    id: 'art-zen-mountain',
    name: '东方远山意境',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7f5ee"/>
          <stop offset="100%" stop-color="#e5ebe5"/>
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#sky)"/>
      <circle cx="620" cy="105" r="46" fill="${accent}" fill-opacity="0.82"/>
      <path d="M0 280 Q 160 150 320 245 T 640 215 T 800 250 L 800 360 L 0 360 Z" fill="#8fa69b" fill-opacity="0.45"/>
      <path d="M0 310 Q 190 205 390 280 T 800 240 L 800 360 L 0 360 Z" fill="#3a5247" fill-opacity="0.65"/>
      <path d="M0 335 Q 240 265 480 315 T 800 295 L 800 360 L 0 360 Z" fill="#1e3129" fill-opacity="0.88"/>
      <rect x="78" y="64" width="28" height="28" rx="4" fill="none" stroke="#9f2b1f" stroke-width="2.2"/>
      <circle cx="92" cy="78" r="5" fill="#9f2b1f"/>
    </svg>`,
  },
  {
    id: 'art-aurora-waves',
    name: '流体极光波浪',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#111827"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
        <linearGradient id="w1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.9"/>
          <stop offset="50%" stop-color="#ec4899" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.9"/>
        </linearGradient>
      </defs>
      <rect width="800" height="360" fill="url(#bg)"/>
      <path d="M0 240 C 180 120, 340 310, 540 160 C 660 75, 740 160, 800 120 L 800 360 L 0 360 Z" fill="url(#w1)" opacity="0.45"/>
      <path d="M0 270 C 200 180, 380 330, 580 200 C 690 130, 750 200, 800 175 L 800 360 L 0 360 Z" fill="url(#w1)" opacity="0.7"/>
      <path d="M0 190 C 190 95, 390 280, 590 130 C 700 55, 760 115, 800 95" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
    </svg>`,
  },
  {
    id: 'art-editorial-grid',
    name: '极简建筑网格',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <rect width="800" height="360" fill="#fafafa"/>
      <g stroke="#e4e4e7" stroke-width="1">
        <line x1="160" y1="0" x2="160" y2="360"/><line x1="320" y1="0" x2="320" y2="360"/>
        <line x1="480" y1="0" x2="480" y2="360"/><line x1="640" y1="0" x2="640" y2="360"/>
        <line x1="0" y1="90" x2="800" y2="90"/><line x1="0" y1="180" x2="800" y2="180"/><line x1="0" y1="270" x2="800" y2="270"/>
      </g>
      <rect x="160" y="90" width="160" height="180" fill="${accent}" fill-opacity="0.14"/>
      <circle cx="480" cy="180" r="90" fill="${accent}"/>
      <circle cx="570" cy="180" r="90" fill="none" stroke="#18181b" stroke-width="2.5"/>
      <rect x="160" y="90" width="32" height="32" fill="#18181b"/>
    </svg>`,
  },
  {
    id: 'art-warm-sun',
    name: '暖阳手账插画',
    category: 'cover',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <rect width="800" height="360" fill="#fef7e6"/>
      <circle cx="400" cy="230" r="140" fill="${accent}" fill-opacity="0.22"/>
      <circle cx="400" cy="230" r="88" fill="${accent}" fill-opacity="0.88"/>
      <path d="M0 245 Q 200 205 400 245 T 800 235 L 800 360 L 0 360 Z" fill="#f5d0a9" fill-opacity="0.75"/>
      <path d="M0 285 Q 240 250 480 285 T 800 275 L 800 360 L 0 360 Z" fill="#d97706" fill-opacity="0.35"/>
      <g fill="${accent}">
        <circle cx="145" cy="90" r="6"/><circle cx="670" cy="76" r="8"/><circle cx="620" cy="128" r="4"/>
      </g>
    </svg>`,
  },
  {
    id: 'sticker-starburst',
    name: '爆款星芒徽章',
    category: 'sticker',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <polygon points="80,8 96,42 134,26 118,64 152,80 118,96 134,134 96,118 80,152 64,118 26,134 42,96 8,80 42,64 26,26 64,42" fill="${accent}"/>
      <circle cx="80" cy="80" r="34" fill="#ffffff" fill-opacity="0.92"/>
      <text x="80" y="87" text-anchor="middle" font-size="22" font-weight="800" fill="${accent}" font-family="sans-serif">NEW</text>
    </svg>`,
  },
  {
    id: 'sticker-stamp',
    name: '复古圆形印章',
    category: 'sticker',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r="70" fill="none" stroke="${accent}" stroke-width="5" stroke-dasharray="10 5"/>
      <circle cx="80" cy="80" r="56" fill="none" stroke="${accent}" stroke-width="2"/>
      <text x="80" y="75" text-anchor="middle" font-size="20" font-weight="800" fill="${accent}" font-family="serif">精选推荐</text>
      <text x="80" y="100" text-anchor="middle" font-size="11" letter-spacing="3" font-weight="700" fill="${accent}" font-family="sans-serif">FEATURED</text>
    </svg>`,
  },
  {
    id: 'sticker-ribbon',
    name: '高定角标缎带',
    category: 'sticker',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 72">
      <rect x="6" y="10" width="188" height="52" rx="26" fill="${accent}"/>
      <rect x="12" y="16" width="176" height="40" rx="20" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 4"/>
      <text x="100" y="43" text-anchor="middle" font-size="20" font-weight="800" fill="#ffffff" font-family="sans-serif">★ 干货收藏</text>
    </svg>`,
  },
  {
    id: 'sticker-sparkle',
    name: '流光四角星',
    category: 'sticker',
    buildSvg: (accent) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <path d="M70 10 C75 48, 92 65, 130 70 C92 75, 75 92, 70 130 C65 92, 48 75, 10 70 C48 65, 65 48, 70 10 Z" fill="${accent}"/>
      <path d="M112 18 C114 30, 120 36, 132 38 C120 40, 114 46, 112 58 C110 46, 104 40, 92 38 C104 36, 110 30, 112 18 Z" fill="${accent}" opacity="0.65"/>
    </svg>`,
  },
];

export function artworkToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface MarkdownSample {
  id: string;
  name: string;
  desc: string;
  themeId: string;
  layoutMode: 'card' | 'fullbleed' | 'editorial' | 'infographic' | 'quote';
  aspectPresetId: string;
  heroIcon: string;
  badgeText: string;
  markdown: string;
}

export const MARKDOWN_SAMPLES: MarkdownSample[] = [
  {
    id: 'product-launch',
    name: '产品发布海报',
    desc: '高颜值现代卡片 · 图标混排 + 亮点清单',
    themeId: 'apple-editorial',
    layoutMode: 'card',
    aspectPresetId: 'xhs-3-4',
    heroIcon: 'lucide:sparkles',
    badgeText: 'PRODUCT LAUNCH · 2026',
    markdown: `# 用 Markdown 一键生成设计师级海报

无需打开复杂设计软件，把你的灵感、笔记与核心观点写下来，==自动排版成高质感视觉海报==。

> 好的排版不是堆砌装饰，而是让每一条信息都拥有清晰的视觉呼吸感。

## :icon[lucide:zap]: 核心亮点一览

- **纯离线本地运行**：无网络也能秒开出图，隐私安全零上传
- **丰富预置素材库**：内置数千个矢量图标、渐变与艺术纹理
- **多比例一键适配**：小红书 3:4、朋友圈 1:1、公众号封面随心切换
- **自动排版 + 自由微调**：字体、字号、配色、贴纸与上传图片灵活掌控

## :icon[lucide:layers]: 支持的导出能力

支持 **PNG / JPEG / WebP / SVG** 多格式导出，最高 **3x 超清分辨率**，也支持长文用 \`---\` 自动分页批量打包。`,
  },
  {
    id: 'infographic-guide',
    name: '信息图干货卡',
    desc: '自动拆分为编号视觉模块 · 知识科普神器',
    themeId: 'botanical-mint',
    layoutMode: 'infographic',
    aspectPresetId: 'xhs-3-4',
    heroIcon: 'lucide:compass',
    badgeText: 'INFOGRAPHIC · 效率指南',
    markdown: `# 高效内容创作的 4 个核心步骤

把零散想法快速沉淀为可传播的高颜值图文作品，只需遵循这四个固定环节：

## :icon[lucide:lightbulb]: 提炼核心结论
先写下一句最有传播力的主标题与核心观点，让读者在 **3 秒内** 看懂价值。

## :icon[lucide:layout-grid]: 结构化拆解要点
用二级标题和短列表组织 3–4 个关键模块，避免大段密密麻麻的纯文字墙。

## :icon[lucide:palette]: 统一视觉与图标
挑一套契合气质的主题色，为每个要点配上清晰的矢量图标与 ==重点高亮==。

## :icon[lucide:download]: 按平台比例高清输出
小红书选 **3:4**，朋友圈选 **1:1**，公众号选 **2.35:1**，2x 高清一键落盘。`,
  },
  {
    id: 'tech-note',
    name: '极客技术卡片',
    desc: '暗黑终端窗口 + 代码高亮 + 数学公式',
    themeId: 'cyber-terminal',
    layoutMode: 'card',
    aspectPresetId: 'auto-long',
    heroIcon: 'lucide:terminal',
    badgeText: 'DEV NOTES · V2.0',
    markdown: `# 前端渲染引擎性能优化清单

在本地桌面端实现 ==60fps 实时预览与 3x 无损导图== 的关键架构实践：

## :icon[lucide:cpu]: 零网络请求离线图标

\`\`\`ts
import { addCollection } from '@iconify/react';
import lucideIcons from '@iconify-json/lucide/icons.json';

// 启动时直接注册本地矢量集合，完全离线
addCollection(lucideIcons);
\`\`\`

## :icon[lucide:gauge]: 缩放保真公式

最终像素分辨率遵循：

$$W_{\\text{export}} = W_{\\text{canvas}} \\times \\text{DPR}, \\quad \\text{DPR} \\in \\{1, 2, 3\\}$$

- 使用 SVG 矢量纹理替代位图平铺，3x 导出边缘依然锐利
- 本地上传图片直接转 DataURL，彻底消除跨域污染`,
  },
  {
    id: 'editorial-quote',
    name: '东方美学金句',
    desc: '大留白引语海报 · 书摘与公众号金句',
    themeId: 'zen-ink',
    layoutMode: 'quote',
    aspectPresetId: 'square-1-1',
    heroIcon: 'lucide:feather',
    badgeText: '每日书摘 · READING',
    markdown: `# 少即是多，留白即克制

真正高级的视觉表达，不在于往画面里塞进多少华丽的元素，而在于==删去一切多余之后，依然令人过目难忘的力量==。

保持清晰的结构、克制的配色与舒适的字距，文字本身就是最美的图形。`,
  },
  {
    id: 'multi-page-xhs',
    name: '多页小红书轮播',
    desc: '用 --- 分隔自动生成多张连贯卡片并支持 ZIP 批量导出',
    themeId: 'neo-brutalism',
    layoutMode: 'card',
    aspectPresetId: 'xhs-3-4',
    heroIcon: 'lucide:flame',
    badgeText: '小红书多图 · 第 1 辑',
    markdown: `# 3 分钟做出小红书爆款知识卡片

写完 Markdown 直接按 \`---\` 自动拆成多张 3:4 竖版卡片，一键打包 ZIP 导出！

> 左滑查看完整排版秘籍 →

- :icon[lucide:check-circle]: **零设计基础**：12 套设计师主题一键套用
- :icon[lucide:check-circle]: **离线可用**：无需登录、无水印、不限次数
- :icon[lucide:check-circle]: **自由微调**：贴纸、上传图片、图标随意搭配

---

## :icon[lucide:wand-2]: 爆款封面 3 个黄金法则

1. **标题一定要大且短**：控制在 12 个字以内，用 \`==高亮==\` 突出核心词
2. **留足呼吸感边距**：卡片内边距保持在 36–48px，视觉瞬间清爽
3. **配一个醒目图标或封面图**：在左侧「图标」或「图片」面板一键添加

---

## :icon[lucide:rocket]: 立即导出你的作品

点击右上角 **「批量导出 ZIP」**，自动按页码命名输出 2x 高清 PNG / WebP / JPEG！

- 支持自定义水印与作者签名
- 支持底部离线生成扫码二维码
- 工程文件可保存为本地 JSON，下次随时继续微调`,
  },
];
