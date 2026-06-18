import { useState, useRef } from 'react';
import { Terminal, Copy, Check, Download, FileText, ChevronDown, FileCode, Settings } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useCommandGenerator } from '@/hooks/useCommandGenerator';
import { copyToClipboard, exportBatchScript, downloadFile, getExportFilename } from '@/utils/exporters';
import type { ExportFormat } from '@/types';
import { cn } from '@/utils/cn';

export const CommandOutput = () => {
  const [copied, setCopied] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showLineBreaks, setShowLineBreaks] = useState(false);
  const inputFile = useAppStore((state) => state.inputFile);
  const outputFile = useAppStore((state) => state.outputFile);
  const setInputFile = useAppStore((state) => state.setInputFile);
  const setOutputFile = useAppStore((state) => state.setOutputFile);
  const commandType = useAppStore((state) => state.commandType);
  const operations = useAppStore((state) => state.operations);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const { command, formattedCommand, formattedCommandWindows, enabledOperationsCount } = useCommandGenerator();

  const displayCommand = showLineBreaks
    ? commandType === 'magick'
      ? formattedCommand
      : formattedCommandWindows.replace(/\\\n/g, '^\n')
    : command;

  const handleCopy = async () => {
    const success = await copyToClipboard(command);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExport = (format: ExportFormat) => {
    const script = exportBatchScript(format, commandType, inputFile, outputFile, operations);
    const filename = getExportFilename(format);
    const mimeType = format === 'bat' ? 'application/bat' : 'text/x-sh';
    downloadFile(script, filename, mimeType);
    setShowExportMenu(false);
  };

  return (
    <div className="border-t border-purple-800/30 bg-gradient-to-t from-indigo-950/80 to-purple-950/50">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-semibold text-white">生成的命令</h2>
            {enabledOperationsCount > 0 && (
              <span className="px-2 py-0.5 text-xs bg-green-500/20 text-green-400 rounded-full">
                {enabledOperationsCount} 个操作
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLineBreaks(!showLineBreaks)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-all duration-200',
                showLineBreaks
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-purple-300 hover:text-white hover:bg-purple-500/20 border border-transparent'
              )}
              title="换行显示"
            >
              <FileCode className="w-4 h-4" />
              <span className="hidden sm:inline">换行</span>
            </button>

            <button
              onClick={handleCopy}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-all duration-200',
                copied
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'text-purple-300 hover:text-white hover:bg-purple-500/20 border border-transparent'
              )}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span className="hidden sm:inline">已复制</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="hidden sm:inline">复制</span>
                </>
              )}
            </button>

            <div className="relative" ref={exportMenuRef}>
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-purple-300 hover:text-white hover:bg-purple-500/20 rounded-lg transition-all duration-200 border border-transparent"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">导出</span>
                <ChevronDown className={cn('w-4 h-4 transition-transform', showExportMenu && 'rotate-180')} />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 bottom-full mb-2 w-48 bg-indigo-900 border border-purple-500/30 rounded-lg shadow-xl shadow-purple-900/50 overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="p-1">
                    <p className="px-3 py-2 text-xs text-purple-400 font-medium">导出为脚本</p>
                    <button
                      onClick={() => handleExport('bat')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white hover:bg-purple-500/20 rounded-md transition-colors"
                    >
                      <FileText className="w-4 h-4 text-cyan-400" />
                      Windows 批处理 (.bat)
                    </button>
                    <button
                      onClick={() => handleExport('sh')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-white hover:bg-purple-500/20 rounded-md transition-colors"
                    >
                      <FileText className="w-4 h-4 text-green-400" />
                      Linux Shell (.sh)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs text-purple-300 mb-1">
              <Settings className="w-3 h-3" />
              输入文件名
            </label>
            <input
              type="text"
              value={inputFile}
              onChange={(e) => setInputFile(e.target.value)}
              className="w-full px-3 py-2 text-sm text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors font-mono"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs text-purple-300 mb-1">
              <Settings className="w-3 h-3" />
              输出文件名
            </label>
            <input
              type="text"
              value={outputFile}
              onChange={(e) => setOutputFile(e.target.value)}
              className="w-full px-3 py-2 text-sm text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors font-mono"
            />
          </div>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-cyan-500/10 rounded-xl blur-xl opacity-50" />
          <div className="relative rounded-xl overflow-hidden border border-purple-500/30 bg-black/40 backdrop-blur-sm">
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-900/80 to-purple-900/80 border-b border-purple-500/20">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span className="w-3 h-3 rounded-full bg-yellow-500" />
                <span className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <span className="ml-2 text-xs text-purple-300 font-mono">terminal</span>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className="text-sm font-mono text-cyan-300 whitespace-pre-wrap break-all leading-relaxed">
                {displayCommand}
              </code>
            </pre>
          </div>
        </div>

        {operations.length === 0 && (
          <p className="mt-3 text-sm text-purple-400/70 text-center">
            从左侧面板添加操作以生成命令
          </p>
        )}
      </div>
    </div>
  );
};
