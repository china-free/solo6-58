export const getImageDataFromCanvas = (canvas: HTMLCanvasElement): ImageData => {
  const ctx = canvas.getContext('2d')!;
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

export const drawImageDataToCanvas = (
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

export const canvasToTempImage = (canvas: HTMLCanvasElement): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const dataUrl = canvas.toDataURL('image/png');
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
};

export const escapeShellArg = (arg: string): string => {
  if (/[\s"']/.test(arg)) {
    return `"${arg.replace(/"/g, '\\"')}"`;
  }
  return arg;
};

export const getGravityOffset = (
  canvasW: number,
  canvasH: number,
  elementW: number,
  elementH: number,
  gravity: string,
  offsetX: number,
  offsetY: number
): { x: number; y: number } => {
  let x = offsetX;
  let y = offsetY;

  switch (gravity) {
    case 'NorthWest':
      x = offsetX;
      y = offsetY;
      break;
    case 'North':
      x = (canvasW - elementW) / 2 + offsetX;
      y = offsetY;
      break;
    case 'NorthEast':
      x = canvasW - elementW - offsetX;
      y = offsetY;
      break;
    case 'West':
      x = offsetX;
      y = (canvasH - elementH) / 2 + offsetY;
      break;
    case 'Center':
      x = (canvasW - elementW) / 2 + offsetX;
      y = (canvasH - elementH) / 2 + offsetY;
      break;
    case 'East':
      x = canvasW - elementW - offsetX;
      y = (canvasH - elementH) / 2 + offsetY;
      break;
    case 'SouthWest':
      x = offsetX;
      y = canvasH - elementH - offsetY;
      break;
    case 'South':
      x = (canvasW - elementW) / 2 + offsetX;
      y = canvasH - elementH - offsetY;
      break;
    case 'SouthEast':
    default:
      x = canvasW - elementW - offsetX;
      y = canvasH - elementH - offsetY;
      break;
  }

  return { x: Math.max(0, x), y: Math.max(0, y) };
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
