import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react/offline';
import { useOfflineIcons } from '../data/icons';
import QRCode from 'qrcode';
import { RotateCw, Trash2 } from 'lucide-react';
import { StickerItem } from '../types/poster';
import { usePosterStore } from '../store/usePosterStore';

interface StickerLayerProps {
  posterWidth: number;
  posterHeight: number;
  zoom: number;
}

interface SnapGuides {
  vertical: boolean;
  horizontal: boolean;
}

const QrStickerView: React.FC<{ value: string; size: number; color?: string; bgColor?: string }> = ({
  value,
  size,
  color = '#0f172a',
  bgColor = '#ffffff',
}) => {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'https://github.com', {
      width: Math.max(180, size * 2),
      margin: 1,
      color: { dark: color, light: bgColor },
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size, color, bgColor]);

  if (!src) return null;
  return (
    <img
      src={src}
      alt="QR"
      draggable={false}
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        display: 'block',
        boxShadow: '0 6px 18px rgba(0,0,0,0.16)',
      }}
    />
  );
};

export const StickerLayer: React.FC<StickerLayerProps> = ({
  posterWidth,
  posterHeight,
  zoom,
}) => {
  const stickers = usePosterStore(s => s.stickers);
  const selectedStickerId = usePosterStore(s => s.selectedStickerId);
  const { selectSticker, updateSticker, removeSticker, pushHistory } = usePosterStore.getState();
  const { icons, status } = useOfflineIcons(stickers.flatMap(s =>
    s.type === 'icon' && !s.hidden && s.iconName ? [s.iconName] : [],
  ));

  const [editingId, setEditingId] = useState<string | null>(null);
  const [guides, setGuides] = useState<SnapGuides>({ vertical: false, horizontal: false });
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedStickerId || editingId) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (target?.isContentEditable) return;

      const current = usePosterStore.getState().stickers.find((s) => s.id === selectedStickerId);
      if (!current || current.locked) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        removeSticker(selectedStickerId);
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 2 : 0.4;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateSticker(selectedStickerId, {
          x: Math.max(0, Math.min(100, current.x + dx)),
          y: Math.max(0, Math.min(100, current.y + dy)),
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStickerId, editingId, removeSticker, updateSticker]);

  const startPointerAction = (
    e: React.PointerEvent,
    sticker: StickerItem,
    mode: 'move' | 'resize' | 'rotate',
  ) => {
    e.stopPropagation();
    stopDrag.current?.();
    selectSticker(sticker.id);
    if (sticker.locked) return;
    if (editingId && editingId !== sticker.id) setEditingId(null);

    pushHistory();
    const targetEl = e.currentTarget.closest('[data-sticker-box]') as HTMLElement | null;
    const rect = targetEl?.getBoundingClientRect();
    const pointerId = e.pointerId;
    const ctx = {
      startX: e.clientX,
      startY: e.clientY,
      centerX: rect ? rect.left + rect.width / 2 : e.clientX,
      centerY: rect ? rect.top + rect.height / 2 : e.clientY,
    };

    let frame = 0;
    let pending: PointerEvent | null = null;
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      pending = ev;
      if (!frame) frame = requestAnimationFrame(applyMove);
    };

    const applyMove = () => {
      frame = 0;
      if (!pending) return;
      const ev = pending;
      pending = null;

      if (mode === 'move') {
        const dx = (ev.clientX - ctx.startX) / zoom;
        const dy = (ev.clientY - ctx.startY) / zoom;
        let nextX = sticker.x + (dx / Math.max(posterWidth, 1)) * 100;
        let nextY = sticker.y + (dy / Math.max(posterHeight, 1)) * 100;

        // Magnetic center snapping
        let snapV = false;
        let snapH = false;
        if (Math.abs(nextX - 50) < 1.3) {
          nextX = 50;
          snapV = true;
        }
        if (Math.abs(nextY - 50) < 1.3) {
          nextY = 50;
          snapH = true;
        }
        setGuides(prev => prev.vertical === snapV && prev.horizontal === snapH
          ? prev : { vertical: snapV, horizontal: snapH });

        updateSticker(sticker.id, {
          x: Math.max(-5, Math.min(105, Number(nextX.toFixed(2)))),
          y: Math.max(-5, Math.min(105, Number(nextY.toFixed(2)))),
        });
      } else if (mode === 'resize') {
        const dx = (ev.clientX - ctx.startX) / zoom;
        const dy = (ev.clientY - ctx.startY) / zoom;
        const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        const nextSize = Math.max(18, Math.min(480, Math.round(sticker.size + delta)));
        updateSticker(sticker.id, { size: nextSize });
      } else if (mode === 'rotate') {
        const angle =
          (Math.atan2(ev.clientY - ctx.centerY, ev.clientX - ctx.centerX) * 180) / Math.PI + 90;
        // Snap every 15 degrees if shift held or near 0
        let rounded = Math.round(angle);
        if (Math.abs(rounded) < 4) rounded = 0;
        if (ev.shiftKey) rounded = Math.round(rounded / 15) * 15;
        updateSticker(sticker.id, { rotation: rounded });
      }
    };

    const onUp = (ev?: PointerEvent | FocusEvent) => {
      if (ev instanceof PointerEvent && ev.pointerId !== pointerId) return;
      cancelAnimationFrame(frame);
      applyMove();
      stopDrag.current = null;
      setGuides({ vertical: false, horizontal: false });
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('blur', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('blur', onUp);
    stopDrag.current = onUp;
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none z-30 overflow-hidden"
      data-assets={status}
      style={{ borderRadius: 'inherit' }}
    >
      {/* Magnetic Center Guides (never exported) */}
      {guides.vertical && (
        <div
          data-export-ignore="true"
          className="absolute top-0 bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-fuchsia-500/80 pointer-events-none"
        />
      )}
      {guides.horizontal && (
        <div
          data-export-ignore="true"
          className="absolute left-0 right-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-fuchsia-500/80 pointer-events-none"
        />
      )}

      {stickers
        .filter((s) => !s.hidden)
        .map((sticker) => {
          const isSelected = sticker.id === selectedStickerId;
          const isEditing = sticker.id === editingId;

          return (
            <div
              key={sticker.id}
              data-sticker-box="true"
              onPointerDown={(e) => startPointerAction(e, sticker, 'move')}
              onDoubleClick={(e) => {
                e.stopPropagation();
                if ((sticker.type === 'text' || sticker.type === 'badge') && !sticker.locked) {
                  setEditingId(sticker.id);
                }
              }}
              style={{
                position: 'absolute',
                left: `${sticker.x}%`,
                top: `${sticker.y}%`,
                transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                opacity: sticker.opacity,
                cursor: sticker.locked ? 'default' : 'move',
                pointerEvents: 'auto',
                userSelect: isEditing ? 'text' : 'none',
              }}
              className="group"
            >
              {/* Content by sticker type */}
              {sticker.type === 'icon' && sticker.iconName && (
                <div
                  style={{
                    color: sticker.color || '#2563eb',
                    backgroundColor: sticker.bgColor || 'transparent',
                    padding: sticker.bgColor && sticker.bgColor !== 'transparent' ? 12 : 2,
                    borderRadius: sticker.borderRadius ?? 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon icon={icons.get(sticker.iconName) ?? sticker.iconName} width={sticker.size} height={sticker.size} />
                </div>
              )}

              {sticker.type === 'image' && sticker.imageUrl && (
                <img
                  src={sticker.imageUrl}
                  alt="Sticker"
                  draggable={false}
                  style={{
                    width: sticker.size,
                    height: 'auto',
                    borderRadius: sticker.borderRadius ?? 10,
                    display: 'block',
                  }}
                />
              )}

              {sticker.type === 'qrcode' && (
                <QrStickerView
                  value={sticker.content || 'https://github.com'}
                  size={sticker.size}
                  color={sticker.color}
                  bgColor={sticker.bgColor}
                />
              )}

              {sticker.type === 'badge' && (
                <div
                  style={{
                    backgroundColor: sticker.bgColor || '#e11d48',
                    color: sticker.color || '#ffffff',
                    fontSize: Math.max(12, Math.round(sticker.size * 0.22)),
                    fontWeight: sticker.fontWeight ?? 700,
                    borderRadius: sticker.borderRadius ?? 999,
                    padding: `${Math.max(4, Math.round(sticker.size * 0.09))}px ${Math.max(12, Math.round(sticker.size * 0.24))}px`,
                    whiteSpace: 'nowrap',
                    letterSpacing: '0.04em',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.16)',
                  }}
                >
                  {isEditing ? (
                    <input
                      autoFocus
                      value={sticker.content || ''}
                      onChange={(e) => updateSticker(sticker.id, { content: e.target.value })}
                      onBlur={() => setEditingId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null);
                      }}
                      className="bg-transparent outline-none text-center min-w-[60px]"
                      style={{ color: 'inherit', fontSize: 'inherit', fontWeight: 'inherit' }}
                    />
                  ) : (
                    sticker.content || '精选推荐'
                  )}
                </div>
              )}

              {sticker.type === 'text' && (
                <div
                  style={{
                    color: sticker.color || '#0f172a',
                    backgroundColor: sticker.bgColor || 'transparent',
                    fontSize: Math.max(14, Math.round(sticker.size * 0.36)),
                    fontWeight: sticker.fontWeight ?? 800,
                    borderRadius: sticker.borderRadius ?? 8,
                    padding: sticker.bgColor && sticker.bgColor !== 'transparent' ? '6px 14px' : '2px 6px',
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.25,
                    minWidth: 60,
                    textAlign: 'center',
                  }}
                >
                  {isEditing ? (
                    <textarea
                      autoFocus
                      rows={2}
                      value={sticker.content || ''}
                      onChange={(e) => updateSticker(sticker.id, { content: e.target.value })}
                      onBlur={() => setEditingId(null)}
                      className="bg-transparent outline-none resize-none text-center min-w-[140px]"
                      style={{ color: 'inherit', fontSize: 'inherit', fontWeight: 'inherit' }}
                    />
                  ) : (
                    sticker.content || '双击编辑文字'
                  )}
                </div>
              )}

              {/* Selection Frame & Interactive Handles (excluded from image export) */}
              {isSelected && (
                <div
                  data-export-ignore="true"
                  className="absolute -inset-2 border-2 border-indigo-500 rounded-lg pointer-events-none"
                >
                  {/* Rotate handle */}
                  {!sticker.locked && (
                    <button
                      type="button"
                      title="拖拽旋转（按住 Shift 步进 15°）"
                      onPointerDown={(e) => startPointerAction(e, sticker, 'rotate')}
                      className="pointer-events-auto absolute -top-8 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-indigo-600 text-white shadow-md flex items-center justify-center hover:bg-indigo-500 cursor-grab active:cursor-grabbing"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Delete quick button */}
                  {!sticker.locked && (
                    <button
                      type="button"
                      title="删除贴纸 (Delete)"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSticker(sticker.id);
                      }}
                      className="pointer-events-auto absolute -top-3 -right-3 w-6 h-6 rounded-full bg-rose-600 text-white shadow-md flex items-center justify-center hover:bg-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}

                  {/* Resize handle */}
                  {!sticker.locked && (
                    <div
                      title="拖拽缩放大小"
                      onPointerDown={(e) => startPointerAction(e, sticker, 'resize')}
                      className="pointer-events-auto absolute -bottom-2 -right-2 w-4 h-4 rounded-sm bg-white border-2 border-indigo-600 shadow cursor-nwse-resize"
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
};
