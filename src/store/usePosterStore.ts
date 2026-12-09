import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CanvasConfig,
  CoverConfig,
  BackgroundImageConfig,
  ExportConfig,
  LayoutMode,
  MetaConfig,
  PosterSnapshot,
  StickerItem,
  TypographyConfig,
} from '../types/poster';
import { THEME_PRESETS, FONT_PRESETS } from '../data/themes';
import { ASPECT_PRESETS, MARKDOWN_SAMPLES } from '../data/presets';

const DEFAULT_THEME = THEME_PRESETS[0];
const DEFAULT_SAMPLE = MARKDOWN_SAMPLES[0];
const DEFAULT_ASPECT = ASPECT_PRESETS[0];

const createInitialSnapshot = (): PosterSnapshot => ({
  markdown: DEFAULT_SAMPLE.markdown,
  themeId: DEFAULT_THEME.id,
  layoutMode: DEFAULT_SAMPLE.layoutMode,
  typography: {
    fontFamily: DEFAULT_THEME.fontFamily,
    titleFontFamily: DEFAULT_THEME.titleFontFamily,
    customFontName: '',
    baseFontSize: 16,
    titleScale: 2.05,
    lineHeight: 1.72,
    letterSpacing: 0.01,
    paragraphGap: 14,
    textAlign: 'left',
    titleColorOverride: '',
    textColorOverride: '',
    accentColorOverride: '',
    cardBgOverride: '',
    outerBgOverride: '',
  },
  canvas: {
    aspectPresetId: DEFAULT_ASPECT.id,
    width: DEFAULT_ASPECT.width,
    height: DEFAULT_ASPECT.height,
    lockAspectRatio: false,
    autoFitText: true,
    outerPadding: DEFAULT_THEME.outerPadding,
    innerPadding: DEFAULT_THEME.innerPadding,
    cardRadius: DEFAULT_THEME.cardRadius,
    cardBorderWidth: DEFAULT_THEME.cardBorderWidth,
    cardShadow: DEFAULT_THEME.cardShadow,
    texture: DEFAULT_THEME.recommendedTexture,
    textureOpacity: DEFAULT_THEME.textureOpacity,
    showWindowDots: Boolean(DEFAULT_THEME.showWindowDots),
  },
  cover: {
    imageUrl: '',
    position: 'top',
    height: 220,
    borderRadius: 16,
    objectPositionY: 50,
    brightness: 1,
  },
  backgroundImage: {
    imageUrl: '',
    opacity: 0.85,
    blur: 0,
    overlayColor: '#0f172a',
    overlayOpacity: 0.25,
  },
  meta: {
    showHeader: true,
    badgeText: DEFAULT_SAMPLE.badgeText,
    heroIcon: DEFAULT_SAMPLE.heroIcon,
    heroIconColor: '',
    heroIconSize: 32,
    logoUrl: '',
    showFooter: true,
    author: '墨绘 Poster Studio',
    subtitle: '离线 Markdown 海报工坊',
    dateText: new Date().toISOString().slice(0, 10),
    showDate: true,
    showPageNumber: true,
    showQrCode: false,
    qrCodeValue: 'https://github.com',
    qrCodeLabel: '扫码了解更多',
  },
  stickers: [],
});

const MAX_HISTORY = 40;

interface PosterStore extends PosterSnapshot {
  exportConfig: ExportConfig;
  selectedStickerId: string | null;
  activePageIndex: number;
  zoom: number;
  past: PosterSnapshot[];
  future: PosterSnapshot[];

  // Actions
  setMarkdown: (md: string) => void;
  insertMarkdownAtCursor: (snippet: string) => void;
  applyTheme: (themeId: string) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  updateTypography: (patch: Partial<TypographyConfig>) => void;
  resetTypographyColors: () => void;
  updateCanvas: (patch: Partial<CanvasConfig>) => void;
  applyAspectPreset: (presetId: string) => void;
  swapCanvasOrientation: () => void;
  updateCover: (patch: Partial<CoverConfig>) => void;
  updateBackgroundImage: (patch: Partial<BackgroundImageConfig>) => void;
  updateMeta: (patch: Partial<MetaConfig>) => void;
  updateExportConfig: (patch: Partial<ExportConfig>) => void;

  // Stickers
  addSticker: (sticker: Omit<StickerItem, 'id'>) => string;
  updateSticker: (id: string, patch: Partial<StickerItem>, recordHistory?: boolean) => void;
  removeSticker: (id: string) => void;
  bringStickerToFront: (id: string) => void;
  sendStickerToBack: (id: string) => void;
  clearStickers: () => void;
  selectSticker: (id: string | null) => void;

  // Samples & Pages & Zoom
  applySample: (sampleId: string) => void;
  setActivePageIndex: (idx: number) => void;
  setZoom: (zoom: number) => void;

  // History & Project IO
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  exportProjectJson: () => string;
  importProjectJson: (raw: string) => boolean;
  resetAll: () => void;
}

