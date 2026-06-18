import { useMemo } from 'react';
import { Settings, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { OPERATION_HANDLERS } from '@/utils/operationHandlers';
import type { ParamField } from '@/types';
import { cn } from '@/utils/cn';

export const ParameterForm = () => {
  const selectedOperationId = useAppStore((state) => state.selectedOperationId);
  const operations = useAppStore((state) => state.operations);
  const updateOperationParams = useAppStore((state) => state.updateOperationParams);
  const selectOperation = useAppStore((state) => state.selectOperation);

  const selectedOperation = useMemo(() => {
    return operations.find((op) => op.id === selectedOperationId);
  }, [operations, selectedOperationId]);

  const config = selectedOperation ? OPERATION_HANDLERS[selectedOperation.type] : null;

  if (!selectedOperation || !config) {
    return (
      <div className="p-4 border-t border-purple-800/30 bg-gradient-to-b from-purple-900/20 to-indigo-900/20">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">参数配置</h3>
        </div>
        <div className="p-6 text-center rounded-lg bg-indigo-900/30 border border-purple-500/20">
          <p className="text-purple-300/70">选择一个操作以配置参数</p>
        </div>
      </div>
    );
  }

  const handleParamChange = (field: ParamField, value: any) => {
    updateOperationParams(selectedOperation.id, { [field.name]: value });
  };

  const renderField = (field: ParamField) => {
    const value = selectedOperation.params[field.name];

    switch (field.type) {
      case 'slider':
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm text-purple-300">{field.label}</label>
              <span className="text-sm font-mono text-cyan-400">
                {value}{field.unit || ''}
              </span>
            </div>
            <input
              type="range"
              min={field.min}
              max={field.max}
              step={field.step || 1}
              value={value}
              onChange={(e) => handleParamChange(field, Number(e.target.value))}
              className="w-full h-2 bg-purple-900/50 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>
        );

      case 'number':
        return (
          <div className="space-y-1">
            <label className="text-sm text-purple-300">{field.label}</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={field.min}
                max={field.max}
                step={field.step || 1}
                value={value}
                onChange={(e) => handleParamChange(field, Number(e.target.value))}
                className="flex-1 px-3 py-2 text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors"
              />
              {field.unit && <span className="text-sm text-purple-400">{field.unit}</span>}
            </div>
          </div>
        );

      case 'text':
        return (
          <div className="space-y-1">
            <label className="text-sm text-purple-300">{field.label}</label>
            <input
              type="text"
              value={value || ''}
              placeholder={field.placeholder}
              onChange={(e) => handleParamChange(field, e.target.value)}
              className="w-full px-3 py-2 text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors"
            />
          </div>
        );

      case 'select':
        return (
          <div className="space-y-1">
            <label className="text-sm text-purple-300">{field.label}</label>
            <select
              value={value}
              onChange={(e) => handleParamChange(field, e.target.value)}
              className="w-full px-3 py-2 text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors cursor-pointer"
            >
              {field.options?.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );

      case 'checkbox':
        return (
          <div className="flex items-center justify-between">
            <label className="text-sm text-purple-300">{field.label}</label>
            <button
              onClick={() => handleParamChange(field, !value)}
              className={cn(
                'relative w-12 h-6 rounded-full transition-colors duration-200',
                value ? 'bg-gradient-to-r from-cyan-500 to-purple-500' : 'bg-purple-800'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200',
                  value ? 'translate-x-7' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        );

      case 'color':
        return (
          <div className="space-y-1">
            <label className="text-sm text-purple-300">{field.label}</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={value}
                onChange={(e) => handleParamChange(field, e.target.value)}
                className="w-12 h-10 rounded-lg border-2 border-purple-500/30 cursor-pointer bg-transparent"
              />
              <input
                type="text"
                value={value}
                onChange={(e) => handleParamChange(field, e.target.value)}
                className="flex-1 px-3 py-2 text-white bg-indigo-900/50 border border-purple-500/30 rounded-lg focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors font-mono"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="border-t border-purple-800/30 bg-gradient-to-b from-purple-900/20 to-indigo-900/20">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-semibold text-white">参数配置</h3>
            <span className="px-2 py-0.5 text-xs bg-purple-500/30 text-purple-300 rounded">
              {selectedOperation.name}
            </span>
          </div>
          <button
            onClick={() => selectOperation(null)}
            className="p-1.5 text-purple-400 hover:text-white hover:bg-purple-500/20 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {config.paramFields.map((field) => (
            <div
              key={field.name}
              className="p-3 rounded-lg bg-indigo-900/30 border border-purple-500/20"
            >
              {renderField(field)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
