import type { PersistStorage, StorageValue } from 'zustand/middleware';
import { shallow } from 'zustand/vanilla/shallow';
import type { ExportConfig, PosterSnapshot } from '../types/poster';

export type Draft = PosterSnapshot & { exportConfig: ExportConfig };
const key = 'md-poster-studio-v1';
let last: Draft | undefined;
let pending: StorageValue<Draft> | undefined;
let timer: number | undefined;
let deadline: number | undefined;
let warned = false;

function clearPending() {
  clearTimeout(timer);
  clearTimeout(deadline);
  deadline = undefined;
  pending = undefined;
}

function flush() {
  if (!pending) return;
  try {
    localStorage.setItem(key, JSON.stringify(pending));
    warned = false;
  } catch {
    // Keep editing and manual project export available even for very large images.
    if (!warned) window.dispatchEvent(new Event('poster:autosave-error'));
    warned = true;
  } finally {
    clearPending();
  }
}

// Debounce before serialization. Zoom, selection, history and page navigation
// leave the persisted references unchanged and must not restart the timer.
const storage: PersistStorage<Draft> = {
  getItem() {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  },
  setItem(_, value) {
    if (shallow(last, value.state)) return;
    last = value.state;
    pending = value;
    clearTimeout(timer);
    timer = window.setTimeout(flush, 240);
    deadline ??= window.setTimeout(flush, 2000);
  },
  removeItem() {
    clearPending();
    last = undefined;
    localStorage.removeItem(key);
  },
};

const onHidden = () => {
  if (document.hidden) flush();
};
window.addEventListener('pagehide', flush);
window.addEventListener('beforeunload', flush);
document.addEventListener('visibilitychange', onHidden);
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    flush();
    window.removeEventListener('pagehide', flush);
    window.removeEventListener('beforeunload', flush);
    document.removeEventListener('visibilitychange', onHidden);
  });
}

export const draftOptions = {
  name: key,
  storage,
  onRehydrateStorage: () => (state?: Draft) => {
    if (state) last = pickDraft(state);
  },
};

export function pickDraft(state: Draft): Draft {
  const { markdown, themeId, layoutMode, typography, canvas, cover, backgroundImage, meta, stickers, exportConfig } = state;
  return { markdown, themeId, layoutMode, typography, canvas, cover, backgroundImage, meta, stickers, exportConfig };
}
