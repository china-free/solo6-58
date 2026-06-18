import type { OperationStep, OperationParams } from '@/types';

const getImageDataFromCanvas = (canvas: HTMLCanvasElement): ImageData => {
  const ctx = canvas.getContext('2d')!;
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

const drawImageDataToCanvas = (
  canvas: HTMLCanvasElement,
  imageData: ImageData,
  clear: boolean = true
): void => {
  const ctx = canvas.getContext('2d')!;
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  if (clear) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  ctx.putImageData(imageData, 0, 0);
};

const canvasToTempImage = (canvas: HTMLCanvasElement): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const dataUrl = canvas.toDataURL('image/png');
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
};

export const applyEffectsToCanvas = async (
  sourceImage: HTMLImageElement,
  operations: OperationStep[]
): Promise<string | null> => {
  try {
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
      await applyEffect(canvas, op.type, op.params);
    }

    return canvas.toDataURL('image/png');
  } catch (e) {
    console.error('Canvas effect error:', e);
    return null;
  }
};

const applyEffect = async (
  canvas: HTMLCanvasElement,
  type: string,
  params: OperationParams
): Promise<void> => {
  switch (type) {
    case 'resize':
      applyResize(canvas, params);
      break;
    case 'crop':
      applyCrop(canvas, params);
      break;
    case 'rotate':
      await applyRotate(canvas, params);
      break;
    case 'flip':
      await applyFlip(canvas, params);
      break;
    case 'adjust':
      applyAdjust(canvas, params);
      break;
    case 'blur':
      await applyBlur(canvas, params);
      break;
    case 'sharpen':
      applySharpen(canvas, params);
      break;
    case 'textWatermark':
      applyTextWatermark(canvas, params);
      break;
    case 'format':
      break;
    case 'imageWatermark':
      break;
  }
};

const applyResize = (canvas: HTMLCanvasElement, params: OperationParams): void => {
  const { width, height, keepAspect, mode, percent } = params;
  let newWidth = canvas.width;
  let newHeight = canvas.height;

  switch (mode) {
    case 'percent':
      newWidth = Math.max(1, Math.round(canvas.width * (percent / 100)));
      newHeight = Math.max(1, Math.round(canvas.height * (percent / 100)));
      break;
    case 'width':
      newWidth = Math.max(1, width);
      newHeight = keepAspect ? Math.max(1, Math.round((width / canvas.width) * canvas.height)) : canvas.height;
      break;
    case 'height':
      newHeight = Math.max(1, height);
      newWidth = keepAspect ? Math.max(1, Math.round((height / canvas.height) * canvas.width)) : canvas.width;
      break;
    case 'exact':
    default:
      if (keepAspect) {
        const ratioW = width / canvas.width;
        const ratioH = height / canvas.height;
        const ratio = Math.min(ratioW, ratioH);
        newWidth = Math.max(1, Math.round(canvas.width * ratio));
        newHeight = Math.max(1, Math.round(canvas.height * ratio));
      } else {
        newWidth = Math.max(1, width);
        newHeight = Math.max(1, height);
      }
      break;
  }

  const ctx = canvas.getContext('2d')!;
  const imageData = getImageDataFromCanvas(canvas);

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = imageData.width;
  tempCanvas.height = imageData.height;
  tempCanvas.getContext('2d')!.putImageData(imageData, 0, 0);

  canvas.width = newWidth;
  canvas.height = newHeight;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, newWidth, newHeight);
  ctx.drawImage(tempCanvas, 0, 0, newWidth, newHeight);
};

const applyCrop = (canvas: HTMLCanvasElement, params: OperationParams): void => {
  const { width, height, x, y, gravity } = params;
  let offsetX = Math.max(0, x);
  let offsetY = Math.max(0, y);
  const cropW = Math.min(width, canvas.width);
  const cropH = Math.min(height, canvas.height);

  switch (gravity) {
    case 'NorthWest':
      offsetX = x;
      offsetY = y;
      break;
    case 'North':
      offsetX = Math.max(0, (canvas.width - cropW) / 2 + x);
      offsetY = y;
      break;
    case 'NorthEast':
      offsetX = Math.max(0, canvas.width - cropW - x);
      offsetY = y;
      break;
    case 'West':
      offsetX = x;
      offsetY = Math.max(0, (canvas.height - cropH) / 2 + y);
      break;
    case 'Center':
      offsetX = Math.max(0, (canvas.width - cropW) / 2 + x);
      offsetY = Math.max(0, (canvas.height - cropH) / 2 + y);
      break;
    case 'East':
      offsetX = Math.max(0, canvas.width - cropW - x);
      offsetY = Math.max(0, (canvas.height - cropH) / 2 + y);
      break;
    case 'SouthWest':
      offsetX = x;
      offsetY = Math.max(0, canvas.height - cropH - y);
      break;
    case 'South':
      offsetX = Math.max(0, (canvas.width - cropW) / 2 + x);
      offsetY = Math.max(0, canvas.height - cropH - y);
      break;
    case 'SouthEast':
    default:
      if (gravity === 'SouthEast') {
        offsetX = Math.max(0, canvas.width - cropW - x);
        offsetY = Math.max(0, canvas.height - cropH - y);
      }
      break;
  }

  offsetX = Math.min(offsetX, canvas.width - 1);
  offsetY = Math.min(offsetY, canvas.height - 1);
  const finalW = Math.min(cropW, canvas.width - offsetX);
  const finalH = Math.min(cropH, canvas.height - offsetY);

  if (finalW <= 0 || finalH <= 0) return;

  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.getImageData(offsetX, offsetY, finalW, finalH);
  drawImageDataToCanvas(canvas, imageData);
};

