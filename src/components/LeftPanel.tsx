import React, { useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react/offline';
import {
  FileText,
  Image as ImageIcon,
  Sparkles,
  Layers,
  Upload,
  Search,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ArrowUpToLine,
  ArrowDownToLine,
  Type,
  Tag,
  QrCode,
  Bold,
  Highlighter,
  Quote,
  List,
  Code,
  Scissors,
  Heading1,
  Heading2,
  X,
} from 'lucide-react';
import { usePosterStore, getEffectiveTheme } from '../store/usePosterStore';
import {
  BUILTIN_ARTWORKS,
  GRADIENT_PRESETS,
  MARKDOWN_SAMPLES,
  artworkToDataUrl,
} from '../data/presets';
import {
  ICON_PACKS,
  IconPackId,
  useOfflineIcons,
  searchOfflineIcons,
} from '../data/icons';
import { readImageFileAsDataUrl } from '../utils/desktop';
import { CoverPosition } from '../types/poster';

interface LeftPanelProps {
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

type LeftTab = 'content' | 'images' | 'icons' | 'stickers';

export const LeftPanel: React.FC<LeftPanelProps> = React.memo(({ onNotify }) => {
  const markdown = usePosterStore(s => s.markdown);
  const themeId = usePosterStore(s => s.themeId);
  const cover = usePosterStore(s => s.cover);
  const backgroundImage = usePosterStore(s => s.backgroundImage);
  const meta = usePosterStore(s => s.meta);
  const {
    setMarkdown,
    updateCover,
    updateBackgroundImage,
    updateTypography,
    updateMeta,
    selectSticker,
    addSticker,
    updateSticker,
    removeSticker,
    bringStickerToFront,
    sendStickerToBack,
    clearStickers,
    applySample,
    pushHistory,
  } = usePosterStore.getState();

  const theme = getEffectiveTheme(themeId);
  const accentColor = usePosterStore((s) => s.typography.accentColorOverride) || theme.colors.accentColor;

  const [tab, setTab] = useState<LeftTab>('content');
  const stickerCount = usePosterStore(s => s.stickers.length);
  const stickers = usePosterStore(s => tab === 'stickers' ? s.stickers : null) ?? [];
  const selectedStickerId = usePosterStore(s => tab === 'stickers' ? s.selectedStickerId : null);
  const [showMetaSection, setShowMetaSection] = useState(false);

  // Icon browser state
  const [iconPack, setIconPack] = useState<IconPackId>('lucide');
  const [iconQuery, setIconQuery] = useState('');
  const [iconAction, setIconAction] = useState<'hero' | 'sticker' | 'inline'>('sticker');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const inlineImgInputRef = useRef<HTMLInputElement | null>(null);
  const coverImgInputRef = useRef<HTMLInputElement | null>(null);
  const bgImgInputRef = useRef<HTMLInputElement | null>(null);
  const logoImgInputRef = useRef<HTMLInputElement | null>(null);
  const stickerImgInputRef = useRef<HTMLInputElement | null>(null);

  const iconResults = useMemo(
    () => tab === 'icons' ? searchOfflineIcons(iconPack, iconQuery, 96) : [],
    [tab, iconPack, iconQuery],
  );
  const { icons, status } = useOfflineIcons(iconResults.map(name => `${iconPack}:${name}`));

  const insertAroundSelection = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    pushHistory();
    if (!el) {
      setMarkdown(`${markdown}\n${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next = markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    setMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleUploadInlineImage = async (file: File) => {
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      insertAroundSelection(`\n![${file.name.replace(/\.[^.]+$/, '')}](${dataUrl})\n`);
      onNotify('本地图片已插入正文（纯离线保存）', 'success');
    } catch {
      onNotify('图片读取失败', 'error');
    }
  };

  const handleIconClick = (name: string) => {
    const fullName = `${iconPack}:${name}`;
    if (iconAction === 'hero') {
      pushHistory();
      updateMeta({ heroIcon: fullName, logoUrl: '', showHeader: true });
      onNotify(`已设为海报主图标：${name}`, 'success');
    } else if (iconAction === 'sticker') {
      addSticker({
        type: 'icon',
        iconName: fullName,
        x: 78,
        y: 22,
        size: 64,
        rotation: 0,
        opacity: 1,
        color: accentColor,
        bgColor: 'transparent',
        borderRadius: 16,
      });
      onNotify(`已添加矢量图标贴纸，可在画布自由拖拽微调`, 'success');
    } else {
      insertAroundSelection(`:icon[${fullName}]: `);
      onNotify(`已插入内联图标到正文`, 'success');
    }
  };

  const selectedSticker = stickers.find((s) => s.id === selectedStickerId) ?? null;

  const tabs: { id: LeftTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'content', label: '内容', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'images', label: '图片', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { id: 'icons', label: '图标', icon: <Sparkles className="w-3.5 h-3.5" /> },
    {
      id: 'stickers',
      label: '贴纸',
      icon: <Layers className="w-3.5 h-3.5" />,
      badge: stickerCount || undefined,
    },
  ];

  return (
    <aside className="w-[340px] xl:w-[372px] shrink-0 bg-zinc-900/95 border-r border-zinc-800/90 flex flex-col h-full select-none">
      {/* Hidden File Inputs */}
      <input
        ref={inlineImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadInlineImage(f);
          e.target.value = '';
        }}
      />
      <input
        ref={coverImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            pushHistory();
            const url = await readImageFileAsDataUrl(f);
            updateCover({ imageUrl: url, position: cover.position === 'hidden' ? 'top' : cover.position });
            onNotify('封面图已上传', 'success');
          }
          e.target.value = '';
        }}
      />
      <input
        ref={bgImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            pushHistory();
            const url = await readImageFileAsDataUrl(f);
            updateBackgroundImage({ imageUrl: url });
            onNotify('自定义背景图已应用', 'success');
          }
          e.target.value = '';
        }}
      />
      <input
        ref={logoImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            pushHistory();
            const url = await readImageFileAsDataUrl(f);
            updateMeta({ logoUrl: url, showHeader: true });
            onNotify('品牌 Logo 已上传', 'success');
          }
          e.target.value = '';
        }}
      />
      <input
        ref={stickerImgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            const url = await readImageFileAsDataUrl(f);
            addSticker({
              type: 'image',
              imageUrl: url,
              x: 50,
              y: 50,
              size: 140,
              rotation: 0,
              opacity: 1,
              borderRadius: 12,
            });
            onNotify('已添加本地图片贴纸，可在画布自由拖拽缩放', 'success');
          }
          e.target.value = '';
        }}
      />

      {/* Tab Navigation */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-zinc-800/80 bg-zinc-950/60">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge ? (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-semibold">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: CONTENT ================= */}
      {tab === 'content' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Quick Sample Presets */}
          <div className="px-3 pt-2.5 pb-2 border-b border-zinc-800/70">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-zinc-400">快速载入示例模板</span>
              <span className="text-[10px] text-zinc-500">用 --- 分页出多图</span>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {MARKDOWN_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  title={sample.desc}
                  onClick={() => {
                    applySample(sample.id);
                    onNotify(`已加载示例：${sample.name}`, 'info');
                  }}
                  className="shrink-0 px-2.5 py-1 rounded-md text-[11px] font-medium bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/70 transition cursor-pointer"
                >
                  {sample.name}
                </button>
              ))}
            </div>
          </div>

          {/* Markdown Formatting Toolbar */}
          <div className="flex items-center flex-wrap gap-1 px-2.5 py-1.5 border-b border-zinc-800/70 bg-zinc-900">
            <button
              type="button"
              title="一级标题"
              onClick={() => insertAroundSelection('# ', '', '主标题')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Heading1 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="二级标题"
              onClick={() => insertAroundSelection('\n## ', '', '小标题')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="加粗"
              onClick={() => insertAroundSelection('**', '**', '重点文字')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="荧光高亮 ==文本=="
              onClick={() => insertAroundSelection('==', '==', '高亮重点')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Highlighter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="金句引用"
              onClick={() => insertAroundSelection('\n> ', '', '精彩引语')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="无序列表"
              onClick={() => insertAroundSelection('\n- ', '', '要点内容')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="代码块"
              onClick={() => insertAroundSelection('\n```ts\n', '\n```\n', '// code')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="插入分页符 (拆分为下一张海报)"
              onClick={() => insertAroundSelection('\n\n---\n\n## ', '', '下一页标题')}
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 cursor-pointer"
            >
              <Scissors className="w-3.5 h-3.5" />
            </button>
            <div className="flex-1" />
            <button
              type="button"
              title="上传本地图片插入正文"
              onClick={() => inlineImgInputRef.current?.click()}
              className="flex items-center gap-1 px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[11px] text-zinc-200 cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>插图</span>
            </button>
          </div>

          {/* Markdown Editor Textarea (drag-drop image supported) */}
          <div className="flex-1 min-h-0 relative">
            <textarea
              ref={textareaRef}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={async (e) => {
                const file = e.dataTransfer.files?.[0];
                if (file && file.type.startsWith('image/')) {
                  e.preventDefault();
                  await handleUploadInlineImage(file);
                }
              }}
              spellCheck={false}
              placeholder="在此输入或粘贴 Markdown，支持直接拖入本地图片、==高亮==、$公式$、:icon[lucide:star]: 与 --- 分页..."
              className="w-full h-full resize-none bg-zinc-950/60 text-zinc-100 placeholder-zinc-600 p-3.5 text-[13px] leading-relaxed font-mono outline-none select-text"
            />
          </div>

          {/* Collapsible Poster Header / Footer / QR Meta Settings */}
          <div className="border-t border-zinc-800/80 bg-zinc-900/95">
            <button
              type="button"
              onClick={() => setShowMetaSection((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
            >
              <span>页眉角标 / 页脚署名 / 离线二维码</span>
              <span className="text-[11px] text-indigo-400">
                {showMetaSection ? '收起' : '展开微调'}
              </span>
            </button>

            {showMetaSection && (
              <div className="px-3.5 pb-3.5 space-y-2.5 max-h-[260px] overflow-y-auto text-xs border-t border-zinc-800/60 pt-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-zinc-400">显示顶部页眉</label>
                  <input
                    type="checkbox"
                    checked={meta.showHeader}
                    onChange={(e) => updateMeta({ showHeader: e.target.checked })}
                    className="accent-indigo-500 cursor-pointer"
                  />
                </div>
                {meta.showHeader && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-1">顶部标签文字</label>
                        <input
                          value={meta.badgeText}
                          onChange={(e) => updateMeta({ badgeText: e.target.value })}
                          placeholder="如：PRODUCT 2026"
                          className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-1">日期文字</label>
                        <input
                          value={meta.dateText}
                          onChange={(e) => updateMeta({ dateText: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-zinc-400">
                        主图标大小 ({meta.heroIconSize}px)
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={18}
                          max={56}
                          value={meta.heroIconSize}
                          onChange={(e) => updateMeta({ heroIconSize: Number(e.target.value) })}
                          className="w-24 accent-indigo-500"
                        />
                        {meta.heroIcon && (
                          <button
                            type="button"
                            onClick={() => updateMeta({ heroIcon: '' })}
                            className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            清除
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div className="pt-2 border-t border-zinc-800/70 flex items-center justify-between">
                  <label className="text-zinc-400">显示底部署名栏</label>
                  <input
                    type="checkbox"
                    checked={meta.showFooter}
                    onChange={(e) => updateMeta({ showFooter: e.target.checked })}
                    className="accent-indigo-500 cursor-pointer"
                  />
                </div>
                {meta.showFooter && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-1">作者 / 品牌名</label>
                        <input
                          value={meta.author}
                          onChange={(e) => updateMeta({ author: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-500 mb-1">副标题 / Slogan</label>
                        <input
                          value={meta.subtitle}
                          onChange={(e) => updateMeta({ subtitle: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <label className="text-zinc-400">底栏离线二维码</label>
                      <input
                        type="checkbox"
                        checked={meta.showQrCode}
                        onChange={(e) => updateMeta({ showQrCode: e.target.checked })}
                        className="accent-indigo-500 cursor-pointer"
                      />
                    </div>
                    {meta.showQrCode && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={meta.qrCodeValue}
                          onChange={(e) => updateMeta({ qrCodeValue: e.target.value })}
                          placeholder="链接或微信号"
                          className="px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                        <input
                          value={meta.qrCodeLabel}
                          onChange={(e) => updateMeta({ qrCodeLabel: e.target.value })}
                          placeholder="扫码说明"
                          className="px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: IMAGES & OFFLINE GALLERY ================= */}
      {tab === 'images' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Section A: Cover Image Upload */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">海报封面主图</h3>
              {cover.imageUrl && (
                <button
                  type="button"
                  onClick={() => updateCover({ imageUrl: '' })}
                  className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  移除封面
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => coverImgInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-dashed border-zinc-700 hover:border-indigo-500 bg-zinc-950/60 hover:bg-indigo-950/20 text-zinc-200 transition cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                <span>上传本地封面图</span>
              </button>
              <button
                type="button"
                onClick={() => logoImgInputRef.current?.click()}
                className="px-3 py-2.5 rounded-lg border border-zinc-700 hover:border-indigo-500 bg-zinc-950/60 text-zinc-300 hover:text-white transition cursor-pointer"
              >
                {meta.logoUrl ? '换 Logo' : '传 Logo'}
              </button>
            </div>

            {meta.logoUrl && (
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800">
                <span className="text-[11px] text-zinc-400">已启用自定义品牌 Logo</span>
                <button
                  type="button"
                  onClick={() => updateMeta({ logoUrl: '' })}
                  className="text-[11px] text-rose-400 cursor-pointer"
                >
                  移除
                </button>
              </div>
            )}

            {cover.imageUrl && (
              <div className="space-y-2.5 p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1.5">封面位置排版</label>
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        ['top', '顶部通栏'],
                        ['inset', '内嵌圆角'],
                        ['left', '左图右文'],
                        ['background', '全幅铺底'],
                      ] as [CoverPosition, string][]
                    ).map(([pos, label]) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => updateCover({ position: pos })}
                        className={`py-1.5 rounded text-[11px] transition cursor-pointer ${
                          cover.position === pos
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {(cover.position === 'top' || cover.position === 'inset') && (
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-400">高度 ({cover.height}px)</span>
                    <input
                      type="range"
                      min={110}
                      max={440}
                      value={cover.height}
                      onChange={(e) => updateCover({ height: Number(e.target.value) })}
                      className="w-36 accent-indigo-500"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    画面焦点 ({cover.objectPositionY}%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={cover.objectPositionY}
                    onChange={(e) => updateCover({ objectPositionY: Number(e.target.value) })}
                    className="w-36 accent-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    亮度 ({Math.round(cover.brightness * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.4}
                    max={1.3}
                    step={0.05}
                    value={cover.brightness}
                    onChange={(e) => updateCover({ brightness: Number(e.target.value) })}
                    className="w-36 accent-indigo-500"
                  />
                </div>
              </div>
            )}

            {/* Built-in Offline Vector Cover Artworks */}
            <div>
              <span className="block text-[11px] text-zinc-400 mb-1.5">
                内置离线矢量封面插画（自动跟随主题色）
              </span>
              <div className="grid grid-cols-2 gap-2">
                {BUILTIN_ARTWORKS.filter((a) => a.category === 'cover').map((art) => {
                  const dataUrl = artworkToDataUrl(art.buildSvg(accentColor));
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => {
                        pushHistory();
                        updateCover({
                          imageUrl: dataUrl,
                          position: cover.position === 'hidden' ? 'top' : cover.position,
                        });
                        onNotify(`已应用离线插画封面：${art.name}`, 'success');
                      }}
                      className="group relative rounded-lg overflow-hidden border border-zinc-800 hover:border-indigo-500 transition cursor-pointer"
                    >
                      <img
                        src={dataUrl}
                        alt={art.name}
                        className="w-full h-16 object-cover group-hover:scale-105 transition"
                      />
                      <span className="absolute bottom-0 inset-x-0 bg-black/60 text-[10px] text-zinc-100 py-0.5 text-center">
                        {art.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section B: Custom Canvas Background Image */}
          <section className="space-y-2.5 pt-3 border-t border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">画布自定义背景图</h3>
              {backgroundImage.imageUrl && (
                <button
                  type="button"
                  onClick={() => updateBackgroundImage({ imageUrl: '' })}
                  className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  清除背景图
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => bgImgInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-dashed border-zinc-700 hover:border-indigo-500 bg-zinc-950/60 text-zinc-200 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-indigo-400" />
              <span>上传本地图片作为背景</span>
            </button>

            {backgroundImage.imageUrl && (
              <div className="space-y-2 p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    背景模糊 ({backgroundImage.blur}px)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={backgroundImage.blur}
                    onChange={(e) => updateBackgroundImage({ blur: Number(e.target.value) })}
                    className="w-36 accent-indigo-500"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    暗化遮罩 ({Math.round(backgroundImage.overlayOpacity * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={0.85}
                    step={0.05}
                    value={backgroundImage.overlayOpacity}
                    onChange={(e) =>
                      updateBackgroundImage({ overlayOpacity: Number(e.target.value) })
                    }
                    className="w-36 accent-indigo-500"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Section C: Built-in Mesh & Studio Gradients */}
          <section className="space-y-2 pt-3 border-t border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">预置氛围渐变库 (18 款)</h3>
              <button
                type="button"
                onClick={() => updateTypography({ outerBgOverride: '' })}
                className="text-[11px] text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                恢复主题默认
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    pushHistory();
                    updateTypography({ outerBgOverride: g.css });
                  }}
                  className="group relative h-12 rounded-lg overflow-hidden border border-zinc-800 hover:border-white/60 transition cursor-pointer"
                  style={{ background: g.css }}
                >
                  <span className="absolute bottom-0 inset-x-0 bg-black/45 text-[10px] text-white py-0.5 text-center backdrop-blur-[2px]">
                    {g.name}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 3: OFFLINE ICON LIBRARY ================= */}
      {tab === 'icons' && (
        <div className="flex-1 flex flex-col min-h-0 p-3 space-y-2.5 text-xs">
          {/* Icon Pack Selector */}
          <div className="grid grid-cols-3 gap-1.5">
            {ICON_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => setIconPack(pack.id)}
                className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                  iconPack === pack.id
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="font-semibold text-[11px] truncate">{pack.name}</div>
                <div className="text-[10px] text-zinc-500">{pack.countHint} 离线</div>
              </button>
            ))}
          </div>

          {/* Click Action Selector */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-zinc-950 border border-zinc-800">
            {(
              [
                ['sticker', '添加自由贴纸'],
                ['hero', '设为主徽标'],
                ['inline', '插入正文'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setIconAction(mode)}
                className={`flex-1 py-1.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                  iconAction === mode
                    ? 'bg-zinc-800 text-indigo-300 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Bilingual Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={iconQuery}
              onChange={(e) => setIconQuery(e.target.value)}
              placeholder="中/英文搜索：火箭、小红书、微信、代码、星星..."
              className="w-full pl-8 pr-7 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-xs outline-none focus:border-indigo-500 select-text"
            />
            {iconQuery && (
              <button
                type="button"
                onClick={() => setIconQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Icon Grid */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
            {status === 'error' ? (
              <div className="py-8 text-center text-rose-400">本地图标读取失败，请重新选择图标库</div>
            ) : status === 'loading' ? (
              <div className="h-32 flex items-center justify-center text-zinc-500">
                正在载入本地离线图标库...
              </div>
            ) : iconResults.length === 0 ? (
              <div className="h-32 flex flex-col items-center justify-center text-zinc-500 gap-1">
                <span>未找到匹配图标</span>
                <span className="text-[11px]">试试输入英文词或换一个图标分类</span>
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {iconResults.map((name) => {
                  const fullName = `${iconPack}:${name}`;
                  return (
                    <button
                      key={fullName}
                      type="button"
                      title={fullName}
                      onClick={() => handleIconClick(name)}
                      className="aspect-square rounded-lg bg-zinc-950/70 border border-zinc-800/90 hover:border-indigo-500 hover:bg-indigo-950/30 flex items-center justify-center text-zinc-200 hover:text-white transition cursor-pointer"
                    >
                      <Icon icon={icons.get(fullName) ?? fullName} width={22} height={22} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Vector Decorative Stamps */}
          <div className="pt-2 border-t border-zinc-800/80">
            <span className="block text-[11px] text-zinc-400 mb-1.5">
              装饰印章 / 星芒贴纸（点击加入画布）
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {BUILTIN_ARTWORKS.filter((a) => a.category === 'sticker').map((art) => {
                const url = artworkToDataUrl(art.buildSvg(accentColor));
                return (
                  <button
                    key={art.id}
                    type="button"
                    title={art.name}
                    onClick={() => {
                      addSticker({
                        type: 'image',
                        imageUrl: url,
                        x: 82,
                        y: 16,
                        size: 96,
                        rotation: -8,
                        opacity: 1,
                        borderRadius: 0,
                      });
                      onNotify(`已添加装饰贴纸：${art.name}`, 'success');
                    }}
                    className="p-1.5 rounded-lg bg-zinc-950/70 border border-zinc-800 hover:border-indigo-500 flex items-center justify-center cursor-pointer"
                  >
                    <img src={url} alt={art.name} className="w-10 h-10 object-contain" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: FREE STICKERS & OVERLAYS ================= */}
      {tab === 'stickers' && (
        <div className="flex-1 flex flex-col min-h-0 p-3.5 space-y-3.5 overflow-y-auto text-xs">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                addSticker({
                  type: 'text',
                  content: '自定义自由文字',
                  x: 50,
                  y: 20,
                  size: 80,
                  rotation: 0,
                  opacity: 1,
                  color: accentColor,
                  bgColor: 'transparent',
                  fontWeight: 800,
                });
                onNotify('已添加自由文字，双击画布文字即可直接修改', 'success');
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 cursor-pointer"
            >
              <Type className="w-3.5 h-3.5 text-indigo-400" />
              <span>+ 自由文字</span>
            </button>
            <button
              type="button"
              onClick={() => {
                addSticker({
                  type: 'badge',
                  content: '🔥 强烈推荐',
                  x: 76,
                  y: 14,
                  size: 68,
                  rotation: -6,
                  opacity: 1,
                  color: '#ffffff',
                  bgColor: accentColor,
                  borderRadius: 999,
                });
                onNotify('已添加胶囊徽章标签', 'success');
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>+ 胶囊徽章</span>
            </button>
            <button
              type="button"
              onClick={() => stickerImgInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>+ 上传贴图</span>
            </button>
            <button
              type="button"
              onClick={() => {
                addSticker({
                  type: 'qrcode',
                  content: meta.qrCodeValue || 'https://github.com',
                  x: 82,
                  y: 84,
                  size: 96,
                  rotation: 0,
                  opacity: 1,
                  color: '#0f172a',
                  bgColor: '#ffffff',
                });
                onNotify('已添加可拖拽离线二维码贴纸', 'success');
              }}
              className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700/70 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-sky-400" />
              <span>+ 二维码贴纸</span>
            </button>
          </div>

          {/* Selected Sticker Fine-Tuning Inspector */}
          {selectedSticker && (
            <div className="p-3 rounded-xl bg-zinc-950/90 border border-indigo-500/40 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-indigo-300">当前选中微调</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title="置顶"
                    onClick={() => bringStickerToFront(selectedSticker.id)}
                    className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="置底"
                    onClick={() => sendStickerToBack(selectedSticker.id)}
                    className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="删除"
                    onClick={() => removeSticker(selectedSticker.id)}
                    className="p-1 rounded hover:bg-rose-950 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {(selectedSticker.type === 'text' ||
                selectedSticker.type === 'badge' ||
                selectedSticker.type === 'qrcode') && (
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">
                    {selectedSticker.type === 'qrcode' ? '二维码内容 / 链接' : '文字内容'}
                  </label>
                  <input
                    value={selectedSticker.content || ''}
                    onChange={(e) =>
                      updateSticker(selectedSticker.id, { content: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 rounded-md bg-zinc-900 border border-zinc-700 text-zinc-100 outline-none focus:border-indigo-500 select-text"
                  />
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400">大小 ({selectedSticker.size}px)</span>
                <input
                  type="range"
                  min={20}
                  max={360}
                  value={selectedSticker.size}
                  onChange={(e) =>
                    updateSticker(selectedSticker.id, { size: Number(e.target.value) })
                  }
                  className="w-36 accent-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400">
                  旋转 ({selectedSticker.rotation}°)
                </span>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={selectedSticker.rotation}
                  onChange={(e) =>
                    updateSticker(selectedSticker.id, { rotation: Number(e.target.value) })
                  }
                  className="w-36 accent-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-zinc-400">
                  透明度 ({Math.round(selectedSticker.opacity * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={selectedSticker.opacity}
                  onChange={(e) =>
                    updateSticker(selectedSticker.id, { opacity: Number(e.target.value) })
                  }
                  className="w-36 accent-indigo-500"
                />
              </div>

              {selectedSticker.type !== 'image' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex items-center justify-between px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800">
                    <span className="text-[11px] text-zinc-400">主色</span>
                    <input
                      type="color"
                      value={selectedSticker.color || '#2563eb'}
                      onChange={(e) =>
                        updateSticker(selectedSticker.id, { color: e.target.value })
                      }
                      className="w-5 h-5 bg-transparent border-none cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between px-2 py-1.5 rounded bg-zinc-900 border border-zinc-800">
                    <span className="text-[11px] text-zinc-400">底色</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="color"
                        value={
                          selectedSticker.bgColor && selectedSticker.bgColor !== 'transparent'
                            ? selectedSticker.bgColor
                            : '#ffffff'
                        }
                        onChange={(e) =>
                          updateSticker(selectedSticker.id, { bgColor: e.target.value })
                        }
                        className="w-5 h-5 bg-transparent border-none cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSticker(selectedSticker.id, { bgColor: 'transparent' })
                        }
                        className="text-[10px] text-zinc-500 hover:text-zinc-200 cursor-pointer"
                      >
                        透明
                      </button>
                    </div>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Layer List */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-zinc-400">
                贴纸图层 ({stickers.length})
              </span>
              {stickers.length > 0 && (
                <button
                  type="button"
                  onClick={clearStickers}
                  className="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  清空全部
                </button>
              )}
            </div>

            {stickers.length === 0 ? (
              <div className="py-8 text-center rounded-xl border border-dashed border-zinc-800 text-zinc-500 space-y-1">
                <Plus className="w-5 h-5 mx-auto opacity-40" />
                <div>还没有自由贴纸</div>
                <div className="text-[11px]">可在上方添加文字/贴图，或去「图标」面板点选</div>
              </div>
            ) : (
              <div className="space-y-1">
                {[...stickers].reverse().map((st) => {
                  const active = st.id === selectedStickerId;
                  const label =
                    st.type === 'icon'
                      ? st.iconName
                      : st.type === 'image'
                        ? '图片 / 印章贴纸'
                        : st.type === 'qrcode'
                          ? `二维码 · ${st.content?.slice(0, 14) || ''}`
                          : st.content || '自由文字';
                  return (
                    <div
                      key={st.id}
                      onClick={() => selectSticker(st.id)}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg border cursor-pointer transition ${
                        active
                          ? 'bg-indigo-600/20 border-indigo-500 text-white'
                          : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span className="truncate text-[11px] pr-2">{label}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateSticker(st.id, { hidden: !st.hidden });
                          }}
                          className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                        >
                          {st.hidden ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateSticker(st.id, { locked: !st.locked });
                          }}
                          className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                        >
                          {st.locked ? (
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSticker(st.id);
                          }}
                          className="p-1 text-zinc-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
});
