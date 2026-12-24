import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react/offline';
import { useOfflineIcons } from '../data/icons';
import QRCode from 'qrcode';
import { usePosterStore, getEffectiveTheme, getEffectiveFont } from '../store/usePosterStore';
import { getTextureSvgDataUri } from '../data/presets';
import { parseInfographicStructure, renderPosterMarkdown, useMarkdownTools } from '../utils/markdown';
import { StickerLayer } from './StickerLayer';

interface PosterCanvasProps {
  pageMarkdown: string;
  pageIndex: number;
  totalPages: number;
  zoom: number;
  exportRef?: React.RefObject<HTMLDivElement | null>;
  interactive?: boolean;
}

const getShadowCss = (
  shadow: 'none' | 'soft' | 'elevated' | 'brutal' | 'glass',
  borderColor: string,
): string => {
  switch (shadow) {
    case 'none':
      return 'none';
    case 'soft':
      return '0 14px 36px -10px rgba(15, 23, 42, 0.14), 0 4px 12px -4px rgba(15, 23, 42, 0.08)';
    case 'elevated':
      return '0 30px 70px -18px rgba(15, 23, 42, 0.28), 0 12px 24px -8px rgba(15, 23, 42, 0.14)';
    case 'brutal':
      return `8px 8px 0px 0px ${borderColor || '#18181b'}`;
    case 'glass':
      return '0 24px 64px -12px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)';
  }
};

