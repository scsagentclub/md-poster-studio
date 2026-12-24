import type { ExportConfig } from '../types/poster';
import { saveBlobToFile, saveStreamToFile } from './desktop';

async function waitForAssets(element: HTMLElement, pageIndex?: number) {
  const deadline = performance.now() + 15000;
  while (
    (pageIndex !== undefined && element.dataset.pageIndex !== String(pageIndex)) ||
    element.dataset.assets || element.querySelector('[data-assets]')
  ) {
    if (element.dataset.assets === 'error' || element.querySelector('[data-assets="error"]')
        || performance.now() > deadline) {
      throw Error('无法加载海报素材');
    }
    await new Promise(requestAnimationFrame);
  }
  await document.fonts.ready;
}

async function capturePoster(
  element: HTMLElement,
  { format, scale, quality }: Pick<ExportConfig, 'format' | 'scale' | 'quality'>,
  pageIndex?: number,
): Promise<Blob> {
  const { domToBlob, domToSvg } = await import('modern-screenshot');
  await waitForAssets(element, pageIndex);
  const options = {
    width: element.offsetWidth,
    height: element.offsetHeight,
    scale,
    quality,
    filter: (node: Node) => !(node instanceof HTMLElement && node.dataset.exportIgnore === 'true'),
    style: { transform: 'none', transformOrigin: 'top left', margin: '0' },
    fetch: { requestInit: { mode: 'cors' as RequestMode }, bypassingCache: false },
  };

  if (format === 'svg') {
    const url = await domToSvg(element, { ...options, scale: 1 });
    return new Blob([decodeURIComponent(url.slice(url.indexOf(',') + 1))], { type: 'image/svg+xml' });
  }
  return domToBlob(element, {
    ...options,
    type: `image/${format}`,
    backgroundColor: format === 'jpeg' ? '#ffffff' : null,
  });
}

export async function exportSinglePoster(
  element: HTMLElement,
  config: ExportConfig,
  pageIndex = 0,
  totalPages = 1,
) {
  const blob = await capturePoster(element, config, pageIndex);
  const ext = config.format === 'jpeg' ? 'jpg' : config.format;
  const prefix = config.fileNamePrefix.trim() || 'md-poster';
  const suffix = totalPages > 1 ? `-p${pageIndex + 1}` : '';
  const fileName = `${prefix}${suffix}-${config.scale}x.${ext}`;
  const res = await saveBlobToFile(blob, fileName, ext);
  return { ...res, fileName };
}

export async function copyPosterToClipboard(
  element: HTMLElement,
  scale: 1 | 2 | 3 = 2,
): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return false;
  const blob = await capturePoster(element, { format: 'png', scale, quality: 1 });
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

export async function exportMultiplePostersZip(
  captureEachPage: (pageIndex: number) => Promise<HTMLElement | null>,
  totalPages: number,
  config: ExportConfig,
  onProgress?: (current: number, total: number) => void,
) {
  const { makeZip } = await import('client-zip');
  const ext = config.format === 'jpeg' ? 'jpg' : config.format;
  const prefix = config.fileNamePrefix.trim() || 'md-poster';
  const fileName = `${prefix}-${totalPages}pages.zip`;

  async function* pages() {
    for (let i = 0; i < totalPages; i++) {
      onProgress?.(i + 1, totalPages);
      const el = await captureEachPage(i);
      if (!el) throw Error('画布未就绪');
      const padded = String(i + 1).padStart(2, '0');
      yield { name: `${prefix}-${padded}.${ext}`, input: await capturePoster(el, config, i) };
    }
  }

  const res = await saveStreamToFile(() => makeZip(pages()), fileName, 'zip', 'application/zip');
  return { ...res, fileName };
}