const pickSnapshot = (s: PosterSnapshot): PosterSnapshot => ({
  markdown: s.markdown,
  themeId: s.themeId,
  layoutMode: s.layoutMode,
  typography: { ...s.typography },
  canvas: { ...s.canvas },
  cover: { ...s.cover },
  backgroundImage: { ...s.backgroundImage },
  meta: { ...s.meta },
  stickers: s.stickers.map((st) => ({ ...st })),
});

export const usePosterStore = create<PosterStore>()(
  persist(
    (set, get) => ({
      ...createInitialSnapshot(),
      exportConfig: {
        format: 'png',
        scale: 2,
        quality: 0.92,
        fileNamePrefix: 'md-poster',
      },
      selectedStickerId: null,
      activePageIndex: 0,
      zoom: 0.72,
      past: [],
      future: [],

      pushHistory: () => {
        const snap = pickSnapshot(get());
        set((state) => ({
          past: [...state.past.slice(-(MAX_HISTORY - 1)), snap],
          future: [],
        }));
      },

      undo: () => {
        const { past } = get();
        if (past.length === 0) return;
        const previous = past[past.length - 1];
        const current = pickSnapshot(get());
        set((state) => ({
          ...previous,
          past: state.past.slice(0, -1),
          future: [current, ...state.future.slice(0, MAX_HISTORY - 1)],
          selectedStickerId: null,
        }));
      },

      redo: () => {
        const { future } = get();
        if (future.length === 0) return;
        const next = future[0];
        const current = pickSnapshot(get());
        set((state) => ({
          ...next,
          past: [...state.past.slice(-(MAX_HISTORY - 1)), current],
          future: state.future.slice(1),
          selectedStickerId: null,
        }));
      },

      setMarkdown: (markdown) => {
        set({ markdown });
      },

      insertMarkdownAtCursor: (snippet) => {
        get().pushHistory();
        set((state) => ({
          markdown: `${state.markdown}${state.markdown.endsWith('\n') || !state.markdown ? '' : '\n'}${snippet}`,
        }));
      },

      applyTheme: (themeId) => {
        const theme = THEME_PRESETS.find((t) => t.id === themeId);
        if (!theme) return;
        get().pushHistory();
        set((state) => ({
          themeId: theme.id,
          layoutMode: theme.recommendedLayout,
          typography: {
            ...state.typography,
            fontFamily: theme.fontFamily,
            titleFontFamily: theme.titleFontFamily,
            titleColorOverride: '',
            textColorOverride: '',
            accentColorOverride: '',
            cardBgOverride: '',
            outerBgOverride: '',
          },
          canvas: {
            ...state.canvas,
            outerPadding: theme.outerPadding,
            innerPadding: theme.innerPadding,
            cardRadius: theme.cardRadius,
            cardBorderWidth: theme.cardBorderWidth,
            cardShadow: theme.cardShadow,
            texture: theme.recommendedTexture,
            textureOpacity: theme.textureOpacity,
            showWindowDots: Boolean(theme.showWindowDots),
          },
        }));
      },

      setLayoutMode: (layoutMode) => {
        get().pushHistory();
        set({ layoutMode });
      },

      updateTypography: (patch) => {
        set((state) => ({
          typography: { ...state.typography, ...patch },
        }));
      },

      resetTypographyColors: () => {
        get().pushHistory();
        set((state) => ({
          typography: {
            ...state.typography,
            titleColorOverride: '',
            textColorOverride: '',
            accentColorOverride: '',
            cardBgOverride: '',
            outerBgOverride: '',
          },
        }));
      },

      updateCanvas: (patch) => {
        set((state) => ({
          canvas: { ...state.canvas, ...patch },
        }));
      },

      applyAspectPreset: (presetId) => {
        const preset = ASPECT_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        get().pushHistory();
        set((state) => ({
          canvas: {
            ...state.canvas,
            aspectPresetId: preset.id,
            width: preset.width,
            height: preset.height,
          },
        }));
      },

      swapCanvasOrientation: () => {
        const { canvas } = get();
        if (canvas.height === null) return;
        get().pushHistory();
        set((state) => ({
          canvas: {
            ...state.canvas,
            aspectPresetId: 'custom',
            width: state.canvas.height ?? state.canvas.width,
            height: state.canvas.width,
          },
        }));
      },

      updateCover: (patch) => {
        set((state) => ({
          cover: { ...state.cover, ...patch },
        }));
      },

      updateBackgroundImage: (patch) => {
        set((state) => ({
          backgroundImage: { ...state.backgroundImage, ...patch },
        }));
      },

      updateMeta: (patch) => {
        set((state) => ({
          meta: { ...state.meta, ...patch },
        }));
      },

      updateExportConfig: (patch) => {
        set((state) => ({
          exportConfig: { ...state.exportConfig, ...patch },
        }));
      },

      addSticker: (sticker) => {
        get().pushHistory();
        const id = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const next: StickerItem = { ...sticker, id };
        set((state) => ({
          stickers: [...state.stickers, next],
          selectedStickerId: id,
        }));
        return id;
      },

      updateSticker: (id, patch, recordHistory = false) => {
        if (recordHistory) get().pushHistory();
        set((state) => ({
          stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }));
      },

      removeSticker: (id) => {
        get().pushHistory();
        set((state) => ({
          stickers: state.stickers.filter((s) => s.id !== id),
          selectedStickerId: state.selectedStickerId === id ? null : state.selectedStickerId,
        }));
      },

      bringStickerToFront: (id) => {
        get().pushHistory();
        set((state) => {
          const item = state.stickers.find((s) => s.id === id);
          if (!item) return state;
          return {
            stickers: [...state.stickers.filter((s) => s.id !== id), item],
          };
        });
      },

      sendStickerToBack: (id) => {
        get().pushHistory();
        set((state) => {
          const item = state.stickers.find((s) => s.id === id);
          if (!item) return state;
          return {
            stickers: [item, ...state.stickers.filter((s) => s.id !== id)],
          };
        });
      },

      clearStickers: () => {
        get().pushHistory();
        set({ stickers: [], selectedStickerId: null });
      },

      selectSticker: (selectedStickerId) => set({ selectedStickerId }),

      applySample: (sampleId) => {
        const sample = MARKDOWN_SAMPLES.find((s) => s.id === sampleId);
        if (!sample) return;
        const theme = THEME_PRESETS.find((t) => t.id === sample.themeId) ?? THEME_PRESETS[0];
        const aspect = ASPECT_PRESETS.find((a) => a.id === sample.aspectPresetId) ?? ASPECT_PRESETS[0];
        get().pushHistory();
        set((state) => ({
          markdown: sample.markdown,
          themeId: theme.id,
          layoutMode: sample.layoutMode,
          activePageIndex: 0,
          typography: {
            ...state.typography,
            fontFamily: theme.fontFamily,
            titleFontFamily: theme.titleFontFamily,
            titleColorOverride: '',
            textColorOverride: '',
            accentColorOverride: '',
            cardBgOverride: '',
            outerBgOverride: '',
          },
          canvas: {
            ...state.canvas,
            aspectPresetId: aspect.id,
            width: aspect.width,
            height: aspect.height,
            outerPadding: theme.outerPadding,
            innerPadding: theme.innerPadding,
            cardRadius: theme.cardRadius,
            cardBorderWidth: theme.cardBorderWidth,
            cardShadow: theme.cardShadow,
            texture: theme.recommendedTexture,
            textureOpacity: theme.textureOpacity,
            showWindowDots: Boolean(theme.showWindowDots),
          },
          meta: {
            ...state.meta,
            heroIcon: sample.heroIcon,
            badgeText: sample.badgeText,
          },
        }));
      },

      setActivePageIndex: (activePageIndex) => set({ activePageIndex }),

      setZoom: (zoom) => set({ zoom: Math.min(1.6, Math.max(0.25, zoom)) }),

      exportProjectJson: () => {
        const snap = pickSnapshot(get());
        return JSON.stringify(
          {
            app: 'md-poster-studio',
            version: 1,
            exportedAt: new Date().toISOString(),
            data: snap,
          },
          null,
          2,
        );
      },

      importProjectJson: (raw) => {
        try {
          const parsed = JSON.parse(raw);
          const data = parsed?.data ?? parsed;
          if (!data || typeof data.markdown !== 'string') return false;
          get().pushHistory();
          const initial = createInitialSnapshot();
          set({
            markdown: data.markdown,
            themeId: data.themeId ?? initial.themeId,
            layoutMode: data.layoutMode ?? initial.layoutMode,
            typography: { ...initial.typography, ...(data.typography ?? {}) },
            canvas: { ...initial.canvas, ...(data.canvas ?? {}) },
            cover: { ...initial.cover, ...(data.cover ?? {}) },
            backgroundImage: { ...initial.backgroundImage, ...(data.backgroundImage ?? {}) },
            meta: { ...initial.meta, ...(data.meta ?? {}) },
            stickers: Array.isArray(data.stickers) ? data.stickers : [],
            activePageIndex: 0,
            selectedStickerId: null,
          });
          return true;
        } catch {
          return false;
        }
      },

      resetAll: () => {
        get().pushHistory();
        set({
          ...createInitialSnapshot(),
          selectedStickerId: null,
          activePageIndex: 0,
        });
      },
    }),
    {
      name: 'md-poster-studio-v1',
      partialize: (state) => ({
        markdown: state.markdown,
        themeId: state.themeId,
        layoutMode: state.layoutMode,
        typography: state.typography,
        canvas: state.canvas,
        cover: state.cover,
        backgroundImage: state.backgroundImage,
        meta: state.meta,
        stickers: state.stickers,
        exportConfig: state.exportConfig,
      }),
    },
  ),
);

export const getEffectiveTheme = (themeId: string) =>
  THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];

export const getEffectiveFont = (typography: TypographyConfig) => {
  if (typography.customFontName.trim()) {
    return `"${typography.customFontName.trim()}", ${FONT_PRESETS[0].value}`;
  }
  return typography.fontFamily || FONT_PRESETS[0].value;
};
