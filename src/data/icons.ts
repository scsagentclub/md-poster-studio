import { useEffect, useMemo, useState } from 'react';
import type { IconifyIcon } from '@iconify/react/offline';
import FEATURED_ICONS from './featured-icons.json';
import catalog from '../generated/catalog.json';
import initial from '../generated/initial.json';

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

export type IconMap = ReadonlyMap<string, IconifyIcon>;
const files = import.meta.glob<string>('../generated/*.icons', {
  eager: true, query: '?url', import: 'default',
});
const packs: Record<IconPackId, { names: Record<string, number>; aliases: Record<string, number> }> = catalog;
const names = new Map<IconPackId, string[]>();
const builtins: IconMap = new Map(Object.entries(initial));
const recent = new Map<string, IconifyIcon>();
const loading = new Map<string, Promise<Record<string, IconifyIcon>>>();

function readPart(file: string) {
  const pending = loading.get(file);
  if (pending) return pending;
  const request = fetch(file).then(async response => {
    if (!response.ok || !response.body) throw Error('无法读取本地图标');
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).json() as Record<string, IconifyIcon>;
  }).finally(() => loading.delete(file));
  loading.set(file, request);
  return request;
}

function selectIcons(key: string) {
  const icons = new Map<string, IconifyIcon>();
  const missing = new Map<string, string[]>();
  for (const id of key.split(' ')) {
    const found = builtins.get(id) ?? recent.get(id);
    if (found) {
      icons.set(id, found);
      continue;
    }
    const [pack, name] = id.split(':');
    if (!name || !Object.hasOwn(packs, pack)) continue;
    const { names, aliases } = packs[pack as IconPackId];
    const index = names[name] ?? aliases[name];
    if (typeof index !== 'number') continue;
    const file = files[`../generated/${pack}-${index}.icons`];
    if (!missing.has(file)) missing.set(file, []);
    missing.get(file)!.push(id);
  }
  return { icons, missing };
}

// Each consumer keeps its own visible icons. Only a small shared cache survives
// a tab change, so browsing all packs cannot pin thousands of SVGs in the heap.
export function useOfflineIcons(ids: string[]) {
  const key = [...new Set(ids)].join(' ');
  const selection = useMemo(() => selectIcons(key), [key]);
  const [loaded, setLoaded] = useState<{ key: string; icons: IconMap; failed: boolean }>();
  useEffect(() => {
    if (!selection.missing.size) {
      setLoaded(undefined);
      return;
    }
    let active = true;
    const icons = new Map(selection.icons);
    const requests = Array.from(selection.missing, async ([file, group]) => {
      const part = await readPart(file);
      if (!active) return;
      for (const id of group) {
        const icon = part[id];
        if (!icon) throw Error(`缺少离线图标 ${id}`);
        icons.set(id, icon);
        recent.set(id, icon);
        if (recent.size > 256) recent.delete(recent.keys().next().value!);
      }
    });
    Promise.allSettled(requests).then(results => {
      if (active) setLoaded({ key, icons, failed: results.some(r => r.status === 'rejected') });
    });
    return () => { active = false; };
  }, [key, selection]);

  const current = loaded?.key === key ? loaded : undefined;
  return {
    icons: current?.icons ?? selection.icons,
    status: current?.failed ? 'error' : !current && selection.missing.size ? 'loading' : undefined,
  };
}

function getLoadedIconNames(packId: IconPackId): string[] {
  if (!names.has(packId)) names.set(packId, Object.keys(packs[packId].names));
  return names.get(packId)!;
}

/**
 * Render any registered Iconify icon to raw inline <svg> string for Markdown HTML & crisp SVG/PNG export.
 */
export function renderOfflineIconSvg(icons: IconMap, fullName: string, size = 18): string {
  const iconData = icons.get(fullName);
  if (!iconData) {
    return `<span class="md-inline-icon-fallback">[${fullName}]</span>`;
  }
  const w = iconData.width ?? 24;
  const h = iconData.height ?? 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${size}" height="${size}" class="md-inline-icon" aria-hidden="true">${iconData.body}</svg>`;
}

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
