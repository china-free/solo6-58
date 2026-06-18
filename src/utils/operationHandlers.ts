import type { OperationHandler, OperationParams, OperationType } from '@/types';
import { GRAVITY_OPTIONS, FORMAT_OPTIONS } from './operations';
import { getImageDataFromCanvas, drawImageDataToCanvas, canvasToTempImage, getGravityOffset, escapeShellArg } from './canvasUtils';

const resizeHandler: OperationHandler = {
  type: 'resize',
  name: '缩放',
  icon: 'Maximize2',
  description: '调整图片尺寸',
  defaultParams: { width: 800, height: 600, keepAspect: true, unit: 'px', mode: 'exact', percent: 100 },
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
  buildCommand: (params) => {
    const { width, height, keepAspect, mode, percent } = params;
    switch (mode) {
      case 'percent':
        return `-resize ${percent}%`;
      case 'width':
        return `-resize ${width}`;
      case 'height':
        return `-resize x${height}`;
      case 'exact':
      default:
        return keepAspect ? `-resize ${width}x${height}` : `-resize ${width}x${height}!`;
    }
  },
  applyCanvas: (canvas, params) => {
    const { width, height, keepAspect, mode, percent } = params;
    let newW = canvas.width;
    let newH = canvas.height;

    switch (mode) {
      case 'percent':
        newW = Math.max(1, Math.round(canvas.width * (percent / 100)));
        newH = Math.max(1, Math.round(canvas.height * (percent / 100)));
        break;
      case 'width':
        newW = Math.max(1, width);
        newH = keepAspect ? Math.max(1, Math.round((width / canvas.width) * canvas.height)) : canvas.height;
        break;
      case 'height':
        newH = Math.max(1, height);
        newW = keepAspect ? Math.max(1, Math.round((height / canvas.height) * canvas.width)) : canvas.width;
        break;
      case 'exact':
      default:
        if (keepAspect) {
          const r = Math.min(width / canvas.width, height / canvas.height);
          newW = Math.max(1, Math.round(canvas.width * r));
          newH = Math.max(1, Math.round(canvas.height * r));
        } else {
          newW = Math.max(1, width);
          newH = Math.max(1, height);
        }
        break;
    }

    const ctx = canvas.getContext('2d')!;
    const imgData = getImageDataFromCanvas(canvas);
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = imgData.width;
    tempCanvas.height = imgData.height;
    tempCanvas.getContext('2d')!.putImageData(imgData, 0, 0);

    canvas.width = newW;
    canvas.height = newH;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, newW, newH);
    ctx.drawImage(tempCanvas, 0, 0, newW, newH);
  },
};

const cropHandler: OperationHandler = {
  type: 'crop',
  name: '裁剪',
  icon: 'Crop',
  description: '裁剪图片区域',
  defaultParams: { width: 400, height: 300, x: 0, y: 0, gravity: 'NorthWest' },
  paramFields: [
    { name: 'width', label: '宽度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
    { name: 'height', label: '高度', type: 'number', min: 1, max: 10000, step: 1, unit: 'px' },
    { name: 'x', label: 'X 偏移', type: 'number', min: 0, max: 10000, step: 1, unit: 'px' },
    { name: 'y', label: 'Y 偏移', type: 'number', min: 0, max: 10000, step: 1, unit: 'px' },
    { name: 'gravity', label: '锚点位置', type: 'select', options: GRAVITY_OPTIONS },
  ],
  buildCommand: (params) => {
    const { width, height, x, y, gravity } = params;
    const parts: string[] = [];
    if (gravity && gravity !== 'NorthWest') parts.push(`-gravity ${gravity}`);
    parts.push(`-crop ${width}x${height}+${x}+${y}`);
    if (gravity && gravity !== 'NorthWest') parts.push(`+repage`);
    return parts.join(' ');
  },
  applyCanvas: (canvas, params) => {
    const { width, height, x, y, gravity } = params;
    const cropW = Math.min(width, canvas.width);
    const cropH = Math.min(height, canvas.height);
    const offset = getGravityOffset(canvas.width, canvas.height, cropW, cropH, gravity, x, y);
    const finalW = Math.min(cropW, canvas.width - offset.x);
    const finalH = Math.min(cropH, canvas.height - offset.y);
    if (finalW <= 0 || finalH <= 0) return;

    const ctx = canvas.getContext('2d')!;
    const imgData = ctx.getImageData(offset.x, offset.y, finalW, finalH);
    drawImageDataToCanvas(canvas, imgData);
  },
};

const rotateHandler: OperationHandler = {
  type: 'rotate',
  name: '旋转',
  icon: 'RotateCw',
  description: '旋转图片角度',
  defaultParams: { degrees: 90, background: '#ffffff' },
  paramFields: [
    { name: 'degrees', label: '旋转角度', type: 'slider', min: -360, max: 360, step: 1, unit: '°' },
    { name: 'background', label: '背景颜色', type: 'color' },
  ],
  buildCommand: (params) => {
    const { degrees, background } = params;
    const parts: string[] = [];
    if (background) parts.push(`-background ${escapeShellArg(background)}`);
    parts.push(`-rotate ${degrees}`);
    return parts.join(' ');
  },
  applyCanvas: async (canvas, params) => {
    const { degrees, background } = params;
    if (degrees === 0 || degrees === 360 || degrees === -360) return;

    const radians = (degrees * Math.PI) / 180;
    const tempImg = await canvasToTempImage(canvas);
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));
    const newW = Math.round(tempImg.width * cos + tempImg.height * sin);
    const newH = Math.round(tempImg.width * sin + tempImg.height * cos);

    const ctx = canvas.getContext('2d')!;
    canvas.width = newW;
    canvas.height = newH;

    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, newW, newH);
    } else {
      ctx.clearRect(0, 0, newW, newH);
    }

    ctx.save();
    ctx.translate(newW / 2, newH / 2);
    ctx.rotate(radians);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tempImg, -tempImg.width / 2, -tempImg.height / 2);
    ctx.restore();
  },
};

