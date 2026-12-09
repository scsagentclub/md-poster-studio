export type LayoutMode =
  | 'card'        // 经典居中精致卡片
  | 'fullbleed'   // 全画幅满版杂志海报
  | 'editorial'   // 杂志双栏/大封面社论
  | 'infographic' // 信息图要点分块网格
  | 'quote';      // 极简金句引语海报

export type TextureType =
  | 'none'
  | 'dots'
  | 'grid'
  | 'blueprint'
  | 'diagonal'
  | 'noise'
  | 'paper'
  | 'rings'
  | 'waves'
  | 'cross';

export type CoverPosition = 'top' | 'inset' | 'left' | 'background' | 'hidden';

export type TextAlign = 'left' | 'center' | 'justify';

export type ExportFormat = 'png' | 'jpeg' | 'webp' | 'svg';

export type StickerType = 'icon' | 'text' | 'image' | 'badge' | 'qrcode';

export interface StickerItem {
  id: string;
  type: StickerType;
  /** X position in percentage (0-100) relative to poster width */
  x: number;
  /** Y position in percentage (0-100) relative to poster height */
  y: number;
  /** Width in px (for image/qrcode/text box) or icon size in px */
  size: number;
  /** Rotation in degrees */
  rotation: number;
  opacity: number;
  /** Iconify name like "lucide:sparkles" */
  iconName?: string;
  /** Text content for text/badge or URL for qrcode */
  content?: string;
  /** Data URL for uploaded image or built-in SVG illustration */
  imageUrl?: string;
  color?: string;
  bgColor?: string;
  fontWeight?: number;
  borderRadius?: number;
  locked?: boolean;
  hidden?: boolean;
}

export interface AspectPreset {
  id: string;
  name: string;
  tag: string;
  ratioLabel: string;
  width: number;
  /** null means auto-grow height (long poster) */
  height: number | null;
}

export interface ThemeColors {
  outerBg: string;      // CSS color or linear/radial-gradient
  cardBg: string;       // CSS color or rgba
  cardBorder: string;
  titleColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  codeBg: string;
  codeText: string;
  highlightBg: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  enName: string;
  category: 'minimal' | 'editorial' | 'modern' | 'creative' | 'dark';
  description: string;
  recommendedLayout: LayoutMode;
  recommendedTexture: TextureType;
  textureOpacity: number;
  fontFamily: string;
  titleFontFamily: string;
  cardRadius: number;
  cardShadow: 'none' | 'soft' | 'elevated' | 'brutal' | 'glass';
  cardBorderWidth: number;
  outerPadding: number;
  innerPadding: number;
  showWindowDots?: boolean;
  showHeaderRule?: boolean;
  isDark?: boolean;
  colors: ThemeColors;
}

export interface TypographyConfig {
  fontFamily: string;
  titleFontFamily: string;
  customFontName: string;
  baseFontSize: number;      // px (13 - 26)
  titleScale: number;        // multiplier (1.4 - 3.2)
  lineHeight: number;        // 1.3 - 2.2
  letterSpacing: number;     // em (-0.04 - 0.15)
  paragraphGap: number;      // px (8 - 32)
  textAlign: TextAlign;
  // Color overrides (empty string = inherit theme)
  titleColorOverride: string;
  textColorOverride: string;
  accentColorOverride: string;
  cardBgOverride: string;
  outerBgOverride: string;
}

export interface CoverConfig {
  imageUrl: string;
  position: CoverPosition;
  height: number;           // px (120 - 520)
  borderRadius: number;     // px
  objectPositionY: number;  // 0 - 100%
  brightness: number;       // 0.4 - 1.3
}

export interface BackgroundImageConfig {
  imageUrl: string;
  opacity: number;          // 0 - 1
  blur: number;             // 0 - 30 px
  overlayColor: string;
  overlayOpacity: number;   // 0 - 0.85
}

export interface MetaConfig {
  showHeader: boolean;
  badgeText: string;
  heroIcon: string;         // Iconify icon name e.g. "lucide:sparkles" or ""
  heroIconColor: string;
  heroIconSize: number;
  logoUrl: string;          // Optional uploaded brand logo
  showFooter: boolean;
  author: string;
  subtitle: string;
  dateText: string;
  showDate: boolean;
  showPageNumber: boolean;
  showQrCode: boolean;
  qrCodeValue: string;
  qrCodeLabel: string;
}

export interface CanvasConfig {
  aspectPresetId: string;
  width: number;
  height: number | null;    // null = auto long poster
  lockAspectRatio: boolean;
  autoFitText: boolean;     // auto scale down when content overflows fixed height
  outerPadding: number;     // 0 - 96
  innerPadding: number;     // 16 - 88
  cardRadius: number;       // 0 - 48
  cardBorderWidth: number;  // 0 - 6
  cardShadow: 'none' | 'soft' | 'elevated' | 'brutal' | 'glass';
  texture: TextureType;
  textureOpacity: number;   // 0 - 0.6
  showWindowDots: boolean;
}

export interface ExportConfig {
  format: ExportFormat;
  scale: 1 | 2 | 3;
  quality: number;          // 0.6 - 1.0 (for jpeg/webp)
  fileNamePrefix: string;
}

export interface PosterSnapshot {
  markdown: string;
  themeId: string;
  layoutMode: LayoutMode;
  typography: TypographyConfig;
  canvas: CanvasConfig;
  cover: CoverConfig;
  backgroundImage: BackgroundImageConfig;
  meta: MetaConfig;
  stickers: StickerItem[];
}