export const PosterCanvas: React.FC<PosterCanvasProps> = React.memo(({
  pageMarkdown,
  pageIndex,
  totalPages,
  zoom,
  exportRef,
  interactive = true,
}) => {
  const themeId = usePosterStore(s => s.themeId);
  const layoutMode = usePosterStore(s => s.layoutMode);
  const typography = usePosterStore(s => s.typography);
  const canvas = usePosterStore(s => s.canvas);
  const cover = usePosterStore(s => s.cover);
  const backgroundImage = usePosterStore(s => s.backgroundImage);
  const meta = usePosterStore(s => s.meta);
  const { selectSticker } = usePosterStore.getState();

  const theme = getEffectiveTheme(themeId);
  const bodyFont = getEffectiveFont(typography);
  const titleFont = typography.customFontName.trim()
    ? bodyFont
    : typography.titleFontFamily || bodyFont;

  // Resolved colors with user overrides
  const outerBg = typography.outerBgOverride || theme.colors.outerBg;
  const cardBg = typography.cardBgOverride || theme.colors.cardBg;
  const titleColor = typography.titleColorOverride || theme.colors.titleColor;
  const textColor = typography.textColorOverride || theme.colors.textColor;
  const accentColor = typography.accentColorOverride || theme.colors.accentColor;
  const mutedColor = theme.colors.mutedColor;
  const cardBorder = theme.colors.cardBorder;

  const textureUri = useMemo(
    () => getTextureSvgDataUri(canvas.texture, Boolean(theme.isDark)),
    [canvas.texture, theme.isDark],
  );

  // Offline QR code for footer
  const [footerQrUrl, setFooterQrUrl] = useState('');
  useEffect(() => {
    if (!meta.showQrCode) {
      setFooterQrUrl('');
      return;
    }
    let active = true;
    QRCode.toDataURL(meta.qrCodeValue || 'https://github.com', {
      width: 180,
      margin: 1,
      color: {
        dark: theme.isDark ? '#f8fafc' : '#0f172a',
        light: '#00000000',
      },
    })
      .then((url) => {
        if (active) setFooterQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [meta.showQrCode, meta.qrCodeValue, theme.isDark]);

  const iconIds = useMemo(() => {
    const ids = Array.from(pageMarkdown.matchAll(/:icon\[([a-z0-9-]+:[a-z0-9-]+)\]:/gi), m => m[1].toLowerCase());
    if (meta.showHeader && !meta.logoUrl && meta.heroIcon) ids.push(meta.heroIcon);
    return ids;
  }, [pageMarkdown, meta.showHeader, meta.logoUrl, meta.heroIcon]);
  const { icons, status: iconStatus } = useOfflineIcons(iconIds);
  const { tools, status: markdownStatus } = useMarkdownTools(pageMarkdown);
  const assetStatus = iconStatus ?? markdownStatus;
  const infographicData = useMemo(
    () => layoutMode === 'infographic' ? parseInfographicStructure(pageMarkdown, icons, tools) : null,
    [layoutMode, pageMarkdown, icons, tools],
  );
  const renderedHtml = useMemo(
    () => infographicData ? infographicData.headerHtml : renderPosterMarkdown(pageMarkdown, icons, tools),
    [infographicData, pageMarkdown, icons, tools],
  );

  // Measure rendered poster height for sticker positioning & auto-fit scale
  const internalRef = useRef<HTMLDivElement | null>(null);
  const posterNodeRef = exportRef ?? internalRef;
  const contentWrapRef = useRef<HTMLDivElement | null>(null);
  const contentInnerRef = useRef<HTMLDivElement | null>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number>(canvas.height ?? 1080);
  const [autoScale, setAutoScale] = useState<number>(1);

  useLayoutEffect(() => {
    if (assetStatus === 'loading') return;
    const posterEl = posterNodeRef.current;
    if (posterEl) {
      setMeasuredHeight(posterEl.offsetHeight || canvas.height || 1080);
    }

    if (!canvas.height || !canvas.autoFitText) {
      setAutoScale(1);
      return;
    }

    const wrap = contentWrapRef.current;
    const inner = contentInnerRef.current;
    if (!wrap || !inner) {
      setAutoScale(1);
      return;
    }

    // Temporarily reset scale to measure natural content height
    const availH = wrap.clientHeight;
    const naturalH = inner.scrollHeight;
    if (availH > 40 && naturalH > availH) {
      const ratio = Math.max(0.56, Math.min(1, (availH - 4) / naturalH));
      setAutoScale(ratio);
    } else {
      setAutoScale(1);
    }
  }, [
    pageMarkdown,
    assetStatus,
    layoutMode,
    canvas.width,
    canvas.height,
    canvas.autoFitText,
    canvas.outerPadding,
    canvas.innerPadding,
    typography.baseFontSize,
    typography.titleScale,
    typography.lineHeight,
    typography.paragraphGap,
    cover.imageUrl,
    cover.position,
    cover.height,
    meta.showHeader,
    meta.showFooter,
    meta.showQrCode,
    posterNodeRef,
  ]);

  const isFullbleed = layoutMode === 'fullbleed';
  const isQuote = layoutMode === 'quote';
  const isEditorial = layoutMode === 'editorial';
  const isInfographic = layoutMode === 'infographic';
  const effectiveOuterPad = isFullbleed ? 0 : canvas.outerPadding;

  const hasCover = Boolean(cover.imageUrl) && cover.position !== 'hidden';
  const isLeftCover = hasCover && cover.position === 'left';
  const isBgCover = hasCover && cover.position === 'background';

  const cssVars: React.CSSProperties = {
    ['--poster-title' as string]: titleColor,
    ['--poster-text' as string]: textColor,
    ['--poster-muted' as string]: mutedColor,
    ['--poster-accent' as string]: accentColor,
    ['--poster-code-bg' as string]: theme.colors.codeBg,
    ['--poster-code-text' as string]: theme.colors.codeText,
    ['--poster-highlight-bg' as string]: theme.colors.highlightBg,
    ['--poster-card-border' as string]: cardBorder,
    ['--poster-font-size' as string]: `${(typography.baseFontSize * autoScale).toFixed(2)}px`,
    ['--poster-title-scale' as string]: String(typography.titleScale),
    ['--poster-line-height' as string]: String(typography.lineHeight),
    ['--poster-letter-spacing' as string]: `${typography.letterSpacing}em`,
    ['--poster-para-gap' as string]: `${Math.round(typography.paragraphGap * autoScale)}px`,
    ['--poster-text-align' as string]: isQuote ? 'center' : typography.textAlign,
    ['--poster-title-font' as string]: titleFont,
  };

  return (
    <div
      ref={posterNodeRef}
      data-assets={assetStatus}
      data-page-index={pageIndex}
      onClick={() => interactive && selectSticker(null)}
      style={{
        ...cssVars,
        width: `${canvas.width}px`,
        height: canvas.height ? `${canvas.height}px` : 'auto',
        minHeight: canvas.height ? `${canvas.height}px` : '480px',
        background: outerBg,
        padding: `${effectiveOuterPad}px`,
        fontFamily: bodyFont,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
      className={`poster-root poster-layout-${layoutMode}`}
    >
      {/* Uploaded Custom Background Image Layer */}
      {backgroundImage.imageUrl && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url("${backgroundImage.imageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: backgroundImage.opacity,
            filter: backgroundImage.blur > 0 ? `blur(${backgroundImage.blur}px)` : undefined,
            transform: backgroundImage.blur > 0 ? 'scale(1.06)' : undefined,
            zIndex: 0,
          }}
        />
      )}

      {/* Cover Image in full-background mode */}
      {isBgCover && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url("${cover.imageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: `center ${cover.objectPositionY}%`,
            filter: `brightness(${cover.brightness})`,
            zIndex: 0,
          }}
        />
      )}

      {/* Background Overlay Tint */}
      {(backgroundImage.imageUrl || isBgCover) && backgroundImage.overlayOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: backgroundImage.overlayColor,
            opacity: backgroundImage.overlayOpacity,
            zIndex: 1,
          }}
        />
      )}

      {/* Offline Vector SVG Texture Overlay */}
      {textureUri && canvas.textureOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: textureUri,
            opacity: canvas.textureOpacity,
            pointerEvents: 'none',
            zIndex: 2,
          }}
        />
      )}

      {/* Main Card Surface */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          flexDirection: isLeftCover ? 'row' : 'column',
          background: isFullbleed ? (isBgCover ? 'transparent' : cardBg) : cardBg,
          borderRadius: isFullbleed ? 0 : `${canvas.cardRadius}px`,
          border:
            !isFullbleed && canvas.cardBorderWidth > 0
              ? `${canvas.cardBorderWidth}px solid ${cardBorder}`
              : 'none',
          boxShadow: isFullbleed ? 'none' : getShadowCss(canvas.cardShadow, cardBorder),
          backdropFilter: canvas.cardShadow === 'glass' ? 'blur(20px)' : undefined,
          WebkitBackdropFilter: canvas.cardShadow === 'glass' ? 'blur(20px)' : undefined,
          overflow: 'hidden',
        }}
      >
        {/* Top Full-Bleed Cover Image */}
        {hasCover && cover.position === 'top' && (
          <div
            style={{
              width: '100%',
              height: `${cover.height}px`,
              overflow: 'hidden',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <img
              src={cover.imageUrl}
              alt="Cover"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: `center ${cover.objectPositionY}%`,
                filter: `brightness(${cover.brightness})`,
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Left Split Cover Image */}
        {isLeftCover && (
          <div
            style={{
              width: '38%',
              flexShrink: 0,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <img
              src={cover.imageUrl}
              alt="Cover"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: `center ${cover.objectPositionY}%`,
                filter: `brightness(${cover.brightness})`,
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Card Inner Container */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: `${canvas.innerPadding}px`,
            minWidth: 0,
            minHeight: 0,
          }}
        >
          {/* Optional macOS Window Dots */}
          {canvas.showWindowDots && (
            <div className="flex items-center gap-2 mb-5 shrink-0">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
              {meta.badgeText && (
                <span
                  className="ml-3 text-xs font-mono tracking-wider opacity-75"
                  style={{ color: mutedColor }}
                >
                  {meta.badgeText}
                </span>
              )}
            </div>
          )}

          {/* Poster Header Bar (Icon / Logo / Badge / Editorial Rule) */}
          {meta.showHeader && (
            <div
              className={`shrink-0 ${isQuote ? 'flex flex-col items-center text-center' : 'flex items-center justify-between gap-4'}`}
              style={{
                marginBottom: `${Math.round(24 * autoScale)}px`,
                paddingBottom:
                  isEditorial || theme.showHeaderRule ? `${Math.round(14 * autoScale)}px` : 0,
                borderBottom:
                  isEditorial || theme.showHeaderRule
                    ? `1.5px solid ${cardBorder}`
                    : 'none',
              }}
            >
              <div className={`flex items-center gap-3 ${isQuote ? 'justify-center' : ''}`}>
                {meta.logoUrl ? (
                  <img
                    src={meta.logoUrl}
                    alt="Logo"
                    style={{
                      height: Math.round(meta.heroIconSize * 1.15),
                      width: 'auto',
                      maxWidth: 140,
                      objectFit: 'contain',
                      borderRadius: 6,
                    }}
                  />
                ) : meta.heroIcon ? (
                  <div
                    style={{
                      width: Math.round(meta.heroIconSize * 1.48),
                      height: Math.round(meta.heroIconSize * 1.48),
                      borderRadius: 14,
                      background: theme.colors.highlightBg,
                      color: meta.heroIconColor || accentColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon
                      icon={icons.get(meta.heroIcon) ?? meta.heroIcon}
                      width={meta.heroIconSize}
                      height={meta.heroIconSize}
                    />
                  </div>
                ) : null}

                {meta.badgeText && !canvas.showWindowDots && (
                  <span
                    style={{
                      color: accentColor,
                      background: isEditorial ? 'transparent' : theme.colors.highlightBg,
                      padding: isEditorial ? '0' : '5px 12px',
                      borderRadius: 999,
                      fontSize: Math.max(11, Math.round(12 * autoScale)),
                      fontWeight: 700,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {meta.badgeText}
                  </span>
                )}
              </div>

              {!isQuote && meta.showDate && meta.dateText && (
                <span
                  style={{
                    color: mutedColor,
                    fontSize: Math.max(11, Math.round(12 * autoScale)),
                    fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                    letterSpacing: '0.04em',
                    flexShrink: 0,
                  }}
                >
                  {meta.dateText}
                </span>
              )}
            </div>
          )}

          {/* Inset Rounded Cover Image */}
          {hasCover && cover.position === 'inset' && (
            <div
              style={{
                width: '100%',
                height: `${Math.round(cover.height * autoScale)}px`,
                borderRadius: `${cover.borderRadius}px`,
                overflow: 'hidden',
                marginBottom: `${Math.round(24 * autoScale)}px`,
                flexShrink: 0,
              }}
            >
              <img
                src={cover.imageUrl}
                alt="Cover"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: `center ${cover.objectPositionY}%`,
                  filter: `brightness(${cover.brightness})`,
                  display: 'block',
                }}
              />
            </div>
          )}

          {/* Decorative Giant Quote Mark */}
          {isQuote && (
            <div
              style={{
                fontSize: Math.round(76 * autoScale),
                lineHeight: 0.7,
                fontFamily: 'Georgia, serif',
                color: accentColor,
                opacity: 0.35,
                textAlign: 'center',
                marginBottom: 8,
                userSelect: 'none',
              }}
            >
              “
            </div>
          )}

          {/* Main Auto-Layout Markdown Body Area */}
          <div
            ref={contentWrapRef}
            className={`flex-1 min-h-0 flex flex-col ${isQuote ? 'justify-center' : ''}`}
            style={{ overflow: 'hidden' }}
          >
            <div ref={contentInnerRef}>
              {isInfographic && infographicData && infographicData.sections.length > 0 ? (
                <div>
                  {infographicData.headerHtml && (
                    <div
                      className="poster-prose"
                      style={{ marginBottom: `${Math.round(22 * autoScale)}px` }}
                      dangerouslySetInnerHTML={{ __html: infographicData.headerHtml }}
                    />
                  )}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        infographicData.sections.length >= 4 && canvas.width >= 760
                          ? 'repeat(2, minmax(0, 1fr))'
                          : '1fr',
                      gap: `${Math.round(14 * autoScale)}px`,
                    }}
                  >
                    {infographicData.sections.map((sec, idx) => (
                      <div
                        key={idx}
                        style={{
                          background: theme.isDark
                            ? 'rgba(255,255,255,0.05)'
                            : 'rgba(15,23,42,0.03)',
                          border: `1px solid ${cardBorder}`,
                          borderRadius: Math.max(10, Math.min(20, canvas.cardRadius - 4)),
                          padding: `${Math.round(16 * autoScale)}px ${Math.round(18 * autoScale)}px`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            style={{
                              width: Math.round(28 * autoScale),
                              height: Math.round(28 * autoScale),
                              borderRadius: 9,
                              background: accentColor,
                              color: '#ffffff',
                              fontSize: Math.max(11, Math.round(13 * autoScale)),
                              fontWeight: 800,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {sec.iconName ? (
                              <Icon
                                icon={icons.get(sec.iconName) ?? sec.iconName}
                                width={Math.round(16 * autoScale)}
                                height={Math.round(16 * autoScale)}
                              />
                            ) : (
                              String(idx + 1).padStart(2, '0')
                            )}
                          </span>
                          <div
                            style={{
                              fontFamily: titleFont,
                              color: titleColor,
                              fontWeight: 800,
                              fontSize: `${(typography.baseFontSize * 1.1 * autoScale).toFixed(1)}px`,
                              lineHeight: 1.3,
                            }}
                          >
                            {sec.title}
                          </div>
                        </div>
                        {sec.bodyHtml && (
                          <div
                            className="poster-prose"
                            style={{
                              fontSize: `${(typography.baseFontSize * 0.92 * autoScale).toFixed(1)}px`,
                            }}
                            dangerouslySetInnerHTML={{ __html: sec.bodyHtml }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className="poster-prose"
                  dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
              )}
            </div>
          </div>

          {/* Poster Footer Bar (Author / Subtitle / Page Number / Offline QR Code) */}
          {meta.showFooter && (
            <div
              className="shrink-0 flex items-end justify-between gap-4"
              style={{
                marginTop: `${Math.round(24 * autoScale)}px`,
                paddingTop: `${Math.round(16 * autoScale)}px`,
                borderTop: `1px solid ${cardBorder}`,
              }}
            >
              <div className="min-w-0">
                {meta.author && (
                  <div
                    style={{
                      color: titleColor,
                      fontWeight: 700,
                      fontSize: Math.max(12, Math.round(14 * autoScale)),
                      lineHeight: 1.35,
                    }}
                  >
                    {meta.author}
                  </div>
                )}
                {meta.subtitle && (
                  <div
                    style={{
                      color: mutedColor,
                      fontSize: Math.max(11, Math.round(12 * autoScale)),
                      marginTop: 2,
                    }}
                  >
                    {meta.subtitle}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {meta.showPageNumber && totalPages > 1 && (
                  <span
                    style={{
                      color: mutedColor,
                      fontSize: Math.max(11, Math.round(12 * autoScale)),
                      fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                      padding: '3px 9px',
                      borderRadius: 999,
                      border: `1px solid ${cardBorder}`,
                    }}
                  >
                    {String(pageIndex + 1).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                  </span>
                )}

                {meta.showQrCode && footerQrUrl && (
                  <div className="flex items-center gap-2">
                    {meta.qrCodeLabel && (
                      <span
                        style={{
                          color: mutedColor,
                          fontSize: 11,
                          maxWidth: 80,
                          textAlign: 'right',
                          lineHeight: 1.25,
                        }}
                      >
                        {meta.qrCodeLabel}
                      </span>
                    )}
                    <img
                      src={footerQrUrl}
                      alt="QR Code"
                      style={{
                        width: Math.round(52 * autoScale),
                        height: Math.round(52 * autoScale),
                        borderRadius: 6,
                        border: `1px solid ${cardBorder}`,
                        padding: 2,
                        background: theme.isDark ? 'rgba(255,255,255,0.06)' : '#ffffff',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Free Draggable & Resizable Sticker Layer */}
      {interactive && (
        <StickerLayer
          posterWidth={canvas.width}
          posterHeight={canvas.height ?? measuredHeight}
          zoom={zoom}
        />
      )}
    </div>
  );
});
