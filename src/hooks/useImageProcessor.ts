import { useState, useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { applyEffectsToCanvas, loadImage } from '@/utils/imageEffects';

export const useImageProcessor = () => {
  const originalImage = useAppStore((state) => state.originalImage);
  const operations = useAppStore((state) => state.operations);
  const setProcessedImage = useAppStore((state) => state.setProcessedImage);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);

  const processImage = useCallback(async () => {
    if (!originalImage) {
      setProcessedImage(null);
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const img = await loadImage(originalImage);
      const result = await applyEffectsToCanvas(img, operations);

      if (result) {
        setProcessedImage(result);
      } else {
        setError('图片处理失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '图片处理失败');
    } finally {
      setIsProcessing(false);
    }
  }, [originalImage, operations, setProcessedImage]);

  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      processImage();
    }, 150);

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [processImage]);

  const handleFileUpload = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        setError('请选择有效的图片文件');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        useAppStore.getState().setOriginalImage(result);
        useAppStore.getState().setInputFile(file.name);

        const ext = file.name.split('.').pop() || 'jpg';
        const baseName = file.name.replace(`.${ext}`, '');
        useAppStore.getState().setOutputFile(`${baseName}_processed.${ext}`);
        setError(null);
      };
      reader.onerror = () => {
        setError('图片读取失败');
      };
      reader.readAsDataURL(file);
    },
    []
  );

  const clearImages = useCallback(() => {
    useAppStore.getState().setOriginalImage(null);
    useAppStore.getState().setProcessedImage(null);
    setError(null);
  }, []);

  return {
    isProcessing,
    error,
    processImage,
    handleFileUpload,
    clearImages,
  };
};
