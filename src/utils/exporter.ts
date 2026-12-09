import { domToPng, domToJpeg, domToWebp, domToSvg, domToBlob } from 'modern-screenshot';
import JSZip from 'jszip';
import { ExportConfig } from '../types/poster';
import { saveBlobToFile, saveDataUrlToFile } from './desktop';

const EXPORT_FILTER = (node: Node): boolean => {
  if (node instanceof HTMLElement) {
    if (node.dataset.exportIgnore === 'true') return false;
  }
  return true;
};

/**
 * Capture a poster DOM element cleanly into a DataURL in the selected format (PNG / JPEG / WebP / SVG).
 */
export async function capturePosterDataUrl(
  element: HTMLElement,
  config: ExportConfig,
): Promise<string> {
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  const options = {
    width,
    height,
    scale: config.scale,
    quality: config.quality,
    filter: EXPORT_FILTER,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
    },
    fetch: {
      requestInit: { mode: 'cors' as RequestMode },
      bypassingCache: false,
    },
  };

  // Ensure fonts are settled before rasterizing
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  switch (config.format) {
    case 'jpeg':
      return domToJpeg(element, { ...options, backgroundColor: '#ffffff' });
    case 'webp':
      return domToWebp(element, options);
    case 'svg':
      return domToSvg(element, { ...options, scale: 1 });
    case 'png':
    default:
      return domToPng(element, options);
  }
}

export async function exportSinglePoster(
  element: HTMLElement,
  config: ExportConfig,
  pageIndex = 0,
  totalPages = 1,
): Promise<{ saved: boolean; path?: string; fileName: string }> {
  const dataUrl = await capturePosterDataUrl(element, config);
  const ext = config.format === 'jpeg' ? 'jpg' : config.format;
  const prefix = config.fileNamePrefix.trim() || 'md-poster';
  const suffix = totalPages > 1 ? `-p${pageIndex + 1}` : '';
  const fileName = `${prefix}${suffix}-${config.scale}x.${ext}`;
  const res = await saveDataUrlToFile(dataUrl, fileName, ext);
  return { ...res, fileName };
}

export async function copyPosterToClipboard(
  element: HTMLElement,
  scale: 1 | 2 | 3 = 2,
): Promise<boolean> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const blob = await domToBlob(element, {
    width: element.offsetWidth,
    height: element.offsetHeight,
    scale,
    type: 'image/png',
    filter: EXPORT_FILTER,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
    },
  });
  if (!blob) return false;
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false;
  }
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

export async function exportMultiplePostersZip(
  captureEachPage: (pageIndex: number) => Promise<HTMLElement | null>,
  totalPages: number,
  config: ExportConfig,
  onProgress?: (current: number, total: number) => void,
): Promise<{ saved: boolean; path?: string; fileName: string }> {
  const zip = new JSZip();
  const ext = config.format === 'jpeg' ? 'jpg' : config.format;
  const prefix = config.fileNamePrefix.trim() || 'md-poster';

  for (let i = 0; i < totalPages; i++) {
    onProgress?.(i + 1, totalPages);
    const el = await captureEachPage(i);
    if (!el) continue;
    const dataUrl = await capturePosterDataUrl(el, config);
    const padded = String(i + 1).padStart(2, '0');
    const commaIdx = dataUrl.indexOf(',');
    const payload = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    if (config.format === 'svg' && !dataUrl.includes(';base64,')) {
      zip.file(`${prefix}-${padded}.svg`, decodeURIComponent(payload));
    } else {
      zip.file(`${prefix}-${padded}.${ext}`, payload, { base64: true });
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const fileName = `${prefix}-${totalPages}pages.zip`;
  const res = await saveBlobToFile(zipBlob, fileName, 'zip');
  return { ...res, fileName };
}
