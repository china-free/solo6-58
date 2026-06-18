import { Wand2, Moon, Sun, HelpCircle, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export const Header = () => {
  const isDarkMode = useAppStore((state) => state.isDarkMode);
  const commandType = useAppStore((state) => state.commandType);
  const toggleDarkMode = useAppStore((state) => state.toggleDarkMode);
  const setCommandType = useAppStore((state) => state.setCommandType);
  const clearAll = useAppStore((state) => state.clearAll);
  const operations = useAppStore((state) => state.operations);

  return (
    <header className="relative z-50 bg-gradient-to-r from-indigo-950 via-purple-950 to-indigo-950 border-b border-purple-800/50">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
      
      <div className="relative max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg blur opacity-50 animate-pulse" />
              <div className="relative p-2 bg-indigo-900/80 rounded-lg border border-purple-500/30">
                <Wand2 className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                ImageMagick 命令生成器
              </h1>
              <p className="text-xs text-purple-300/70">可视化构建图片处理命令</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-900/50 rounded-lg border border-purple-500/30">
              <span className="text-sm text-purple-300">命令类型:</span>
              <div className="flex bg-indigo-950 rounded-md p-0.5">
                <button
                  onClick={() => setCommandType('convert')}
                  className={`px-3 py-1 text-xs font-mono rounded transition-all duration-200 ${
                    commandType === 'convert'
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  convert
                </button>
                <button
                  onClick={() => setCommandType('magick')}
                  className={`px-3 py-1 text-xs font-mono rounded transition-all duration-200 ${
                    commandType === 'magick'
                      ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'text-purple-300 hover:text-white'
                  }`}
                >
                  magick
                </button>
              </div>
            </div>

            {operations.length > 0 && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200 border border-transparent hover:border-red-500/30"
                title="清空所有操作"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">清空</span>
              </button>
            )}

            <button
              onClick={toggleDarkMode}
              className="p-2 text-purple-300 hover:text-white hover:bg-purple-500/20 rounded-lg transition-all duration-200"
              title="切换主题"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <button
              className="p-2 text-purple-300 hover:text-white hover:bg-purple-500/20 rounded-lg transition-all duration-200"
              title="帮助"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
