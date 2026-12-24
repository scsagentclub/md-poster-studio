import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { usePosterStore } from './store/usePosterStore';
import { splitMarkdownPages } from './utils/markdown';
import {
  copyPosterToClipboard,
  exportMultiplePostersZip,
  exportSinglePoster,
} from './utils/exporter';
import { saveTextToFile } from './utils/desktop';
import { TopBar } from './components/TopBar';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { PosterCanvas } from './components/PosterCanvas';
import { Toast, ToastMessage } from './components/Toast';

const waitFrames = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

export default function App() {
  const markdown = usePosterStore(s => s.markdown);
  const canvas = usePosterStore(s => s.canvas);
  const exportConfig = usePosterStore(s => s.exportConfig);
  const zoom = usePosterStore(s => s.zoom);
  const activePageIndex = usePosterStore(s => s.activePageIndex);
  const {
    setZoom,
    setActivePageIndex,
    selectSticker,
    exportProjectJson,
    undo,
    redo,
  } = usePosterStore.getState();

  const pages = useMemo(() => splitMarkdownPages(markdown), [markdown]);
  const safePageIndex = Math.min(activePageIndex, Math.max(0, pages.length - 1));

  useEffect(() => {
    if (safePageIndex !== activePageIndex) {
      setActivePageIndex(safePageIndex);
    }
  }, [safePageIndex, activePageIndex, setActivePageIndex]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const posterRef = useRef<HTMLDivElement | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    const onError = () => notify('自动保存失败，请点击「保存工程」备份当前海报', 'error');
    window.addEventListener('poster:autosave-error', onError);
    return () => window.removeEventListener('poster:autosave-error', onError);
  }, [notify]);

  const fitZoomToStage = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const availW = stage.clientWidth - 72;
    const availH = stage.clientHeight - 96;
    const targetH = canvas.height ?? Math.min(1150, posterRef.current?.offsetHeight || 1000);
    const scaleW = availW / canvas.width;
    const scaleH = availH / targetH;
    const next = Math.min(1.05, Math.max(0.32, Math.min(scaleW, scaleH)));
    setZoom(Number(next.toFixed(2)));
  }, [canvas.width, canvas.height, setZoom]);

  useEffect(() => {
    const timer = setTimeout(fitZoomToStage, 80);
    return () => clearTimeout(timer);
  }, [canvas.width, canvas.height, fitZoomToStage]);

  // Global keyboard shortcuts (Ctrl+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  const handleExportCurrent = useCallback(async () => {
    if (!posterRef.current || exporting) return;
    try {
      setExporting(true);
      selectSticker(null);
      await waitFrames();
      const res = await exportSinglePoster(
        posterRef.current,
        exportConfig,
        safePageIndex,
        pages.length,
      );
      if (res.saved) {
        notify(`已成功导出：${res.fileName}`, 'success');
      }
    } catch (err) {
      console.error(err);
      notify('导出失败，请重试或切换 PNG 格式', 'error');
    } finally {
      setExporting(false);
    }
  }, [exporting, selectSticker, exportConfig, safePageIndex, pages.length, notify]);

  const handleExportZip = useCallback(async () => {
    if (exporting || pages.length <= 1) return;
    const originalPage = safePageIndex;
    try {
      setExporting(true);
      selectSticker(null);
      const res = await exportMultiplePostersZip(
        async (idx) => {
          setActivePageIndex(idx);
          await waitFrames();
          return posterRef.current;
        },
        pages.length,
        exportConfig,
        (curr, total) => notify(`正在渲染第 ${curr} / ${total} 张海报...`, 'info'),
      );
      setActivePageIndex(originalPage);
      if (res.saved) {
        notify(`已打包导出 ${pages.length} 张海报：${res.fileName}`, 'success');
      }
    } catch (err) {
      console.error(err);
      setActivePageIndex(originalPage);
      notify('批量导出 ZIP 失败', 'error');
    } finally {
      setExporting(false);
    }
  }, [exporting, pages.length, safePageIndex, selectSticker, setActivePageIndex, exportConfig, notify]);

  const handleCopyClipboard = useCallback(async () => {
    if (!posterRef.current || exporting) return;
    try {
      setExporting(true);
      selectSticker(null);
      await waitFrames();
      const ok = await copyPosterToClipboard(posterRef.current, exportConfig.scale);
      notify(
        ok ? '已复制高清 PNG 到剪贴板，可直接粘贴到微信/文档' : '当前环境不支持图片剪贴板，请直接点击导出',
        ok ? 'success' : 'info',
      );
    } catch {
      notify('复制失败，请使用导出按钮保存图片', 'error');
    } finally {
      setExporting(false);
    }
  }, [exporting, selectSticker, exportConfig.scale, notify]);

  const handleSaveProject = useCallback(async () => {
    const json = exportProjectJson();
    const prefix = exportConfig.fileNamePrefix.trim() || 'md-poster';
    const res = await saveTextToFile(json, `${prefix}.mdposter.json`, 'json');
    if (res.saved) notify('离线工程文件已保存', 'success');
  }, [exportProjectJson, exportConfig.fileNamePrefix, notify]);

  const handleExportMarkdown = useCallback(async () => {
    const prefix = exportConfig.fileNamePrefix.trim() || 'md-poster';
    const res = await saveTextToFile(usePosterStore.getState().markdown, `${prefix}.md`, 'md');
    if (res.saved) notify('Markdown 源码已导出', 'success');
  }, [exportConfig.fileNamePrefix, notify]);

  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <TopBar
        totalPages={pages.length}
        exporting={exporting}
        onExportCurrent={handleExportCurrent}
        onExportZip={handleExportZip}
        onCopyClipboard={handleCopyClipboard}
        onSaveProject={handleSaveProject}
        onFitZoom={fitZoomToStage}
        onNotify={notify}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftPanel onNotify={notify} />

        {/* Center Live Interactive Canvas Stage */}
        <main
          ref={stageRef}
          onClick={() => selectSticker(null)}
          onWheel={(e) => {
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              setZoom(zoom + (e.deltaY < 0 ? 0.06 : -0.06));
            }
          }}
          className="flex-1 min-w-0 relative overflow-auto stage-grid-bg flex flex-col items-center p-10"
        >
          {/* Scaled Canvas Wrapper */}
          <div
            className="my-auto shrink-0"
            style={{
              width: `${Math.round(canvas.width * zoom)}px`,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top center',
                boxShadow: '0 28px 90px -20px rgba(0, 0, 0, 0.78)',
              }}
            >
              <PosterCanvas
                exportRef={posterRef}
                pageMarkdown={pages[safePageIndex] ?? ''}
                pageIndex={safePageIndex}
                totalPages={pages.length}
                zoom={zoom}
                interactive
              />
            </div>
          </div>

          {/* Floating Multi-Page Switcher Pill */}
          {pages.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/95 border border-zinc-700/80 shadow-2xl backdrop-blur-md text-xs text-zinc-200"
            >
              <button
                type="button"
                disabled={safePageIndex === 0}
                onClick={() => setActivePageIndex(safePageIndex - 1)}
                className="p-1 rounded-full hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono px-1">
                第 {safePageIndex + 1} / {pages.length} 页
              </span>
              <button
                type="button"
                disabled={safePageIndex >= pages.length - 1}
                onClick={() => setActivePageIndex(safePageIndex + 1)}
                className="p-1 rounded-full hover:bg-zinc-800 disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>

        <RightPanel
          totalPages={pages.length}
          exporting={exporting}
          onExportCurrent={handleExportCurrent}
          onExportZip={handleExportZip}
          onCopyClipboard={handleCopyClipboard}
          onSaveProject={handleSaveProject}
          onExportMarkdown={handleExportMarkdown}
          onNotify={notify}
        />
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
