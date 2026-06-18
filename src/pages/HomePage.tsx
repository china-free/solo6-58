import { Header } from '@/components/Header';
import { OperationPanel } from '@/components/OperationPanel';
import { OperationChain } from '@/components/OperationChain';
import { ParameterForm } from '@/components/ParameterForm';
import { ImagePreview } from '@/components/ImagePreview';
import { CommandOutput } from '@/components/CommandOutput';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';

export const HomePage = () => {
  const isDarkMode = useAppStore((state) => state.isDarkMode);

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col',
        isDarkMode
          ? 'bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950'
          : 'bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50'
      )}
    >
      <div
        className="fixed inset-0 pointer-events-none bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"
        aria-hidden="true"
      />

      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <Header />

      <main className="relative flex-1 flex overflow-hidden">
        <aside className="hidden lg:block w-72 flex-shrink-0 overflow-hidden">
          <OperationPanel />
        </aside>

        <section className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            <div className="flex-1 flex flex-col overflow-hidden min-h-[400px] lg:min-h-0">
              <OperationChain />
            </div>

            <aside className="hidden xl:block w-80 flex-shrink-0 overflow-hidden border-l border-purple-800/30">
              <ImagePreview />
            </aside>
          </div>

          <div className="flex-shrink-0 max-h-[45%] overflow-hidden">
            <ParameterForm />
          </div>

          <div className="flex-shrink-0">
            <CommandOutput />
          </div>
        </section>
      </main>

      <footer className="relative py-3 px-4 border-t border-purple-800/30 bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-indigo-950/80">
        <div className="flex items-center justify-between text-xs text-purple-400/70">
          <span>ImageMagick 命令生成器 - 可视化构建图片处理命令</span>
          <span>支持 convert / magick 命令</span>
        </div>
      </footer>
    </div>
  );
};