const flipHandler: OperationHandler = {
  type: 'flip',
  name: '翻转',
  icon: 'FlipHorizontal',
  description: '水平或垂直翻转图片',
  defaultParams: { direction: 'horizontal' },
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
  buildCommand: (params) => (params.direction === 'horizontal' ? '-flop' : '-flip'),
  applyCanvas: async (canvas, params) => {
    const { direction } = params;
    const tempImg = await canvasToTempImage(canvas);
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    if (direction === 'horizontal') {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(0, h);
      ctx.scale(1, -1);
    }
    ctx.drawImage(tempImg, 0, 0, w, h);
    ctx.restore();
  },
};

const formatHandler: OperationHandler = {
  type: 'format',
  name: '格式转换',
  icon: 'FileImage',
  description: '转换图片格式',
  defaultParams: { format: 'jpeg', quality: 85 },
  paramFields: [
    { name: 'format', label: '目标格式', type: 'select', options: FORMAT_OPTIONS },
    { name: 'quality', label: '压缩质量', type: 'slider', min: 1, max: 100, step: 1 },
  ],
  buildCommand: (params) => {
    const { quality } = params;
    return quality !== undefined && quality !== null ? `-quality ${quality}` : '';
  },
  getOutputFormat: (params) => params.format || null,
};

