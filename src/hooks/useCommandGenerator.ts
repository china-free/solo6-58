import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { generateCommand, generateCommandWithLineBreaks } from '@/utils/commandBuilders';

export const useCommandGenerator = () => {
  const operations = useAppStore((state) => state.operations);
  const commandType = useAppStore((state) => state.commandType);
  const inputFile = useAppStore((state) => state.inputFile);
  const outputFile = useAppStore((state) => state.outputFile);

  const command = useMemo(() => {
    return generateCommand(commandType, inputFile, outputFile, operations);
  }, [commandType, inputFile, outputFile, operations]);

  const formattedCommand = useMemo(() => {
    return generateCommandWithLineBreaks(commandType, inputFile, outputFile, operations, false);
  }, [commandType, inputFile, outputFile, operations]);

  const formattedCommandWindows = useMemo(() => {
    return generateCommandWithLineBreaks(commandType, inputFile, outputFile, operations, true);
  }, [commandType, inputFile, outputFile, operations]);

  const enabledOperationsCount = useMemo(() => {
    return operations.filter((op) => op.enabled).length;
  }, [operations]);

  return {
    command,
    formattedCommand,
    formattedCommandWindows,
    enabledOperationsCount,
  };
};
