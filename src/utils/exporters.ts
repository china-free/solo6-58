import type { CommandType, ExportFormat, OperationStep } from '@/types';
import { generateCommandWithLineBreaks } from './commandBuilders';

export const exportBatchScript = (
  format: ExportFormat,
  commandType: CommandType,
  inputFile: string,
  outputFile: string,
  operations: OperationStep[]
): string => {
  const isWindows = format === 'bat';
  const command = generateCommandWithLineBreaks(commandType, inputFile, outputFile, operations, isWindows);

  if (isWindows) {
    return `@echo off
chcp 65001 >nul
echo ========================================
echo   ImageMagick 批处理脚本
echo ========================================
echo.
echo 输入文件: ${inputFile}
echo 输出文件: ${outputFile}
echo.
echo 正在处理中...
echo.

${command}

if %errorlevel% equ 0 (
    echo.
    echo [成功] 图片处理完成！
    echo 输出文件: ${outputFile}
) else (
    echo.
    echo [错误] 处理失败，请检查ImageMagick是否正确安装。
)

echo.
pause
`;
  } else {
    return `#!/bin/bash

# ========================================
#   ImageMagick 批处理脚本
# ========================================

echo "输入文件: ${inputFile}"
echo "输出文件: ${outputFile}"
echo ""
echo "正在处理中..."
echo ""

${command}

if [ $? -eq 0 ]; then
    echo ""
    echo "[成功] 图片处理完成！"
    echo "输出文件: ${outputFile}"
else
    echo ""
    echo "[错误] 处理失败，请检查ImageMagick是否正确安装。"
fi
`;
  }
};

export const downloadFile = (content: string, filename: string, mimeType: string = 'text/plain'): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
};

export const getExportFilename = (format: ExportFormat): string => {
  const timestamp = new Date().toISOString().slice(0, 10);
  return `imagemagick_${timestamp}.${format}`;
};
