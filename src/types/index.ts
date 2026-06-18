export type OperationType =
  | 'resize'
  | 'crop'
  | 'rotate'
  | 'flip'
  | 'format'
  | 'textWatermark'
  | 'imageWatermark'
  | 'adjust'
  | 'blur'
  | 'sharpen';

export interface OperationParams {
  [key: string]: any;
}

export interface OperationStep {
  id: string;
  type: OperationType;
  name: string;
  params: OperationParams;
  enabled: boolean;
  order: number;
}

export interface ParamField {
  name: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'slider' | 'color' | 'checkbox';
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];
  placeholder?: string;
  unit?: string;
}

export interface OperationConfig {
  type: OperationType;
  name: string;
  icon: string;
  description: string;
  defaultParams: OperationParams;
  paramFields: ParamField[];
}

export type CommandBuilder = (params: OperationParams, escapeFn?: (s: string) => string) => string;

export type CanvasHandler = (canvas: HTMLCanvasElement, params: OperationParams) => void | Promise<void>;

export type OutputFormatGetter = (params: OperationParams) => string | null;

export interface OperationHandler extends OperationConfig {
  buildCommand: CommandBuilder;
  applyCanvas?: CanvasHandler;
  getOutputFormat?: OutputFormatGetter;
}

export type CommandType = 'convert' | 'magick';

export type ExportFormat = 'bat' | 'sh';

export interface AppState {
  operations: OperationStep[];
  selectedOperationId: string | null;
  commandType: CommandType;
  inputFile: string;
  outputFile: string;
  originalImage: string | null;
  processedImage: string | null;
  isDarkMode: boolean;
}

export interface AppActions {
  addOperation: (type: OperationType) => void;
  removeOperation: (id: string) => void;
  updateOperation: (id: string, params: Partial<OperationStep>) => void;
  updateOperationParams: (id: string, params: OperationParams) => void;
  reorderOperations: (operations: OperationStep[]) => void;
  selectOperation: (id: string | null) => void;
  setCommandType: (type: CommandType) => void;
  setInputFile: (file: string) => void;
  setOutputFile: (file: string) => void;
  setOriginalImage: (image: string | null) => void;
  setProcessedImage: (image: string | null) => void;
  toggleDarkMode: () => void;
  clearAll: () => void;
}
