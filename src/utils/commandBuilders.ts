import type { OperationParams, OperationStep, OperationType, CommandType } from '@/types';

type CommandBuilder = (params: OperationParams) => string;

const escapeShellArg = (arg: string): string => {
  if (/[\s"']/.test(arg)) {
    return `"${arg.replace(/"/g, '\\"')}"`;
  }
  return arg;
};

const commandBuilders: Record<OperationType, CommandBuilder> = {
  resize: (params) => {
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
        if (keepAspect) {
          return `-resize ${width}x${height}`;
        } else {
          return `-resize ${width}x${height}!`;
        }
    }
  },

  crop: (params) => {
    const { width, height, x, y, gravity } = params;
    const parts: string[] = [];
    if (gravity && gravity !== 'NorthWest') {
      parts.push(`-gravity ${gravity}`);
    }
    parts.push(`-crop ${width}x${height}+${x}+${y}`);
    if (gravity && gravity !== 'NorthWest') {
      parts.push(`+repage`);
    }
    return parts.join(' ');
  },

  rotate: (params) => {
    const { degrees, background } = params;
    const parts: string[] = [];
    if (background) {
      parts.push(`-background ${escapeShellArg(background)}`);
    }
    parts.push(`-rotate ${degrees}`);
    return parts.join(' ');
  },

  flip: (params) => {
    return params.direction === 'horizontal' ? '-flop' : '-flip';
  },

  format: (params) => {
    const { format, quality } = params;
    const parts: string[] = [];
    if (quality !== undefined && quality !== null) {
      parts.push(`-quality ${quality}`);
    }
    parts.push(`-format ${format}`);
    return parts.join(' ');
  },

  textWatermark: (params) => {
    const { text, size, color, opacity, gravity, x, y, fontFamily, angle } = params;
    const parts: string[] = [];

    if (gravity) {
      parts.push(`-gravity ${gravity}`);
    }
    if (fontFamily) {
      parts.push(`-font ${escapeShellArg(fontFamily)}`);
    }
    if (size) {
      parts.push(`-pointsize ${size}`);
    }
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

  imageWatermark: (params) => {
    const { watermarkFile, opacity, scale, gravity, x, y } = params;
    const parts: string[] = [];

    parts.push(`\\( "${watermarkFile}"`);
    if (scale !== undefined && scale !== 100) {
      parts.push(`-resize ${scale}%`);
    }
    if (opacity !== undefined) {
      parts.push(`-alpha on -channel A -evaluate multiply ${opacity / 100} +channel`);
    }
    parts.push(`\\)`);

    if (gravity) {
      parts.push(`-gravity ${gravity}`);
    }
    parts.push(`-geometry +${x}+${y}`);
    parts.push(`-composite`);

    return parts.join(' ');
  },

  adjust: (params) => {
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

  blur: (params) => {
    const { radius, sigma, mode } = params;

    switch (mode) {
      case 'motion':
        return `-motion-blur ${radius}x${sigma}`;
      case 'radial':
        return `-radial-blur ${radius}`;
      case 'gaussian':
      default:
        return `-blur ${radius}x${sigma}`;
    }
  },

  sharpen: (params) => {
    const { radius, sigma, amount, threshold } = params;
    const parts: string[] = [];

    parts.push(`-unsharp ${radius}x${sigma}`);
    if (amount !== undefined && amount !== 100) {
      parts.push(`+${amount / 100}`);
    }
    if (threshold !== undefined && threshold !== 0) {
      parts.push(`/${threshold}`);
    }

    return parts.join('');
  },
};

export const buildCommandPart = (type: OperationType, params: OperationParams): string => {
  const builder = commandBuilders[type];
  return builder ? builder(params) : '';
};

export const generateCommand = (
  commandType: CommandType,
  inputFile: string,
  outputFile: string,
  operations: OperationStep[]
): string => {
  const commandParts: string[] = [commandType];
  commandParts.push(escapeShellArg(inputFile));

  const enabledOps = operations
    .filter((op) => op.enabled)
    .sort((a, b) => a.order - b.order);

  enabledOps.forEach((op) => {
    const part = buildCommandPart(op.type, op.params);
    if (part) {
      commandParts.push(part);
    }
  });

  commandParts.push(escapeShellArg(outputFile));
  return commandParts.join(' ');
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

  lines.push(`${commandType} \\`);
  lines.push(`  ${escapeShellArg(inputFile)} ${lineBreak}`);

  const enabledOps = operations
    .filter((op) => op.enabled)
    .sort((a, b) => a.order - b.order);

  enabledOps.forEach((op, index) => {
    const part = buildCommandPart(op.type, op.params);
    if (part) {
      const isLast = index === enabledOps.length - 1;
      lines.push(`  ${part}${isLast ? '' : ` ${lineBreak}`}`);
    }
  });

  lines.push(`  ${escapeShellArg(outputFile)}`);
  return lines.join('\n');
};
