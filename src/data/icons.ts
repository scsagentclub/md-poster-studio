import { addCollection, getIcon } from '@iconify/react';
import type { IconifyJSON } from '@iconify/types';
import lucideData from '@iconify-json/lucide/icons.json';

// Register Lucide synchronously so core icons & Markdown inline icons work immediately offline
const lucideJson = lucideData as unknown as IconifyJSON;
addCollection(lucideJson);

export type IconPackId = 'lucide' | 'simple-icons' | 'fluent-emoji-flat';

export interface IconPackMeta {
  id: IconPackId;
  name: string;
  desc: string;
  countHint: string;
  colorable: boolean;
}

export const ICON_PACKS: IconPackMeta[] = [
  {
    id: 'lucide',
    name: '极简线性',
    desc: '现代高颜值 UI 与排版矢量图标（可自定义颜色）',
    countHint: '1500+',
    colorable: true,
  },
  {
    id: 'fluent-emoji-flat',
    name: '彩色插画 Emoji',
    desc: '扁平彩色矢量表情与生活/科技元素贴纸',
    countHint: '1500+',
    colorable: false,
  },
  {
    id: 'simple-icons',
    name: '品牌与科技 Logo',
    desc: 'GitHub / 微信 / 小红书 / Python / AI 等品牌图标',
    countHint: '3000+',
    colorable: true,
  },
];

const loadedPacks: Partial<Record<IconPackId, IconifyJSON>> = {
  lucide: lucideJson,
};

const iconNamesCache: Partial<Record<IconPackId, string[]>> = {
  lucide: Object.keys(lucideJson.icons),
};

export async function ensureIconPackLoaded(packId: IconPackId): Promise<string[]> {
  if (iconNamesCache[packId]) return iconNamesCache[packId]!;

  let mod: { default: unknown };
  if (packId === 'simple-icons') {
    mod = await import('@iconify-json/simple-icons/icons.json');
  } else if (packId === 'fluent-emoji-flat') {
    mod = await import('@iconify-json/fluent-emoji-flat/icons.json');
  } else {
    return iconNamesCache.lucide!;
  }

  const json = mod.default as IconifyJSON;
  addCollection(json);
  loadedPacks[packId] = json;
  const names = Object.keys(json.icons);
  iconNamesCache[packId] = names;
  return names;
}

export function getLoadedIconNames(packId: IconPackId): string[] {
  return iconNamesCache[packId] ?? [];
}

/**
 * Render any registered Iconify icon to raw inline <svg> string for Markdown HTML & crisp SVG/PNG export.
 */
export function renderOfflineIconSvg(fullName: string, size = 18): string {
  const iconData = getIcon(fullName);
  if (!iconData) {
    return `<span class="md-inline-icon-fallback">[${fullName}]</span>`;
  }
  const w = iconData.width ?? 24;
  const h = iconData.height ?? 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${size}" height="${size}" class="md-inline-icon" aria-hidden="true">${iconData.body}</svg>`;
}

/**
 * Curated high-frequency icons for quick discovery without searching.
 */
