import { useState } from 'react';
import * as Icons from 'lucide-react';
import type { OperationConfig, OperationType } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';

interface OperationCardProps {
  config: OperationConfig;
}

export const OperationCard = ({ config }: OperationCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);
  const addOperation = useAppStore((state) => state.addOperation);

  const IconComponent = Icons[config.icon as keyof typeof Icons] as React.ElementType;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      id: Date.now(),
    });
    addOperation(config.type as OperationType);
    setTimeout(() => setRipple(null), 600);
  };

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'relative overflow-hidden p-4 rounded-xl border transition-all duration-300',
        'bg-gradient-to-br from-indigo-900/40 to-purple-900/40',
        'border-purple-500/30 hover:border-cyan-400/60',
        'hover:shadow-lg hover:shadow-cyan-500/20 hover:-translate-y-1',
        'group text-left'
      )}
    >
      {ripple && (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-cyan-400/30 animate-ping"
          style={{
            left: ripple.x - 25,
            top: ripple.y - 25,
            width: 50,
            height: 50,
          }}
        />
      )}

      <div className="relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'p-2.5 rounded-lg transition-all duration-300',
              'bg-gradient-to-br from-indigo-500/20 to-purple-500/20',
              'group-hover:from-cyan-500/30 group-hover:to-purple-500/30'
            )}
          >
            <IconComponent
              className={cn(
                'w-5 h-5 transition-all duration-300',
                isHovered ? 'text-cyan-400 scale-110' : 'text-purple-300'
              )}
            />
          </div>
          <h3 className="font-semibold text-white transition-colors duration-300 group-hover:text-cyan-300">
            {config.name}
          </h3>
        </div>

        <p className="text-sm text-purple-300/70 line-clamp-2">{config.description}</p>

        <div className="flex items-center gap-1.5 mt-auto">
          <span className="text-xs text-cyan-400/70">点击添加</span>
          <Icons.ArrowRight
            className={cn(
              'w-3.5 h-3.5 text-cyan-400/70 transition-all duration-300',
              isHovered ? 'translate-x-1 opacity-100' : 'opacity-0 -translate-x-1'
            )}
          />
        </div>
      </div>

      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-t from-cyan-500/5 to-transparent opacity-0 transition-opacity duration-300',
          isHovered && 'opacity-100'
        )}
      />
    </button>
  );
};
