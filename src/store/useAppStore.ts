import { create } from 'zustand';
import type { AppState, AppActions, OperationStep, OperationType, CommandType, OperationParams } from '@/types';
import { OPERATION_HANDLERS } from '@/utils/operationHandlers';

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const initialState: AppState = {
  operations: [],
  selectedOperationId: null,
  commandType: 'magick',
  inputFile: 'input.jpg',
  outputFile: 'output.jpg',
  originalImage: null,
  processedImage: null,
  isDarkMode: true,
};

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  ...initialState,

  addOperation: (type: OperationType) => {
    const config = OPERATION_HANDLERS[type];
    if (!config) return;

    const operations = get().operations;
    const newOperation: OperationStep = {
      id: generateId(),
      type,
      name: config.name,
      params: { ...config.defaultParams },
      enabled: true,
      order: operations.length,
    };

    set((state) => ({
      operations: [...state.operations, newOperation],
      selectedOperationId: newOperation.id,
    }));
  },

  removeOperation: (id: string) => {
    set((state) => {
      const filtered = state.operations.filter((op) => op.id !== id);
      const reordered = filtered.map((op, index) => ({ ...op, order: index }));
      return {
        operations: reordered,
        selectedOperationId: state.selectedOperationId === id ? null : state.selectedOperationId,
      };
    });
  },

  updateOperation: (id: string, updates: Partial<OperationStep>) => {
    set((state) => ({
      operations: state.operations.map((op) => (op.id === id ? { ...op, ...updates } : op)),
    }));
  },

  updateOperationParams: (id: string, params: OperationParams) => {
    set((state) => ({
      operations: state.operations.map((op) =>
        op.id === id ? { ...op, params: { ...op.params, ...params } } : op
      ),
    }));
  },

  reorderOperations: (operations: OperationStep[]) => {
    const reordered = operations.map((op, index) => ({ ...op, order: index }));
    set({ operations: reordered });
  },

  selectOperation: (id: string | null) => {
    set({ selectedOperationId: id });
  },

  setCommandType: (type: CommandType) => {
    set({ commandType: type });
  },

  setInputFile: (file: string) => {
    set({ inputFile: file });
  },

  setOutputFile: (file: string) => {
    set({ outputFile: file });
  },

  setOriginalImage: (image: string | null) => {
    set({ originalImage: image });
  },

  setProcessedImage: (image: string | null) => {
    set({ processedImage: image });
  },

  toggleDarkMode: () => {
    set((state) => ({ isDarkMode: !state.isDarkMode }));
  },

  clearAll: () => {
    set({
      operations: [],
      selectedOperationId: null,
      processedImage: null,
    });
  },
}));