export const FEATURED_ICONS: Record<IconPackId, string[]> = {
  lucide: [
    'sparkles', 'rocket', 'flame', 'zap', 'star', 'heart', 'crown', 'award',
    'lightbulb', 'compass', 'target', 'trophy', 'gem', 'feather', 'bookmark', 'book-open',
    'layers', 'layout-grid', 'palette', 'pen-tool', 'wand-2', 'brush', 'camera', 'image',
    'code-2', 'terminal', 'cpu', 'database', 'globe', 'wifi', 'shield-check', 'lock',
    'check-circle', 'alert-triangle', 'info', 'help-circle', 'bell', 'megaphone', 'calendar', 'clock',
    'trending-up', 'bar-chart-3', 'pie-chart', 'dollar-sign', 'wallet', 'shopping-bag', 'gift', 'tag',
    'users', 'user-check', 'message-circle', 'mail', 'send', 'share-2', 'link-2', 'qr-code',
    'coffee', 'music', 'headphones', 'film', 'sun', 'moon', 'cloud', 'leaf',
    'map-pin', 'navigation', 'plane', 'briefcase', 'graduation-cap', 'stethoscope', 'wrench', 'settings',
  ],
  'fluent-emoji-flat': [
    'sparkles', 'rocket', 'fire', 'glowing-star', 'crown', 'trophy', 'gem-stone', 'light-bulb',
    'bullseye', 'party-popper', 'wrapped-gift', 'red-heart', 'thumbs-up', 'clapping-hands', 'flexed-biceps', 'folded-hands',
    'laptop', 'mobile-phone', 'camera', 'artist-palette', 'books', 'memo', 'pushpin', 'paperclip',
    'calendar', 'alarm-clock', 'hourglass-done', 'chart-increasing', 'money-bag', 'briefcase', 'graduation-cap', 'megaphone',
    'hot-beverage', 'teacup-without-handle', 'shortcake', 'avocado', 'sun', 'crescent-moon', 'rainbow', 'cherry-blossom',
    'four-leaf-clover', 'seedling', 'evergreen-tree', 'globe-showing-asia-australia', 'airplane', 'compass', 'bell', 'check-mark-button',
  ],
  'simple-icons': [
    'github', 'wechat', 'xiaohongshu', 'bilibili', 'zhihu', 'sinaweibo', 'tiktok', 'youtube',
    'x', 'instagram', 'discord', 'telegram', 'notion', 'obsidian', 'figma', 'framer',
    'apple', 'windows', 'linux', 'android', 'chrome', 'safari', 'visualstudiocode', 'cursor',
    'react', 'vuedotjs', 'typescript', 'javascript', 'python', 'rust', 'go', 'docker',
    'tailwindcss', 'vite', 'nextdotjs', 'nodedotjs', 'electron', 'tauri', 'markdown', 'openai',
    'anthropic', 'googlegemini', 'huggingface', 'nvidia', 'vercel', 'cloudflare', 'stripe', 'spotify',
  ],
};

/**
 * Bilingual Chinese -> English keyword mapping so Chinese users can search thousands of offline icons intuitively.
 */
