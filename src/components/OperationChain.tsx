import { useMemo } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ListOrdered, Plus } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { OperationItem } from './OperationItem';
import { OPERATION_HANDLER_LIST } from '@/utils/operationHandlers';
import type { OperationType } from '@/types';

export const OperationChain = () => {
  const operations = useAppStore((state) => state.operations);
  const reorderOperations = useAppStore((state) => state.reorderOperations);
  const addOperation = useAppStore((state) => state.addOperation);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedOperations = useMemo(() => {
    return [...operations].sort((a, b) => a.order - b.order);
  }, [operations]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = sortedOperations.findIndex((op) => op.id === active.id);
      const newIndex = sortedOperations.findIndex((op) => op.id === over.id);
      const newOrder = arrayMove(sortedOperations, oldIndex, newIndex);
      reorderOperations(newOrder);
    }
  };

  const handleQuickAdd = (type: OperationType) => {
    addOperation(type);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-purple-800/30 bg-gradient-to-r from-indigo-900/30 to-purple-900/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListOrdered className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-semibold text-white">操作处理链</h2>
            <span className="px-2 py-0.5 text-xs bg-cyan-500/20 text-cyan-400 rounded-full">
              {operations.length} 个操作
            </span>
          </div>
        </div>

        {operations.length === 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs text-purple-300/70">快速添加:</span>
            {OPERATION_HANDLER_LIST.slice(0, 5).map((config) => (
              <button
                key={config.type}
                onClick={() => handleQuickAdd(config.type as OperationType)}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-md hover:bg-purple-500/40 hover:text-white transition-colors"
              >
                <Plus className="w-3 h-3" />
                {config.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {operations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-purple-500/20">
              <ListOrdered className="w-12 h-12 text-purple-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">暂无处理操作</h3>
              <p className="text-sm text-purple-300/70 max-w-xs">
                从左侧面板选择图片处理操作，点击添加到处理链中
              </p>
            </div>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sortedOperations.map((op) => op.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-2">
                {sortedOperations.map((operation) => (
                  <OperationItem key={operation.id} operation={operation} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
};
