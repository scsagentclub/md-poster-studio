import React, { useRef } from 'react';
import {
  Sparkles,
  Undo2,
  Redo2,
  FolderOpen,
  Save,
  Download,
  Copy,
  Archive,
  ZoomIn,
  ZoomOut,
  Scan,
  RotateCcw,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { isElectronApp } from '../utils/desktop';

interface TopBarProps {
  totalPages: number;
  exporting: boolean;
  onExportCurrent: () => void;
  onExportZip: () => void;
  onCopyClipboard: () => void;
  onSaveProject: () => void;
  onFitZoom: () => void;
  onNotify: (text: string, type?: 'success' | 'error' | 'info') => void;
}

export const TopBar: React.FC<TopBarProps> = React.memo(({
  totalPages,
  exporting,
  onExportCurrent,
  onExportZip,
  onCopyClipboard,
  onSaveProject,
  onFitZoom,
  onNotify,
}) => {
  const zoom = usePosterStore(s => s.zoom);
  const canvas = usePosterStore(s => s.canvas);
  const exportConfig = usePosterStore(s => s.exportConfig);
  const canUndo = usePosterStore(s => s.past.length > 0);
  const canRedo = usePosterStore(s => s.future.length > 0);
  const {
    undo,
    redo,
    setZoom,
    setMarkdown,
    importProjectJson,
    pushHistory,
    resetAll,
  } = usePosterStore.getState();

  const openFileRef = useRef<HTMLInputElement | null>(null);

  const handleOpenFile = async () => {
    if (window.posterDesktop?.openTextFile) {
      const res = await window.posterDesktop.openTextFile({
        filters: [
          { name: 'Markdown / Poster Project', extensions: ['md', 'markdown', 'txt', 'json'] },
        ],
      });
      if (res.canceled || !res.content) return;
      if (res.filePath?.endsWith('.json')) {
        const ok = importProjectJson(res.content);
        onNotify(ok ? '已加载本地海报工程' : '工程 JSON 格式无效', ok ? 'success' : 'error');
      } else {
        pushHistory();
        setMarkdown(res.content);
        onNotify('已导入本地 Markdown 文档', 'success');
      }
      return;
    }
    openFileRef.current?.click();
  };

  const handleBrowserFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      if (file.name.endsWith('.json')) {
        const ok = importProjectJson(content);
        onNotify(ok ? '已加载本地海报工程' : '工程 JSON 格式无效', ok ? 'success' : 'error');
      } else {
        pushHistory();
        setMarkdown(content);
        onNotify(`已导入：${file.name}`, 'success');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <header className="h-12 shrink-0 bg-zinc-950 border-b border-zinc-800/90 px-3.5 flex items-center justify-between gap-3 select-none">
      <input
        ref={openFileRef}
        type="file"
        accept=".md,.markdown,.txt,.json"
        className="hidden"
        onChange={handleBrowserFileChange}
      />

      {/* Brand + File Controls */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-indigo-950/60">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              <span>墨绘 Poster</span>
              <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                {isElectronApp() ? '桌面离线版' : '离线工坊'}
              </span>
            </div>
          </div>
        </div>

        <div className="h-5 w-px bg-zinc-800 hidden sm:block" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            title="打开本地 .md 文档或 .json 工程"
            onClick={handleOpenFile}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/80 transition cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">打开</span>
          </button>

          <button
            type="button"
            title="保存为本地离线工程 (.json)"
            onClick={onSaveProject}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-zinc-800/80 transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline">保存工程</span>
          </button>

          <div className="h-4 w-px bg-zinc-800 mx-0.5" />

          <button
            type="button"
            title="撤销 (Ctrl+Z)"
            disabled={!canUndo}
            onClick={undo}
            className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="重做 (Ctrl+Y)"
            disabled={!canRedo}
            onClick={redo}
            className="p-1.5 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="重置为默认模板"
            onClick={() => {
              resetAll();
              onNotify('已重置画布与默认示例', 'info');
            }}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center Canvas Size & Zoom Controls */}
      <div className="hidden lg:flex items-center gap-2 bg-zinc-900/90 border border-zinc-800 px-2.5 py-1 rounded-lg text-[11px] text-zinc-300">
        <span className="font-mono text-zinc-400">
          {canvas.width} × {canvas.height ?? 'AUTO'}
        </span>
        <span className="text-zinc-700">|</span>
        <button
          type="button"
          title="缩小"
          onClick={() => setZoom(zoom - 0.1)}
          className="p-0.5 hover:text-white cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          title="放大"
          onClick={() => setZoom(zoom + 0.1)}
          className="p-0.5 hover:text-white cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="自动适配窗口"
          onClick={onFitZoom}
          className="p-0.5 text-indigo-400 hover:text-indigo-300 cursor-pointer"
        >
          <Scan className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right Quick Export Group */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={exporting}
          title="复制高清 PNG 到剪贴板"
          onClick={onCopyClipboard}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 transition cursor-pointer disabled:opacity-50"
        >
          <Copy className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">复制图片</span>
        </button>

        {totalPages > 1 && (
          <button
            type="button"
            disabled={exporting}
            onClick={onExportZip}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-xs font-medium text-white transition cursor-pointer disabled:opacity-50"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>导出 {totalPages} 页 ZIP</span>
          </button>
        )}

        <button
          type="button"
          disabled={exporting}
          onClick={onExportCurrent}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-md shadow-indigo-950/60 transition cursor-pointer disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5" />
          <span>
            {exporting
              ? '导出中...'
              : `导出 ${exportConfig.format.toUpperCase()}${exportConfig.format === 'svg' ? '' : ` · ${exportConfig.scale}x`}`}
          </span>
        </button>
      </div>
    </header>
  );
});
