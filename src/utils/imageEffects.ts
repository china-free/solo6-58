import type { OperationStep, OperationParams } from '@/types';

export const applyEffectsToCanvas = (
  sourceImage: HTMLImageElement,
  operations: OperationStep[]
): string | null => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  canvas.width = sourceImage.width;
  canvas.height = sourceImage.height;
  ctx.drawImage(sourceImage, 0, 0);

  const enabledOps = operations
    .filter((op) => op.enabled)
    .sort((a, b) => a.order - b.order);

  for (const op of enabledOps) {
    applyEffect(ctx, canvas, op.type, op.params);
  }

  return canvas.toDataURL('image/png');
};

const applyEffect = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  type: string,
  params: OperationParams
): void => {
  switch (type) {
    case 'resize':
      applyResize(ctx, canvas, params);
      break;
    case 'crop':
      applyCrop(ctx, canvas, params);
      break;
    case 'rotate':
      applyRotate(ctx, canvas, params);
      break;
    case 'flip':
      applyFlip(ctx, canvas, params);
      break;
    case 'adjust':
      applyAdjust(ctx, canvas, params);
      break;
    case 'blur':
      applyBlur(ctx, canvas, params);
      break;
    case 'sharpen':
      applySharpen(ctx, canvas, params);
      break;
    case 'textWatermark':
      applyTextWatermark(ctx, canvas, params);
      break;
    case 'format':
    case 'imageWatermark':
      break;
  }
};

const applyResize = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { width, height, keepAspect, mode, percent } = params;
  let newWidth = canvas.width;
  let newHeight = canvas.height;

  switch (mode) {
    case 'percent':
      newWidth = Math.round(canvas.width * (percent / 100));
      newHeight = Math.round(canvas.height * (percent / 100));
      break;
    case 'width':
      newWidth = width;
      newHeight = keepAspect ? Math.round((width / canvas.width) * canvas.height) : canvas.height;
      break;
    case 'height':
      newHeight = height;
      newWidth = keepAspect ? Math.round((height / canvas.height) * canvas.width) : canvas.width;
      break;
    case 'exact':
    default:
      newWidth = width;
      newHeight = keepAspect ? Math.round((width / canvas.width) * canvas.height) : height;
      if (keepAspect && newHeight > height) {
        newHeight = height;
        newWidth = Math.round((height / canvas.height) * canvas.width);
      }
      break;
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = newWidth;
  canvas.height = newHeight;
  ctx.putImageData(imageData, 0, 0);
};

const applyCrop = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { width, height, x, y } = params;
  const imageData = ctx.getImageData(x, y, Math.min(width, canvas.width - x), Math.min(height, canvas.height - y));
  canvas.width = Math.min(width, canvas.width - x);
  canvas.height = Math.min(height, canvas.height - y);
  ctx.putImageData(imageData, 0, 0);
};

const applyRotate = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { degrees, background } = params;
  const radians = (degrees * Math.PI) / 180;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const newWidth = Math.abs(canvas.width * Math.cos(radians)) + Math.abs(canvas.height * Math.sin(radians));
  const newHeight = Math.abs(canvas.width * Math.sin(radians)) + Math.abs(canvas.height * Math.cos(radians));

  canvas.width = Math.round(newWidth);
  canvas.height = Math.round(newHeight);

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(radians);
  ctx.putImageData(imageData, -imageData.width / 2, -imageData.height / 2);
  ctx.rotate(-radians);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);
};

const applyFlip = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { direction } = params;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (direction === 'horizontal') {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(0, canvas.height);
    ctx.scale(1, -1);
  }

  ctx.putImageData(imageData, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};

const applyAdjust = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { brightness = 0, contrast = 0, saturation = 0 } = params;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const brightnessFactor = brightness / 100;
  const contrastFactor = (contrast + 100) / 100;
  const saturationFactor = (saturation + 100) / 100;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    r += brightnessFactor * 255;
    g += brightnessFactor * 255;
    b += brightnessFactor * 255;

    r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
    g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
    b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;

    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    r = gray + saturationFactor * (r - gray);
    g = gray + saturationFactor * (g - gray);
    b = gray + saturationFactor * (b - gray);

    data[i] = Math.max(0, Math.min(255, r));
    data[i + 1] = Math.max(0, Math.min(255, g));
    data[i + 2] = Math.max(0, Math.min(255, b));
  }

  ctx.putImageData(imageData, 0, 0);
};

const applyBlur = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { radius = 5 } = params;
  ctx.filter = `blur(${radius}px)`;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.putImageData(imageData, 0, 0);
  ctx.filter = 'none';
};

const applySharpen = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { amount = 100 } = params;
  const weight = amount / 100;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;

  const sharpen = [0, -weight, 0, -weight, 1 + 4 * weight, -weight, 0, -weight, 0];

  const output = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0,
        g = 0,
        b = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * width + (x + kx)) * 4;
          const kernelValue = sharpen[(ky + 1) * 3 + (kx + 1)];
          r += data[idx] * kernelValue;
          g += data[idx + 1] * kernelValue;
          b += data[idx + 2] * kernelValue;
        }
      }

      const idx = (y * width + x) * 4;
      output[idx] = Math.max(0, Math.min(255, r));
      output[idx + 1] = Math.max(0, Math.min(255, g));
      output[idx + 2] = Math.max(0, Math.min(255, b));
    }
  }

  ctx.putImageData(new ImageData(output, width, height), 0, 0);
};

const applyTextWatermark = (
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  params: OperationParams
): void => {
  const { text, size = 36, color = '#ffffff', opacity = 50, gravity = 'SouthEast', x = 20, y = 20, fontFamily = 'Arial', angle = 0 } = params;

  ctx.save();

  const alpha = opacity / 100;
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px ${fontFamily}`;
  ctx.fillStyle = color;

  let posX = x;
  let posY = y;

  const textMetrics = ctx.measureText(text);
  const textWidth = textMetrics.width;
  const textHeight = size;

  switch (gravity) {
    case 'NorthWest':
      posX = x;
      posY = y + textHeight;
      break;
    case 'North':
      posX = canvas.width / 2 - textWidth / 2 + x;
      posY = y + textHeight;
      break;
    case 'NorthEast':
      posX = canvas.width - textWidth - x;
      posY = y + textHeight;
      break;
    case 'West':
      posX = x;
      posY = canvas.height / 2 + textHeight / 2 + y;
      break;
    case 'Center':
      posX = canvas.width / 2 - textWidth / 2 + x;
      posY = canvas.height / 2 + textHeight / 2 + y;
      break;
    case 'East':
      posX = canvas.width - textWidth - x;
      posY = canvas.height / 2 + textHeight / 2 + y;
      break;
    case 'SouthWest':
      posX = x;
      posY = canvas.height - y;
      break;
    case 'South':
      posX = canvas.width / 2 - textWidth / 2 + x;
      posY = canvas.height - y;
      break;
    case 'SouthEast':
      posX = canvas.width - textWidth - x;
      posY = canvas.height - y;
      break;
  }

  if (angle !== 0) {
    ctx.translate(posX + textWidth / 2, posY - textHeight / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.fillText(text, -textWidth / 2, textHeight / 2);
  } else {
    ctx.fillText(text, posX, posY);
  }

  ctx.restore();
};

export const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};
