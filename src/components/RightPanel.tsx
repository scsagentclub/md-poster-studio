import React, { useState } from 'react';
import {
  Palette,
  Type,
  Maximize2,
  Download,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  ArrowLeftRight,
  RotateCcw,
  Copy,
  Archive,
  FileCode2,
  FolderOpen,
  RefreshCw,
} from 'lucide-react';
import { usePosterStore, getEffectiveTheme } from '../store/usePosterStore';
import { FONT_PRESETS, LAYOUT_MODES, THEME_PRESETS } from '../data/themes';
import { ASPECT_PRESETS, TEXTURE_PRESETS } from '../data/presets';
import { ExportFormat, TextAlign } from '../types/poster';
import { queryLocalSystemFonts } from '../utils/desktop';

interface RightPanelProps {
  totalPages: number;
  exporting: boolean;
  onExportCurrent: () => void;
  onExportZip: () => void;
  onCopyClipboard: () => void;
  onSaveProject: () => void;
  onExportMarkdown: () => void;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

type RightTab = 'theme' | 'typography' | 'canvas' | 'export';

export const RightPanel: React.FC<RightPanelProps> = React.memo(({
  totalPages,
  exporting,
  onExportCurrent,
  onExportZip,
  onCopyClipboard,
  onSaveProject,
  onExportMarkdown,
  onNotify,
}) => {
  const themeId = usePosterStore(s => s.themeId);
  const layoutMode = usePosterStore(s => s.layoutMode);
  const typography = usePosterStore(s => s.typography);
  const canvas = usePosterStore(s => s.canvas);
  const exportConfig = usePosterStore(s => s.exportConfig);
  const {
    applyTheme,
    setLayoutMode,
    updateTypography,
    resetTypographyColors,
    updateCanvas,
    applyAspectPreset,
    swapCanvasOrientation,
    updateExportConfig,
  } = usePosterStore.getState();

  const theme = getEffectiveTheme(themeId);
  const [tab, setTab] = useState<RightTab>('theme');
  const [systemFonts, setSystemFonts] = useState<string[]>([]);
  const [loadingFonts, setLoadingFonts] = useState(false);

  const handleLoadSystemFonts = async () => {
    setLoadingFonts(true);
    const fonts = await queryLocalSystemFonts();
    setLoadingFonts(false);
    if (fonts.length > 0) {
      setSystemFonts(fonts);
      onNotify(`已读取电脑本地 ${fonts.length} 款系统字体`, 'success');
    } else {
      onNotify('当前环境不支持自动枚举字体，你可以直接在上方输入任意系统字体名', 'info');
    }
  };

  const tabs: { id: RightTab; label: string; icon: React.ReactNode }[] = [
    { id: 'theme', label: '主题', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'typography', label: '文字', icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'canvas', label: '画布', icon: <Maximize2 className="w-3.5 h-3.5" /> },
    { id: 'export', label: '导出', icon: <Download className="w-3.5 h-3.5" /> },
  ];

  const finalExportW = canvas.width * exportConfig.scale;
  const finalExportH = canvas.height ? canvas.height * exportConfig.scale : null;

  return (
    <aside className="w-[310px] xl:w-[336px] shrink-0 bg-zinc-900/95 border-l border-zinc-800/90 flex flex-col h-full select-none">
      {/* Tab Bar */}
      <div className="grid grid-cols-4 gap-1 p-2 border-b border-zinc-800/80 bg-zinc-950/60">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: THEME & LAYOUT ================= */}
      {tab === 'theme' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Layout Mode */}
          <section className="space-y-2">
            <h3 className="font-semibold text-zinc-200">自动排版版式 (5 种骨架)</h3>
            <div className="grid grid-cols-1 gap-1.5">
              {LAYOUT_MODES.map((m) => {
                const active = layoutMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLayoutMode(m.id)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-xs">{m.name}</div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{m.desc}</div>
                    </div>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 12 Designer Themes */}
          <section className="space-y-2 pt-3 border-t border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">设计师主题库 (12 套)</h3>
              <span className="text-[10px] text-zinc-500">一键换肤+配色</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.description}
                    onClick={() => applyTheme(t.id)}
                    className={`group rounded-xl overflow-hidden border text-left transition cursor-pointer ${
                      active
                        ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                        : 'border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <div
                      className="h-14 p-2 flex items-center justify-center relative"
                      style={{ background: t.colors.outerBg }}
                    >
                      <div
                        className="w-full h-full rounded-md px-2 py-1 flex flex-col justify-between"
                        style={{
                          background: t.colors.cardBg,
                          border: `1px solid ${t.colors.cardBorder}`,
                        }}
                      >
                        <div
                          className="w-10 h-1.5 rounded-full"
                          style={{ background: t.colors.accentColor }}
                        />
                        <div className="space-y-1">
                          <div
                            className="w-3/4 h-1.5 rounded-full opacity-80"
                            style={{ background: t.colors.titleColor }}
                          />
                          <div
                            className="w-1/2 h-1 rounded-full opacity-45"
                            style={{ background: t.colors.textColor }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="px-2 py-1.5 bg-zinc-950/90">
                      <div className="font-semibold text-[11px] text-zinc-100 truncate">
                        {t.name}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate">{t.enName}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 2: TYPOGRAPHY & COLOR ================= */}
      {tab === 'typography' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Font Family Presets */}
          <section className="space-y-2">
            <h3 className="font-semibold text-zinc-200">字体风格</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {FONT_PRESETS.map((f) => {
                const active =
                  !typography.customFontName && typography.fontFamily === f.value;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() =>
                      updateTypography({
                        fontFamily: f.value,
                        titleFontFamily: f.value,
                        customFontName: '',
                      })
                    }
                    className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="font-semibold text-[11px]">{f.name}</div>
                    <div
                      className="text-[11px] text-zinc-400 mt-0.5 truncate"
                      style={{ fontFamily: f.value }}
                    >
                      {f.sample}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Local System Font */}
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] text-zinc-400">本地系统字体（完全离线）</label>
                <button
                  type="button"
                  onClick={handleLoadSystemFonts}
                  disabled={loadingFonts}
                  className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingFonts ? 'animate-spin' : ''}`} />
                  <span>读取本机字体</span>
                </button>
              </div>
              <input
                value={typography.customFontName}
                onChange={(e) => updateTypography({ customFontName: e.target.value })}
                placeholder="输入本机字体名，如：霞鹜文楷 / 得意黑 / 微软雅黑"
                className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 outline-none focus:border-indigo-500 select-text"
              />
              {systemFonts.length > 0 && (
                <select
                  value={typography.customFontName}
                  onChange={(e) => updateTypography({ customFontName: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 outline-none"
                >
                  <option value="">-- 从已读取的 {systemFonts.length} 款本机字体中选择 --</option>
                  {systemFonts.map((fn) => (
                    <option key={fn} value={fn}>
                      {fn}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </section>

          {/* Font Sizing & Spacing Sliders */}
          <section className="space-y-3 pt-3 border-t border-zinc-800/80">
            <h3 className="font-semibold text-zinc-200">字号与排版微调</h3>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">正文字号</span>
                <span className="text-zinc-200 font-mono">{typography.baseFontSize}px</span>
              </div>
              <input
                type="range"
                min={12}
                max={28}
                step={1}
                value={typography.baseFontSize}
                onChange={(e) => updateTypography({ baseFontSize: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">主标题倍率</span>
                <span className="text-zinc-200 font-mono">
                  {typography.titleScale.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={1.4}
                max={3.2}
                step={0.05}
                value={typography.titleScale}
                onChange={(e) => updateTypography({ titleScale: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">行高（呼吸感）</span>
                <span className="text-zinc-200 font-mono">
                  {typography.lineHeight.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={1.3}
                max={2.2}
                step={0.04}
                value={typography.lineHeight}
                onChange={(e) => updateTypography({ lineHeight: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">字间距</span>
                <span className="text-zinc-200 font-mono">
                  {typography.letterSpacing.toFixed(2)}em
                </span>
              </div>
              <input
                type="range"
                min={-0.03}
                max={0.14}
                step={0.01}
                value={typography.letterSpacing}
                onChange={(e) => updateTypography({ letterSpacing: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">段落间距</span>
                <span className="text-zinc-200 font-mono">{typography.paragraphGap}px</span>
              </div>
              <input
                type="range"
                min={6}
                max={32}
                step={1}
                value={typography.paragraphGap}
                onChange={(e) => updateTypography({ paragraphGap: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Text Align */}
            <div>
              <span className="block text-[11px] text-zinc-400 mb-1.5">正文对齐方式</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['left', '左对齐', <AlignLeft className="w-3.5 h-3.5" key="l" />],
                    ['center', '居中', <AlignCenter className="w-3.5 h-3.5" key="c" />],
                    ['justify', '两端对齐', <AlignJustify className="w-3.5 h-3.5" key="j" />],
                  ] as [TextAlign, string, React.ReactNode][]
                ).map(([al, label, icon]) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => updateTypography({ textAlign: al })}
                    className={`flex items-center justify-center gap-1 py-1.5 rounded-lg border text-[11px] cursor-pointer ${
                      typography.textAlign === al
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {icon}
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Custom Colors */}
          <section className="space-y-2.5 pt-3 border-t border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">自定义配色覆盖</h3>
              <button
                type="button"
                onClick={resetTypographyColors}
                className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>还原主题色</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  label: '标题文字色',
                  key: 'titleColorOverride' as const,
                  fallback: theme.colors.titleColor,
                },
                {
                  label: '正文文字色',
                  key: 'textColorOverride' as const,
                  fallback: theme.colors.textColor,
                },
                {
                  label: '主题强调色',
                  key: 'accentColorOverride' as const,
                  fallback: theme.colors.accentColor,
                },
                {
                  label: '卡片底色',
                  key: 'cardBgOverride' as const,
                  fallback: theme.colors.cardBg.startsWith('#')
                    ? theme.colors.cardBg
                    : '#ffffff',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer"
                >
                  <span className="text-[11px] text-zinc-300">{item.label}</span>
                  <input
                    type="color"
                    value={typography[item.key] || item.fallback}
                    onChange={(e) => updateTypography({ [item.key]: e.target.value })}
                    className="w-5 h-5 bg-transparent border-none cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= TAB 3: CANVAS & ASPECT RATIO ================= */}
      {tab === 'canvas' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Aspect Ratio Presets */}
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-zinc-200">尺寸与长宽比预设</h3>
              {canvas.height !== null && (
                <button
                  type="button"
                  onClick={swapCanvasOrientation}
                  className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>横竖翻转</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {ASPECT_PRESETS.map((p) => {
                const active = canvas.aspectPresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyAspectPreset(p.id)}
                    className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[11px]">{p.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">
                        {p.ratioLabel}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-1 font-mono">
                      {p.width} × {p.height ?? '自适应'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Width & Height */}
            <div className="grid grid-cols-2 gap-2 pt-1.5">
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">自定义宽 (px)</label>
                <input
                  type="number"
                  min={360}
                  max={2400}
                  value={canvas.width}
                  onChange={(e) =>
                    updateCanvas({
                      aspectPresetId: 'custom',
                      width: Math.max(360, Math.min(2400, Number(e.target.value) || 800)),
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-indigo-500 select-text"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  自定义高（留空=长图）
                </label>
                <input
                  type="number"
                  min={300}
                  max={3600}
                  placeholder="自适应"
                  value={canvas.height ?? ''}
                  onChange={(e) => {
                    const val = e.target.value.trim();
                    updateCanvas({
                      aspectPresetId: 'custom',
                      height: val ? Math.max(300, Math.min(3600, Number(val))) : null,
                    });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-indigo-500 select-text"
                />
              </div>
            </div>

            {canvas.height !== null && (
              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <div>
                  <div className="text-zinc-300 text-[11px]">固定比例超长文字自动缩放适配</div>
                  <div className="text-zinc-500 text-[10px]">防止内容溢出被裁切</div>
                </div>
                <input
                  type="checkbox"
                  checked={canvas.autoFitText}
                  onChange={(e) => updateCanvas({ autoFitText: e.target.checked })}
                  className="accent-indigo-500"
                />
              </label>
            )}
          </section>

          {/* Box Model & Card Fine-tuning */}
          <section className="space-y-3 pt-3 border-t border-zinc-800/80">
            <h3 className="font-semibold text-zinc-200">画布边距与卡片质感</h3>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">外框留白</span>
                <span className="text-zinc-200 font-mono">{canvas.outerPadding}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={96}
                value={canvas.outerPadding}
                onChange={(e) => updateCanvas({ outerPadding: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">卡片内边距</span>
                <span className="text-zinc-200 font-mono">{canvas.innerPadding}px</span>
              </div>
              <input
                type="range"
                min={16}
                max={88}
                value={canvas.innerPadding}
                onChange={(e) => updateCanvas({ innerPadding: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">卡片圆角</span>
                <span className="text-zinc-200 font-mono">{canvas.cardRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={48}
                value={canvas.cardRadius}
                onChange={(e) => updateCanvas({ cardRadius: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">边框粗细</span>
                <span className="text-zinc-200 font-mono">{canvas.cardBorderWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                value={canvas.cardBorderWidth}
                onChange={(e) => updateCanvas({ cardBorderWidth: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>

            <div>
              <span className="block text-[11px] text-zinc-400 mb-1.5">阴影风格</span>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    ['none', '无'],
                    ['soft', '柔和'],
                    ['elevated', '悬浮'],
                    ['glass', '磨砂'],
                    ['brutal', '硬边'],
                  ] as const
                ).map(([s, label]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateCanvas({ cardShadow: s })}
                    className={`py-1.5 rounded text-[11px] cursor-pointer ${
                      canvas.cardShadow === s
                        ? 'bg-indigo-600 text-white'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between cursor-pointer pt-1">
              <span className="text-[11px] text-zinc-300">显示 macOS 窗口红黄绿圆点</span>
              <input
                type="checkbox"
                checked={canvas.showWindowDots}
                onChange={(e) => updateCanvas({ showWindowDots: e.target.checked })}
                className="accent-indigo-500"
              />
            </label>
          </section>

          {/* Offline Vector Textures */}
          <section className="space-y-2.5 pt-3 border-t border-zinc-800/80">
            <h3 className="font-semibold text-zinc-200">矢量艺术纹理叠层</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {TEXTURE_PRESETS.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() =>
                    updateCanvas({
                      texture: tx.id,
                      textureOpacity:
                        tx.id === 'none'
                          ? 0
                          : canvas.textureOpacity === 0
                            ? 0.16
                            : canvas.textureOpacity,
                    })
                  }
                  className={`py-1.5 px-2 rounded-lg border text-[11px] text-left cursor-pointer ${
                    canvas.texture === tx.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tx.name}
                </button>
              ))}
            </div>
            {canvas.texture !== 'none' && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-400">纹理浓度</span>
                  <span className="text-zinc-200 font-mono">
                    {Math.round(canvas.textureOpacity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.04}
                  max={0.55}
                  step={0.02}
                  value={canvas.textureOpacity}
                  onChange={(e) => updateCanvas({ textureOpacity: Number(e.target.value) })}
                  className="w-full accent-indigo-500"
                />
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================= TAB 4: EXPORT ================= */}
      {tab === 'export' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 text-xs">
          {/* Format Selector */}
          <section className="space-y-2">
            <h3 className="font-semibold text-zinc-200">输出图片格式</h3>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['png', 'PNG 无损', '最佳清晰度，支持透明'],
                  ['jpeg', 'JPEG / JPG', '体积小，适合微信/社媒'],
                  ['webp', 'WebP 高效', '极小体积 + 高画质'],
                  ['svg', 'SVG 矢量', '无限缩放，可二次编辑'],
                ] as [ExportFormat, string, string][]
              ).map(([fmt, title, desc]) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => updateExportConfig({ format: fmt })}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    exportConfig.format === fmt
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-semibold">{title}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Scale / DPI */}
          {exportConfig.format !== 'svg' && (
            <section className="space-y-2 pt-3 border-t border-zinc-800/80">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-zinc-200">清晰度倍率 (DPI)</h3>
                <span className="text-[11px] font-mono text-indigo-300">
                  {finalExportW} × {finalExportH ?? '自动'} px
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {([1, 2, 3] as const).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => updateExportConfig({ scale: sc })}
                    className={`py-2 rounded-lg border font-semibold cursor-pointer ${
                      exportConfig.scale === sc
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {sc}x {sc === 1 ? '标清' : sc === 2 ? '高清' : '超清'}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Compression Quality for JPEG / WebP */}
          {(exportConfig.format === 'jpeg' || exportConfig.format === 'webp') && (
            <section className="space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">图像质量</span>
                <span className="text-zinc-200 font-mono">
                  {Math.round(exportConfig.quality * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1}
                step={0.02}
                value={exportConfig.quality}
                onChange={(e) => updateExportConfig({ quality: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </section>
          )}

          {/* File Name Prefix */}
          <section className="space-y-1.5">
            <label className="block text-[11px] text-zinc-400">导出文件名前缀</label>
            <input
              value={exportConfig.fileNamePrefix}
              onChange={(e) => updateExportConfig({ fileNamePrefix: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono outline-none focus:border-indigo-500 select-text"
            />
          </section>

          {/* Export Action Buttons */}
          <section className="space-y-2 pt-3 border-t border-zinc-800/80">
            <button
              type="button"
              disabled={exporting}
              onClick={onExportCurrent}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/50 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>
                {exporting
                  ? '正在渲染高清海报...'
                  : `导出当前海报 (${exportConfig.format.toUpperCase()})`}
              </span>
            </button>

            {totalPages > 1 && (
              <button
                type="button"
                disabled={exporting}
                onClick={onExportZip}
                className="w-full py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Archive className="w-4 h-4" />
                <span>批量导出全部 {totalPages} 页 (ZIP)</span>
              </button>
            )}

            <button
              type="button"
              disabled={exporting}
              onClick={onCopyClipboard}
              className="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium flex items-center justify-center gap-2 border border-zinc-700/70 transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>复制高清 PNG 到剪贴板</span>
            </button>
          </section>

          {/* Local Offline Project Backup */}
          <section className="space-y-2 pt-3 border-t border-zinc-800/80">
            <h3 className="font-semibold text-zinc-300">离线工程备份</h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSaveProject}
                className="py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>存为工程 JSON</span>
              </button>
              <button
                type="button"
                onClick={onExportMarkdown}
                className="py-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
                <span>导出 .md 源码</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </aside>
  );
});