const applyRotate = async (canvas: HTMLCanvasElement, params: OperationParams): Promise<void> => {
  const { degrees, background } = params;
  if (degrees === 0 || degrees === 360 || degrees === -360) return;

  const radians = (degrees * Math.PI) / 180;
  const tempImg = await canvasToTempImage(canvas);

  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const newWidth = Math.round(tempImg.width * cos + tempImg.height * sin);
  const newHeight = Math.round(tempImg.width * sin + tempImg.height * cos);

  const ctx = canvas.getContext('2d')!;
  canvas.width = newWidth;
  canvas.height = newHeight;

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, newWidth, newHeight);
  } else {
    ctx.clearRect(0, 0, newWidth, newHeight);
  }

  ctx.save();
  ctx.translate(newWidth / 2, newHeight / 2);
  ctx.rotate(radians);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tempImg, -tempImg.width / 2, -tempImg.height / 2);
  ctx.restore();
};

const applyFlip = async (canvas: HTMLCanvasElement, params: OperationParams): Promise<void> => {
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
};

const applyAdjust = (canvas: HTMLCanvasElement, params: OperationParams): void => {
  const { brightness = 0, contrast = 0, saturation = 0 } = params;
  if (brightness === 0 && contrast === 0 && saturation === 0) return;

  const ctx = canvas.getContext('2d')!;
  const imageData = getImageDataFromCanvas(canvas);
  const data = imageData.data;

  const brightnessAdd = (brightness / 100) * 255;
  const contrastFactor = (contrast + 100) / 100;
  const contrastOffset = (1 - contrastFactor) * 128;
  const saturationFactor = (saturation + 100) / 100;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    r += brightnessAdd;
    g += brightnessAdd;
    b += brightnessAdd;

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

  drawImageDataToCanvas(canvas, imageData);
};

const applyBlur = async (canvas: HTMLCanvasElement, params: OperationParams): Promise<void> => {
  const { radius = 5, sigma = 3, mode = 'gaussian' } = params;

  let blurRadius = radius;
  if (mode === 'gaussian' || mode === 'radial') {
    blurRadius = Math.max(0.1, radius);
  } else if (mode === 'motion') {
    blurRadius = Math.max(0.1, radius);
  }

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
};

const applySharpen = (canvas: HTMLCanvasElement, params: OperationParams): void => {
  const { radius = 2, sigma = 1, amount = 100, threshold = 0 } = params;
  if (amount <= 0) return;

  const factor = amount / 100;
  const centerWeight = 1 + 4 * factor;
  const neighborWeight = -factor;

  const ctx = canvas.getContext('2d')!;
  const imageData = getImageDataFromCanvas(canvas);
  const src = imageData.data;
  const w = imageData.width;
  const h = imageData.height;
  const output = new Uint8ClampedArray(src);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      const tl = ((y - 1) * w + (x - 1)) * 4;
      const tc = ((y - 1) * w + x) * 4;
      const tr = ((y - 1) * w + (x + 1)) * 4;
      const ml = (y * w + (x - 1)) * 4;
      const mr = (y * w + (x + 1)) * 4;
      const bl = ((y + 1) * w + (x - 1)) * 4;
      const bc = ((y + 1) * w + x) * 4;
      const br = ((y + 1) * w + (x + 1)) * 4;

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
};

const applyTextWatermark = (canvas: HTMLCanvasElement, params: OperationParams): void => {
  const {
    text,
    size = 36,
    color = '#ffffff',
    opacity = 50,
    gravity = 'SouthEast',
    x = 20,
    y = 20,
    fontFamily = 'Arial',
    angle = 0,
  } = params;

  if (!text) return;

  const ctx = canvas.getContext('2d')!;
  ctx.save();

  ctx.globalAlpha = Math.max(0, Math.min(1, opacity / 100));
  ctx.font = `${size}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';

  const textMetrics = ctx.measureText(text);
  const textWidth = textMetrics.width;
  const textHeight = size;

  let posX = x;
  let posY = y;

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
    default:
      posX = canvas.width - textWidth - x;
      posY = canvas.height - y;
      break;
  }

  if (angle !== 0) {
    const cx = posX + textWidth / 2;
    const cy = posY - textHeight / 2;
    ctx.translate(cx, cy);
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