const textWatermarkHandler: OperationHandler = {
  type: 'textWatermark',
  name: '文字水印',
  icon: 'Type',
  description: '添加文字水印',
  defaultParams: {
    text: '水印文字', size: 36, color: '#ffffff', opacity: 50,
    gravity: 'SouthEast', x: 20, y: 20, fontFamily: 'Arial', angle: 0,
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
  buildCommand: (params) => {
    const { text, size, color, opacity, gravity, x, y, fontFamily, angle } = params;
    const parts: string[] = [];
    if (gravity) parts.push(`-gravity ${gravity}`);
    if (fontFamily) parts.push(`-font ${escapeShellArg(fontFamily)}`);
    if (size) parts.push(`-pointsize ${size}`);
    if (color) {
      const alpha = opacity !== undefined ? Math.round((opacity / 100) * 255).toString(16).padStart(2, '0') : 'ff';
      parts.push(`-fill "${color}${alpha}"`);
    }
    if (angle !== undefined && angle !== 0) {
      parts.push(`-annotate ${angle}x${angle}+${x}+${y} ${escapeShellArg(text)}`);
    } else {
      parts.push(`-annotate +${x}+${y} ${escapeShellArg(text)}`);
    }
    return parts.join(' ');
  },
  applyCanvas: (canvas, params) => {
    const { text, size = 36, color = '#ffffff', opacity = 50, gravity = 'SouthEast', x = 20, y = 20, fontFamily = 'Arial', angle = 0 } = params;
    if (!text) return;

    const ctx = canvas.getContext('2d')!;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opacity / 100));
    ctx.font = `${size}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'alphabetic';

    const textWidth = ctx.measureText(text).width;
    const textHeight = size;
    const pos = getGravityOffset(canvas.width, canvas.height, textWidth, textHeight, gravity, x, y);

    if (angle !== 0) {
      const cx = pos.x + textWidth / 2;
      const cy = pos.y + textHeight / 2;
      ctx.translate(cx, cy);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.fillText(text, -textWidth / 2, textHeight / 2);
    } else {
      ctx.fillText(text, pos.x, pos.y + textHeight);
    }
    ctx.restore();
  },
};

const imageWatermarkHandler: OperationHandler = {
  type: 'imageWatermark',
  name: '图片水印',
  icon: 'ImagePlus',
  description: '添加图片水印',
  defaultParams: { watermarkFile: 'watermark.png', opacity: 50, scale: 100, gravity: 'SouthEast', x: 20, y: 20 },
  paramFields: [
    { name: 'watermarkFile', label: '水印图片路径', type: 'text', placeholder: 'watermark.png' },
    { name: 'opacity', label: '透明度', type: 'slider', min: 0, max: 100, step: 1 },
    { name: 'scale', label: '缩放比例', type: 'slider', min: 1, max: 200, step: 1 },
    { name: 'gravity', label: '位置', type: 'select', options: GRAVITY_OPTIONS },
    { name: 'x', label: 'X 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
    { name: 'y', label: 'Y 偏移', type: 'number', min: 0, max: 500, step: 1, unit: 'px' },
  ],
  buildCommand: (params) => {
    const { watermarkFile, opacity, scale, gravity, x, y } = params;
    const parts: string[] = [];
    parts.push(`( ${escapeShellArg(watermarkFile)}`);
    if (scale !== undefined && scale !== 100) parts.push(`-resize ${scale}%`);
    if (opacity !== undefined) parts.push(`-channel A -evaluate multiply ${opacity / 100} +channel`);
    parts.push(`)`);
    if (gravity) parts.push(`-gravity ${gravity}`);
    parts.push(`-geometry +${x}+${y}`);
    parts.push(`-compose over -composite`);
    return parts.join(' ');
  },
};

const adjustHandler: OperationHandler = {
  type: 'adjust',
  name: '亮度/对比度',
  icon: 'Sun',
  description: '调整图片亮度和对比度',
  defaultParams: { brightness: 0, contrast: 0, saturation: 0 },
  paramFields: [
    { name: 'brightness', label: '亮度', type: 'slider', min: -100, max: 100, step: 1 },
    { name: 'contrast', label: '对比度', type: 'slider', min: -100, max: 100, step: 1 },
    { name: 'saturation', label: '饱和度', type: 'slider', min: -100, max: 100, step: 1 },
  ],
  buildCommand: (params) => {
    const { brightness, contrast, saturation } = params;
    const parts: string[] = [];
    if (brightness !== undefined || contrast !== undefined) {
      parts.push(`-brightness-contrast ${brightness || 0}x${contrast || 0}`);
    }
    if (saturation !== undefined && saturation !== 0) {
      parts.push(`-modulate 100,${100 + saturation},100`);
    }
    return parts.join(' ');
  },
  applyCanvas: (canvas, params) => {
    const { brightness = 0, contrast = 0, saturation = 0 } = params;
    if (brightness === 0 && contrast === 0 && saturation === 0) return;

    const imgData = getImageDataFromCanvas(canvas);
    const data = imgData.data;
    const brightnessAdd = (brightness / 100) * 255;
    const contrastFactor = (contrast + 100) / 100;
    const contrastOffset = (1 - contrastFactor) * 128;
    const saturationFactor = (saturation + 100) / 100;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i] + brightnessAdd;
      let g = data[i + 1] + brightnessAdd;
      let b = data[i + 2] + brightnessAdd;

      r = r * contrastFactor + contrastOffset;
      g = g * contrastFactor + contrastOffset;
      b = b * contrastFactor + contrastOffset;

      if (saturation !== 0) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + saturationFactor * (r - gray);
        g = gray + saturationFactor * (g - gray);
        b = gray + saturationFactor * (b - gray);
      }

      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
    }

    drawImageDataToCanvas(canvas, imgData);
  },
};

const blurHandler: OperationHandler = {
  type: 'blur',
  name: '模糊',
  icon: 'Droplets',
  description: '添加高斯模糊效果',
  defaultParams: { radius: 5, sigma: 3, mode: 'gaussian' },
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
  buildCommand: (params) => {
    const { radius, sigma, mode } = params;
    switch (mode) {
      case 'motion': return `-motion-blur ${radius}x${sigma}`;
      case 'radial': return `-radial-blur ${radius}`;
      case 'gaussian': default: return `-blur ${radius}x${sigma}`;
    }
  },
  applyCanvas: async (canvas, params) => {
    const { radius = 5 } = params;
    const blurRadius = Math.max(0.1, radius);
    if (blurRadius < 0.1) return;

    const tempImg = await canvasToTempImage(canvas);
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);
    ctx.filter = `blur(${blurRadius}px)`;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(tempImg, 0, 0, w, h);
    ctx.restore();
  },
};

const sharpenHandler: OperationHandler = {
  type: 'sharpen',
  name: '锐化',
  icon: 'Focus',
  description: '增强图片锐化度',
  defaultParams: { radius: 2, sigma: 1, amount: 100, threshold: 0 },
  paramFields: [
    { name: 'radius', label: '锐化半径', type: 'slider', min: 0, max: 20, step: 0.1 },
    { name: 'sigma', label: 'Sigma值', type: 'slider', min: 0, max: 10, step: 0.1 },
    { name: 'amount', label: '锐化强度', type: 'slider', min: 0, max: 500, step: 1 },
    { name: 'threshold', label: '阈值', type: 'slider', min: 0, max: 255, step: 1 },
  ],
  buildCommand: (params) => {
    const { radius = 2, sigma = 1, amount = 100, threshold = 0 } = params;
    let arg = `${radius}x${sigma}`;
    if (amount !== undefined && amount !== 100) {
      arg += `+${(amount / 100).toFixed(2).replace(/\.?0+$/, '')}`;
    }
    if (threshold !== undefined && threshold !== 0) {
      arg += `+${threshold}`;
    }
    return `-unsharp ${arg}`;
  },
  applyCanvas: (canvas, params) => {
    const { amount = 100, threshold = 0 } = params;
    if (amount <= 0) return;

    const factor = amount / 100;
    const centerWeight = 1 + 4 * factor;
    const neighborWeight = -factor;

    const imgData = getImageDataFromCanvas(canvas);
    const src = imgData.data;
    const w = imgData.width;
    const h = imgData.height;
    const output = new Uint8ClampedArray(src);

    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        const tc = ((y - 1) * w + x) * 4;
        const ml = (y * w + (x - 1)) * 4;
        const mr = (y * w + (x + 1)) * 4;
        const bc = ((y + 1) * w + x) * 4;

        for (let c = 0; c < 3; c++) {
          const original = src[idx + c];
          const sharpened =
            src[tc + c] * neighborWeight +
            src[ml + c] * neighborWeight +
            original * centerWeight +
            src[mr + c] * neighborWeight +
            src[bc + c] * neighborWeight;
          if (threshold === 0 || Math.abs(sharpened - original) > threshold) {
            output[idx + c] = Math.max(0, Math.min(255, sharpened));
          }
        }
      }
    }

    drawImageDataToCanvas(canvas, new ImageData(output, w, h));
  },
};

export const OPERATION_HANDLERS: Record<OperationType, OperationHandler> = {
  resize: resizeHandler,
  crop: cropHandler,
  rotate: rotateHandler,
  flip: flipHandler,
  format: formatHandler,
  textWatermark: textWatermarkHandler,
  imageWatermark: imageWatermarkHandler,
  adjust: adjustHandler,
  blur: blurHandler,
  sharpen: sharpenHandler,
};

export const OPERATION_HANDLER_LIST: OperationHandler[] = Object.values(OPERATION_HANDLERS);

export const getOperationHandler = (type: OperationType): OperationHandler => {
  return OPERATION_HANDLERS[type];
};

export const buildCommandPart = (type: OperationType, params: OperationParams): string => {
  const handler = getOperationHandler(type);
  return handler ? handler.buildCommand(params, escapeShellArg) : '';
};

export const applyCanvasEffect = async (
  canvas: HTMLCanvasElement,
  type: OperationType,
  params: OperationParams
): Promise<void> => {
  const handler = getOperationHandler(type);
  if (handler?.applyCanvas) {
    await handler.applyCanvas(canvas, params);
  }
};

export const getOutputFormat = (type: OperationType, params: OperationParams): string | null => {
  const handler = getOperationHandler(type);
  return handler?.getOutputFormat ? handler.getOutputFormat(params) : null;
};
