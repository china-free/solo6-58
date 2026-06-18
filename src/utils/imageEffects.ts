import type { OperationStep } from '@/types';
import { applyCanvasEffect } from './operationHandlers';
import { loadImage } from './canvasUtils';

export { loadImage } from './canvasUtils';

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
      await applyCanvasEffect(canvas, op.type, op.params);
    }

    return canvas.toDataURL('image/png');
  } catch (e) {
    console.error('Canvas effect error:', e);
    return null;
  }
};
