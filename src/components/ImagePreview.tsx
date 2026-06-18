import { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, X, Loader2, Download, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useImageProcessor } from '@/hooks/useImageProcessor';
import { cn } from '@/utils/cn';

export const ImagePreview = () => {
  const originalImage = useAppStore((state) => state.originalImage);
  const processedImage = useAppStore((state) => state.processedImage);
  const [isDragging, setIsDragging] = useState(false);
  const inputFile = useAppStore((state) => state.inputFile);
  const outputFile = useAppStore((state) => state.outputFile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isProcessing, error, handleFileUpload, clearImages } = useImageProcessor();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFileUpload(files[0]);
      }
    },
    [handleFileUpload]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFileUpload(files[0]);
      }
    },
    [handleFileUpload]
  );

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDownload = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = outputFile;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex flex-col h-full border-l border-purple-800/30 bg-gradient-to-b from-indigo-950/50 to-purple-950/30">
      <div className="p-4 border-b border-purple-800/30">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-semibold text-white">图片预览</h2>
        </div>
        <p className="text-sm text-purple-300/60 mt-1">上传图片查看处理效果</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-sm text-red-300">
            {error}
          </div>
        )}

        {!originalImage ? (
          <div
            onClick={handleClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'flex flex-col items-center justify-center h-full min-h-[300px] rounded-xl border-2 border-dashed transition-all duration-300 cursor-pointer',
              isDragging
                ? 'border-cyan-400 bg-cyan-500/10 scale-[1.02]'
                : 'border-purple-500/30 hover:border-purple-400/60 hover:bg-purple-500/5'
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div
              className={cn(
                'p-4 rounded-full transition-all duration-300',
                isDragging ? 'bg-cyan-500/20' : 'bg-purple-500/10'
              )}
            >
              <Upload
                className={cn(
                  'w-10 h-10 transition-all duration-300',
                  isDragging ? 'text-cyan-400 scale-110' : 'text-purple-400'
                )}
              />
            </div>
            <p className="mt-4 text-lg font-medium text-white">点击或拖拽上传图片</p>
            <p className="mt-2 text-sm text-purple-300/60">支持 JPG、PNG、GIF、WebP 等格式</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">原图</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-purple-400 font-mono">{inputFile}</span>
                <button
                  onClick={clearImages}
                  className="p-1 text-purple-400 hover:text-red-400 transition-colors"
                  title="移除图片"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-purple-500/30 bg-black/30">
              <img
                src={originalImage}
                alt="Original"
                className="w-full h-auto max-h-[200px] object-contain"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white">处理效果</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-cyan-400 font-mono">{outputFile}</span>
                {processedImage && (
                  <button
                    onClick={handleDownload}
                    className="p-1 text-cyan-400 hover:text-cyan-300 transition-colors"
                    title="下载处理后的图片"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-cyan-500/30 bg-black/30">
              {isProcessing ? (
                <div className="flex flex-col items-center justify-center h-[200px] bg-indigo-900/30">
                  <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
                  <p className="mt-2 text-sm text-purple-300">正在处理...</p>
                </div>
              ) : processedImage ? (
                <img
                  src={processedImage}
                  alt="Processed"
                  className="w-full h-auto max-h-[200px] object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[200px] bg-indigo-900/30">
                  <RefreshCw className="w-8 h-8 text-purple-400" />
                  <p className="mt-2 text-sm text-purple-300">添加操作以查看效果</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
