import { OPERATION_HANDLER_LIST } from '@/utils/operationHandlers';
import { OperationCard } from './OperationCard';
import { Layers } from 'lucide-react';

export const OperationPanel = () => {
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-indigo-950/50 to-purple-950/30 border-r border-purple-800/30">
      <div className="p-4 border-b border-purple-800/30">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-semibold text-white">图片处理操作</h2>
        </div>
        <p className="text-sm text-purple-300/60 mt-1">点击卡片添加操作到处理链</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-3 grid-cols-1">
          {OPERATION_HANDLER_LIST.map((config, index) => (
            <div
              key={config.type}
              className="animate-in fade-in slide-in-from-left-4 duration-500"
              style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
            >
              <OperationCard config={config} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