const ZH_KEYWORD_MAP: Record<string, string[]> = {
  火箭: ['rocket', 'launch'],
  星星: ['star', 'sparkle', 'glowing'],
  星: ['star', 'sparkle'],
  闪亮: ['sparkle', 'sparkles', 'zap'],
  闪电: ['zap', 'bolt', 'lightning', 'flash'],
  火: ['fire', 'flame', 'hot'],
  热门: ['flame', 'fire', 'trending'],
  爱心: ['heart', 'love'],
  喜欢: ['heart', 'thumbs-up', 'like'],
  赞: ['thumbs-up', 'award', 'heart'],
  皇冠: ['crown', 'king', 'vip'],
  奖杯: ['trophy', 'award', 'medal'],
  钻石: ['gem', 'diamond'],
  灵感: ['lightbulb', 'light-bulb', 'idea', 'brain'],
  灯泡: ['lightbulb', 'light-bulb'],
  目标: ['target', 'bullseye', 'crosshair'],
  指南针: ['compass', 'navigation', 'explore'],
  书: ['book', 'books', 'notebook', 'reading'],
  笔记: ['memo', 'notebook', 'file-text', 'pen', 'obsidian', 'notion'],
  羽毛: ['feather', 'pen'],
  画笔: ['brush', 'palette', 'pen-tool', 'paint'],
  设计: ['palette', 'figma', 'layers', 'layout', 'framer'],
  图片: ['image', 'camera', 'photo'],
  相机: ['camera', 'photo'],
  代码: ['code', 'terminal', 'braces', 'github'],
  终端: ['terminal', 'command'],
  电脑: ['laptop', 'monitor', 'cpu'],
  手机: ['smartphone', 'mobile', 'phone'],
  安全: ['shield', 'lock', 'key'],
  勾: ['check', 'badge-check'],
  对号: ['check', 'check-circle', 'check-mark'],
  警告: ['alert', 'warning', 'triangle'],
  提示: ['info', 'bell', 'megaphone', 'lightbulb'],
  铃铛: ['bell', 'notification'],
  喇叭: ['megaphone', 'volume'],
  日历: ['calendar', 'date'],
  时间: ['clock', 'timer', 'hourglass', 'watch'],
  增长: ['trending-up', 'chart', 'bar-chart', 'line-chart'],
  图表: ['chart', 'bar-chart', 'pie-chart'],
  钱: ['dollar', 'wallet', 'money', 'coins', 'credit-card'],
  礼物: ['gift', 'wrapped-gift', 'party'],
  购物: ['shopping', 'bag', 'cart', 'tag'],
  人: ['user', 'users', 'person'],
  团队: ['users', 'group'],
  消息: ['message', 'chat', 'mail', 'send'],
  邮件: ['mail', 'inbox', 'send'],
  分享: ['share', 'send', 'link'],
  链接: ['link', 'external-link'],
  二维码: ['qr-code', 'scan'],
  咖啡: ['coffee', 'cup', 'beverage'],
  茶: ['teacup', 'coffee'],
  音乐: ['music', 'headphones', 'disc', 'spotify'],
  视频: ['video', 'film', 'youtube', 'bilibili', 'play'],
  太阳: ['sun', 'sunrise'],
  月亮: ['moon', 'crescent'],
  云: ['cloud', 'cloudflare'],
  植物: ['leaf', 'seedling', 'tree', 'clover', 'flower', 'blossom'],
  花: ['flower', 'blossom'],
  地图: ['map', 'pin', 'globe', 'navigation'],
  地球: ['globe', 'earth'],
  飞机: ['plane', 'airplane', 'send'],
  工作: ['briefcase', 'building', 'laptop'],
  学习: ['graduation', 'book', 'school', 'pencil'],
  设置: ['settings', 'sliders', 'wrench', 'cog'],
  工具: ['wrench', 'hammer', 'tool'],
  微信: ['wechat'],
  小红书: ['xiaohongshu'],
  抖音: ['tiktok'],
  微博: ['weibo'],
  知乎: ['zhihu'],
  B站: ['bilibili'],
  苹果: ['apple'],
  谷歌: ['google'],
  微软: ['microsoft', 'windows'],
  开源: ['github', 'git', 'linux'],
};

export function searchOfflineIcons(
  packId: IconPackId,
  query: string,
  limit = 96,
): string[] {
  const all = getLoadedIconNames(packId);
  const q = query.trim().toLowerCase();
  if (!q) {
    const featured = FEATURED_ICONS[packId].filter((name) => all.includes(name));
    if (featured.length >= 36) return featured;
    return [...featured, ...all.filter((n) => !featured.includes(n))].slice(0, limit);
  }

  // Expand Chinese keywords to English tokens
  const terms: string[] = [q];
  for (const [zh, enList] of Object.entries(ZH_KEYWORD_MAP)) {
    if (q.includes(zh) || zh.includes(q)) {
      terms.push(...enList);
    }
  }

  const exact: string[] = [];
  const startsWith: string[] = [];
  const includes: string[] = [];

  for (const name of all) {
    const lower = name.toLowerCase();
    let matched = false;
    for (const t of terms) {
      if (lower === t) {
        exact.push(name);
        matched = true;
        break;
      }
      if (lower.startsWith(t)) {
        startsWith.push(name);
        matched = true;
        break;
      }
      if (lower.includes(t)) {
        includes.push(name);
        matched = true;
        break;
      }
    }
    if (matched && exact.length + startsWith.length + includes.length >= limit * 2) {
      break;
    }
  }

  return [...exact, ...startsWith, ...includes].slice(0, limit);
}
