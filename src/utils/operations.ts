import type { OperationConfig, OperationType } from '@/types';

export const GRAVITY_OPTIONS = [
  { label: '左上角', value: 'NorthWest' },
  { label: '上中', value: 'North' },
  { label: '右上角', value: 'NorthEast' },
  { label: '左中', value: 'West' },
  { label: '居中', value: 'Center' },
  { label: '右中', value: 'East' },
  { label: '左下角', value: 'SouthWest' },
  { label: '下中', value: 'South' },
  { label: '右下角', value: 'SouthEast' },
];

export const FORMAT_OPTIONS = [
  { label: 'JPEG', value: 'jpeg' },
  { label: 'PNG', value: 'png' },
  { label: 'GIF', value: 'gif' },
  { label: 'BMP', value: 'bmp' },
  { label: 'TIFF', value: 'tiff' },
  { label: 'WebP', value: 'webp' },
  { label: 'ICO', value: 'ico' },
  { label: 'SVG', value: 'svg' },
];

export const OPERATIONS: Record<OperationType, OperationConfig> = {
  resize: {
    type: 'resize',
    name: '缩放',
    icon: 'Maximize2',
    description: '调整图片尺寸',
    defaultParams: {
      width: 800,
      height: 600,
      keepAspect: true,
      unit: 'px',
      mode: 'exact',
    },
    paramFields: [
      { name: 'width', label: '宽度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
      { name: 'height', label: '高度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
      { name: 'keepAspect', label: '保持宽高比', type: 'checkbox' },
      {
        name: 'mode',
        label: '缩放模式',
        type: 'select',
        options: [
          { label: '精确尺寸', value: 'exact' },
          { label: '按宽度', value: 'width' },
          { label: '按高度', value: 'height' },
          { label: '百分比', value: 'percent' },
        ],
      },
      { name: 'percent', label: '缩放百分比', type: 'slider', min: 1, max: 500, step: 1 },
    ],
  },

  crop: {
    type: 'crop',
    name: '裁剪',
    icon: 'Crop',
    description: '裁剪图片区域',
    defaultParams: {
      width: 400,
      height: 300,
      x: 0,
      y: 0,
      gravity: 'NorthWest',
    },
    paramFields: [
      { name: 'width', label: '宽度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
      { name: 'height', label: '高度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
      { name: 'x', label: 'X 偏移', type: 'number', min: 0, max: 10000, step: 1, unit: 'px' },
      { name: 'y', label: 'Y 偏移', type: 'number', min: 0, max: 10000, step: 1, unit: 'px' },
      { name: 'gravity', label: '锚点位置', type: 'select', options: GRAVITY_OPTIONS },
    ],
  },

  rotate: {
    type: 'rotate',
    name: '旋转',
    icon: 'RotateCw',
    description: '旋转图片角度',
    defaultParams: {
      degrees: 90,
      background: '#ffffff',
    },
    paramFields: [
      { name: 'degrees', label: '旋转角度', type: 'slider', min: -360, max: 360, step: 1, unit: '°' },
      { name: 'background', label: '背景颜色', type: 'color' },
    ],
  },

  flip: {
    type: 'flip',
    name: '翻转',
    icon: 'FlipHorizontal',
    description: '水平或垂直翻转图片',
    defaultParams: {
      direction: 'horizontal',
    },
    paramFields: [
      {
        name: 'direction',
        label: '翻转方向',
        type: 'select',
        options: [
          { label: '水平翻转', value: 'horizontal' },
          { label: '垂直翻转', value: 'vertical' },
        ],
      },
    ],
  },

  format: {
    type: 'format',
    name: '格式转换',
    icon: 'FileImage',
    description: '转换图片格式',
    defaultParams: {
      format: 'jpeg',
      quality: 85,
    },
    paramFields: [
      { name: 'format', label: '目标格式', type: 'select', options: FORMAT_OPTIONS },
      { name: 'quality', label: '压缩质量', type: 'slider', min: 1, max: 100, step: 1 },
    ],
  },

  textWatermark: {
    type: 'textWatermark',
    name: '文字水印',
    icon: 'Type',
    description: '添加文字水印',
    defaultParams: {
      text: '水印文字',
      size: 36,
      color: '#ffffff',
      opacity: 50,
      gravity: 'SouthEast',
      x: 20,
      y: 20,
      fontFamily: 'Arial',
      angle: 0,
    },
    paramFields: [
      { name: 'text', label: '水印文字', type: 'text', placeholder: '请输入水印文字' },
      { name: 'size', label: '字体大小', type: 'number', min: 8, max: 200, step: 1, unit: 'px' },
      { name: 'color', label: '文字颜色', type: 'color' },
      { name: 'opacity', label: '透明度', type: 'slider', min: 0, max: 100, step: 1 },
      { name: 'fontFamily', label: '字体', type: 'text', placeholder: 'Arial' },
      { name: 'angle', label: '旋转角度', type: 'slider', min: -180, max: 180, step: 1, unit: '°' },
      { name: 'gravity', label: '位置', type: 'select', options: GRAVITY_OPTIONS },
      { name: 'x', label: 'X 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
      { name: 'y', label: 'Y 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
    ],
  },

  imageWatermark: {
    type: 'imageWatermark',
    name: '图片水印',
    icon: 'ImagePlus',
    description: '添加图片水印',
    defaultParams: {
      watermarkFile: 'watermark.png',
      opacity: 50,
      scale: 100,
      gravity: 'SouthEast',
      x: 20,
      y: 20,
    },
    paramFields: [
      { name: 'watermarkFile', label: '水印图片路径', type: 'text', placeholder: 'watermark.png' },
      { name: 'opacity', label: '透明度', type: 'slider', min: 0, max: 100, step: 1 },
      { name: 'scale', label: '缩放比例', type: 'slider', min: 1, max: 200, step: 1 },
      { name: 'gravity', label: '位置', type: 'select', options: GRAVITY_OPTIONS },
      { name: 'x', label: 'X 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
      { name: 'y', label: 'Y 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
    ],
  },

  adjust: {
    type: 'adjust',
    name: '亮度/对比度',
    icon: 'Sun',
    description: '调整图片亮度和对比度',
    defaultParams: {
      brightness: 0,
      contrast: 0,
      saturation: 0,
    },
    paramFields: [
      { name: 'brightness', label: '亮度', type: 'slider', min: -100, max: 100, step: 1 },
      { name: 'contrast', label: '对比度', type: 'slider', min: -100, max: 100, step: 1 },
      { name: 'saturation', label: '饱和度', type: 'slider', min: -100, max: 100, step: 1 },
    ],
  },

  blur: {
    type: 'blur',
    name: '模糊',
    icon: 'Droplets',
    description: '添加高斯模糊效果',
    defaultParams: {
      radius: 5,
      sigma: 3,
      mode: 'gaussian',
    },
    paramFields: [
      {
        name: 'mode',
        label: '模糊类型',
        type: 'select',
        options: [
          { label: '高斯模糊', value: 'gaussian' },
          { label: '运动模糊', value: 'motion' },
          { label: '径向模糊', value: 'radial' },
        ],
      },
      { name: 'radius', label: '模糊半径', type: 'slider', min: 0, max: 50, step: 0.1 },
      { name: 'sigma', label: 'Sigma值', type: 'slider', min: 0, max: 50, step: 0.1 },
    ],
  },

  sharpen: {
    type: 'sharpen',
    name: '锐化',
    icon: 'Focus',
    description: '增强图片锐化度',
    defaultParams: {
      radius: 2,
      sigma: 1,
      amount: 100,
      threshold: 0,
    },
    paramFields: [
      { name: 'radius', label: '锐化半径', type: 'slider', min: 0, max: 20, step: 0.1 },
      { name: 'sigma', label: 'Sigma值', type: 'slider', min: 0, max: 10, step: 0.1 },
      { name: 'amount', label: '锐化强度', type: 'slider', min: 0, max: 500, step: 1 },
      { name: 'threshold', label: '阈值', type: 'slider', min: 0, max: 255, step: 1 },
    ],
  },
};

export const OPERATION_LIST: OperationConfig[] = Object.values(OPERATIONS);
