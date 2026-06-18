## 1. 架构设计

```mermaid
flowchart TD
    subgraph "Frontend Layer"
        A["React UI Components"]
        B["Zustand State Management"]
        C["Command Generation Engine"]
        D["Image Preview Canvas"]
    end
    
    subgraph "Utility Layer"
        E["Operation Configs"]
        F["Command Builders"]
        G["Export Utils"]
        H["Drag & Drop Utils"]
    end
    
    subgraph "External Libraries"
        I["lucide-react (Icons)"]
        J["@dnd-kit (Drag & Drop)"]
    end
    
    A --> B
    B --> C
    C --> A
    B --> D
    E --> C
    F --> C
    G --> A
    H --> A
    I --> A
    J --> A
```

## 2. 技术描述

- **Frontend**: React@18 + TypeScript + Vite + TailwindCSS@3 + Zustand
- **初始化工具**: vite-init
- **后端**: 无（纯前端应用）
- **数据库**: 无
- **核心依赖**:
  - `lucide-react`: 图标库
  - `@dnd-kit/core` + `@dnd-kit/sortable`: 拖拽排序
  - `zustand`: 状态管理

## 3. 项目结构

```
src/
├── components/
│   ├── Header.tsx              # 顶部导航栏
│   ├── OperationPanel.tsx      # 操作选择面板
│   ├── OperationCard.tsx       # 单个操作卡片
│   ├── OperationChain.tsx      # 操作链列表
│   ├── OperationItem.tsx       # 操作链中的单个项
│   ├── ParameterForm.tsx       # 参数配置表单
│   ├── ImagePreview.tsx        # 图片预览区
│   ├── CommandOutput.tsx       # 命令输出区
│   └── ExportModal.tsx         # 导出弹窗
├── hooks/
│   ├── useCommandGenerator.ts  # 命令生成器hook
│   └── useImageProcessor.ts    # 图片处理（模拟）hook
├── store/
│   └── useAppStore.ts          # Zustand全局状态
├── types/
│   └── index.ts                # TypeScript类型定义
├── utils/
│   ├── operations.ts           # 操作配置定义
│   ├── commandBuilders.ts      # 各操作的命令构建函数
│   ├── exporters.ts            # 导出工具函数
│   └── imageEffects.ts         # 图片效果模拟
├── pages/
│   └── HomePage.tsx            # 主页面
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 数据模型

### 4.1 类型定义

```typescript
// 操作类型
type OperationType = 
  | 'resize' | 'crop' | 'rotate' | 'flip' 
  | 'format' | 'textWatermark' | 'imageWatermark'
  | 'adjust' | 'blur' | 'sharpen';

// 操作参数接口
interface OperationParams {
  [key: string]: any;
}

// 操作步骤
interface OperationStep {
  id: string;
  type: OperationType;
  name: string;
  params: OperationParams;
  enabled: boolean;
  order: number;
}

// 操作配置定义
interface OperationConfig {
  type: OperationType;
  name: string;
  icon: string;
  description: string;
  defaultParams: OperationParams;
  paramFields: ParamField[];
}

// 参数字段定义
interface ParamField {
  name: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'slider' | 'color' | 'checkbox';
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string }[];
  placeholder?: string;
}

// 应用状态
interface AppState {
  // 操作链
  operations: OperationStep[];
  selectedOperationId: string | null;
  
  // 命令设置
  commandType: 'convert' | 'magick';
  inputFile: string;
  outputFile: string;
  
  // 图片
  originalImage: string | null;
  processedImage: string | null;
  
  // UI状态
  isDarkMode: boolean;
}
```

### 4.2 操作配置

```typescript
// 10种图片处理操作的完整配置
const OPERATIONS: OperationConfig[] = [
  {
    type: 'resize',
    name: '缩放',
    icon: 'Maximize2',
    description: '调整图片尺寸',
    defaultParams: { width: 800, height: 600, keepAspect: true, unit: 'px' },
    paramFields: [...]
  },
  // ... 其他9种操作配置
];
```

## 5. 命令生成逻辑

### 5.1 命令构建器模式

每种操作对应一个命令构建函数，负责将操作参数转换为ImageMagick命令行参数：

```typescript
type CommandBuilder = (params: OperationParams) => string;

const commandBuilders: Record<OperationType, CommandBuilder> = {
  resize: (params) => `-resize ${params.width}x${params.height}${params.keepAspect ? '' : '!'}`,
  crop: (params) => `-crop ${params.width}x${params.height}+${params.x}+${params.y}`,
  rotate: (params) => `-rotate ${params.degrees}`,
  flip: (params) => params.direction === 'horizontal' ? '-flop' : '-flip',
  format: (params) => `-format ${params.format}`,
  textWatermark: (params) => `-gravity ${params.gravity} -pointsize ${params.size} -fill "${params.color}" -annotate +${params.x}+${params.y} "${params.text}"`,
  imageWatermark: (params) => `-gravity ${params.gravity} -geometry +${params.x}+${params.y} -composite ${params.watermarkFile}`,
  adjust: (params) => `-brightness-contrast ${params.brightness}x${params.contrast}`,
  blur: (params) => `-blur ${params.radius}x${params.sigma}`,
  sharpen: (params) => `-sharpen ${params.radius}x${params.sigma}`,
};
```

### 5.2 完整命令生成

```typescript
function generateCommand(
  commandType: 'convert' | 'magick',
  inputFile: string,
  outputFile: string,
  operations: OperationStep[]
): string {
  const commandParts = [commandType];
  commandParts.push(`"${inputFile}"`);
  
  // 按顺序添加启用的操作
  operations
    .filter(op => op.enabled)
    .sort((a, b) => a.order - b.order)
    .forEach(op => {
      const builder = commandBuilders[op.type];
      commandParts.push(builder(op.params));
    });
  
  commandParts.push(`"${outputFile}"`);
  return commandParts.join(' ');
}
```

## 6. 导出功能

### 6.1 Windows批处理脚本 (.bat)
```batch
@echo off
echo 正在处理图片...
{生成的ImageMagick命令}
echo 处理完成！
pause
```

### 6.2 Linux Shell脚本 (.sh)
```bash
#!/bin/bash
echo "正在处理图片..."
{生成的ImageMagick命令}
echo "处理完成！"
```
