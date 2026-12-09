/**
 * Bridge between Electron desktop IPC and browser fallback.
 * Guarantees 100% offline operation in both modes.
 */

export interface DesktopBridge {
  isElectron: boolean;
  platform: string;
  saveBinaryFile: (options: {
    defaultPath: string;
    dataBase64: string;
    filters?: { name: string; extensions: string[] }[];
  }) => Promise<{ canceled: boolean; filePath?: string }>;
  saveTextFile: (options: {
    defaultPath: string;
    content: string;
    filters?: { name: string; extensions: string[] }[];
  }) => Promise<{ canceled: boolean; filePath?: string }>;
  openTextFile: (options: {
    filters?: { name: string; extensions: string[] }[];
  }) => Promise<{ canceled: boolean; filePath?: string; content?: string }>;
}

declare global {
  interface Window {
    posterDesktop?: DesktopBridge;
  }
}

export function isElectronApp(): boolean {
  return Boolean(typeof window !== 'undefined' && window.posterDesktop?.isElectron);
}

export async function saveDataUrlToFile(
  dataUrl: string,
  fileName: string,
  ext: string,
): Promise<{ saved: boolean; path?: string }> {
  if (window.posterDesktop?.saveBinaryFile) {
    const commaIdx = dataUrl.indexOf(',');
    const payload = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    if (!dataUrl.includes(';base64,') && window.posterDesktop.saveTextFile) {
      const res = await window.posterDesktop.saveTextFile({
        defaultPath: fileName,
        content: decodeURIComponent(payload),
        filters: [{ name: `${ext.toUpperCase()} File`, extensions: [ext] }],
      });
      return { saved: !res.canceled, path: res.filePath };
    }
    const res = await window.posterDesktop.saveBinaryFile({
      defaultPath: fileName,
      dataBase64: payload,
      filters: [{ name: `${ext.toUpperCase()} File`, extensions: [ext] }],
    });
    return { saved: !res.canceled, path: res.filePath };
  }

  // Browser download fallback
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return { saved: true };
}

export async function saveBlobToFile(
  blob: Blob,
  fileName: string,
  ext: string,
): Promise<{ saved: boolean; path?: string }> {
  if (window.posterDesktop?.saveBinaryFile) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return saveDataUrlToFile(dataUrl, fileName, ext);
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { saved: true };
}

export async function saveTextToFile(
  content: string,
  fileName: string,
  ext: string,
): Promise<{ saved: boolean; path?: string }> {
  if (window.posterDesktop?.saveTextFile) {
    const res = await window.posterDesktop.saveTextFile({
      defaultPath: fileName,
      content,
      filters: [{ name: `${ext.toUpperCase()} File`, extensions: [ext] }],
    });
    return { saved: !res.canceled, path: res.filePath };
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  return saveBlobToFile(blob, fileName, ext);
}

/**
 * Query local installed system fonts via Local Font Access API (supported in Chromium & Electron).
 */
export async function queryLocalSystemFonts(): Promise<string[]> {
  try {
    const win = window as unknown as {
      queryLocalFonts?: () => Promise<{ family: string }[]>;
    };
    if (!win.queryLocalFonts) return [];
    const fonts = await win.queryLocalFonts();
    const set = new Set<string>();
    for (const f of fonts) {
      if (f.family) set.add(f.family);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'zh-CN'));
  } catch {
    return [];
  }
}

/**
 * Read a local image File into an offline Base64 Data URL.
 */
export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
