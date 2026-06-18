import type { OperationStep, OperationType, CommandType } from '@/types';
import { buildCommandPart, getOutputFormat, getOperationHandler } from './operationHandlers';
import { escapeShellArg } from './canvasUtils';

export { buildCommandPart };

const getEnabledOpsSorted = (operations: OperationStep[]): OperationStep[] => {
  return operations
    .filter((op) => op.enabled)
    .sort((a, b) => a.order - b.order);
};

const getOutputFormatFromOperations = (operations: OperationStep[]): string | null => {
  const sorted = getEnabledOpsSorted(operations);
  for (let i = sorted.length - 1; i >= 0; i--) {
    const fmt = getOutputFormat(sorted[i].type, sorted[i].params);
    if (fmt) return fmt;
  }
  return null;
};

const buildOutputArg = (outputFile: string, formatPrefix: string | null): string => {
  if (!formatPrefix) return escapeShellArg(outputFile);
  const dot = outputFile.lastIndexOf('.');
  const baseName = dot >= 0 ? outputFile.substring(0, dot) : outputFile;
  return escapeShellArg(`${formatPrefix}:${baseName}.${formatPrefix}`);
};

export const generateCommand = (
  commandType: CommandType,
  inputFile: string,
  outputFile: string,
  operations: OperationStep[]
): string => {
  const parts: string[] = [commandType];
  parts.push(escapeShellArg(inputFile));

  const formatPrefix = getOutputFormatFromOperations(operations);

  getEnabledOpsSorted(operations).forEach((op) => {
    const part = buildCommandPart(op.type, op.params);
    if (part) parts.push(part);
  });

  parts.push(buildOutputArg(outputFile, formatPrefix));
  return parts.join(' ');
};

export const generateCommandWithLineBreaks = (
  commandType: CommandType,
  inputFile: string,
  outputFile: string,
  operations: OperationStep[],
  isWindows: boolean = false
): string => {
  const lineBreak = isWindows ? '^' : '\\';
  const lines: string[] = [];

  lines.push(`${commandType} ${lineBreak}`);
  lines.push(`  ${escapeShellArg(inputFile)} ${lineBreak}`);

  const formatPrefix = getOutputFormatFromOperations(operations);
  const meaningfulParts: string[] = [];

  getEnabledOpsSorted(operations).forEach((op) => {
    const part = buildCommandPart(op.type, op.params);
    if (part) meaningfulParts.push(part);
  });

  meaningfulParts.forEach((part) => {
    lines.push(`  ${part} ${lineBreak}`);
  });

  lines.push(`  ${buildOutputArg(outputFile, formatPrefix)}`);
  return lines.join('\n');
};

export const getOperationDefaultParams = (type: OperationType) => {
  return getOperationHandler(type).defaultParams;
};

export const getOperationParamFields = (type: OperationType) => {
  return getOperationHandler(type).paramFields;
};
