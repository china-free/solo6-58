import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as Icons from 'lucide-react';
import type { OperationStep } from '@/types';
import { useAppStore } from '@/store/useAppStore';
import { OPERATION_HANDLERS } from '@/utils/operationHandlers';
import { cn } from '@/utils/cn';
import { buildCommandPart } from '@/utils/commandBuilders';

interface OperationItemProps {
  operation: OperationStep;
}

export const OperationItem = ({ operation }: OperationItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const selectOperation = useAppStore((state) => state.selectOperation);
  const removeOperation = useAppStore((state) => state.removeOperation);
  const updateOperation = useAppStore((state) => state.updateOperation);
  const selectedOperationId = useAppStore((state) => state.selectedOperationId);

  const config = OPERATION_HANDLERS[operation.type];
  const IconComponent = Icons[config?.icon as keyof typeof Icons] as React.ElementType;
  const isSelected = selectedOperationId === operation.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: operation.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : 'auto',
  };

  const commandPreview = buildCommandPart(operation.type, operation.params);

  const handleClick = () => {
    selectOperation(operation.id);
    setIsExpanded(!isExpanded);
  };

  const handleToggleEnabled = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateOperation(operation.id, { enabled: !operation.enabled });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeOperation(operation.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={handleClick}
      className={cn(
        'relative group rounded-lg border transition-all duration-200 cursor-pointer',
        'bg-gradient-to-r from-indigo-900/40 to-purple-900/40',
        isSelected
          ? 'border-cyan-400/60 shadow-lg shadow-cyan-500/20'
          : 'border-purple-500/30 hover:border-purple-400/50',
        !operation.enabled && 'opacity-60',
        'animate-in fade-in slide-in-from-right-4 duration-300'
      )}
    >
      <div className="flex items-center gap-3 p-3">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1.5 rounded hover:bg-purple-500/20 transition-colors"
          title="拖拽排序"
        >
          <Icons.GripVertical className="w-4 h-4 text-purple-400" />
        </div>

        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-purple-500/30">
          <span className="text-xs font-bold text-cyan-400">{operation.order + 1}</span>
        </div>

        <div className="p-2 rounded-lg bg-indigo-800/50">
          {IconComponent && <IconComponent className="w-4 h-4 text-purple-300" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-white truncate">{operation.name}</h4>
            {!operation.enabled && (
              <span className="px-2 py-0.5 text-xs bg-gray-500/30 text-gray-300 rounded">已禁用</span>
            )}
          </div>
          {isExpanded && (
            <p className="mt-1 text-xs font-mono text-cyan-400/80 truncate bg-black/20 px-2 py-1 rounded">
              {commandPreview}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleToggleEnabled}
            className={cn(
              'p-1.5 rounded transition-colors',
              operation.enabled
                ? 'text-green-400 hover:bg-green-500/20'
                : 'text-gray-400 hover:bg-gray-500/20'
            )}
            title={operation.enabled ? '禁用' : '启用'}
          >
            {operation.enabled ? (
              <Icons.Eye className="w-4 h-4" />
            ) : (
              <Icons.EyeOff className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={handleDelete}
            className="p-1.5 text-red-400 hover:bg-red-500/20 rounded transition-colors opacity-0 group-hover:opacity-100"
            title="删除"
          >
            <Icons.Trash2 className="w-4 h-4" />
          </button>

          <Icons.ChevronDown
            className={cn(
              'w-4 h-4 text-purple-400 transition-transform duration-200',
              isExpanded && 'rotate-180'
            )}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="px-3 pb-3 pt-0">
          <div className="p-3 bg-black/30 rounded-lg border border-purple-500/20">
            <p className="text-xs text-purple-300 mb-2">命令预览:</p>
            <code className="text-xs font-mono text-cyan-300 break-all">{commandPreview}</code>
          </div>
        </div>
      )}
    </div>
  );
};
