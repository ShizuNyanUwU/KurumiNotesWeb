/**
 * Formats Java/Android String.format style templates in a single pass.
 * Supports:
 * - Positional: %1$s, %2$d, %1$.1f, %1$.2f, %1$,d
 * - Sequential: %s, %d, %f, %.1f, %.2f, %,d
 * - Escaped percent: %% -> %
 *
 * Uses single-pass replacement so substituted values containing `%` are never double-formatted.
 */
const PLACEHOLDER_RE =
  /%%|%(\d+\$)?([-+# 0,(]*)(\d*)(\.\d+)?([sdifFeEgGxXobBhHcC])/g;

export function formatAndroidString(template: string, ...args: unknown[]): string {
  if (!args.length && !template.includes('%%')) {
    return template;
  }

  let seqIndex = 0;

  return template.replace(
    PLACEHOLDER_RE,
    (match, posGroup: string | undefined, flags: string, widthStr: string, precStr: string | undefined, conv: string) => {
      if (match === '%%') {
        return '%';
      }

      const argIndex = posGroup ? parseInt(posGroup.slice(0, -1), 10) - 1 : seqIndex++;
      if (argIndex < 0 || argIndex >= args.length) {
        return match;
      }

      const raw = args[argIndex];
      if (raw === undefined || raw === null) {
        return '';
      }

      const lower = conv.toLowerCase();
      let result: string;

      if (lower === 'd') {
        const num = typeof raw === 'number' ? Math.trunc(raw) : parseInt(String(raw), 10);
        if (Number.isNaN(num)) {
          result = String(raw);
        } else if (flags.includes(',')) {
          result = num.toLocaleString('en-US');
        } else {
          result = String(num);
        }
        if (flags.includes('+') && !Number.isNaN(num) && num >= 0) {
          result = `+${result}`;
        }
      } else if (lower === 'f') {
        const num = typeof raw === 'number' ? raw : parseFloat(String(raw));
        if (Number.isNaN(num)) {
          result = String(raw);
        } else {
          const precision = precStr ? parseInt(precStr.slice(1), 10) : 6;
          if (flags.includes(',')) {
            result = num.toLocaleString('en-US', {
              minimumFractionDigits: precision,
              maximumFractionDigits: precision,
            });
          } else {
            result = num.toFixed(precision);
          }
          if (flags.includes('+') && num >= 0) {
            result = `+${result}`;
          }
        }
      } else if (lower === 'x') {
        const num = typeof raw === 'number' ? Math.trunc(raw) : parseInt(String(raw), 10);
        if (Number.isNaN(num)) {
          result = String(raw);
        } else {
          const hex = num.toString(16);
          result = conv === 'X' ? hex.toUpperCase() : hex;
        }
      } else {
        result = String(raw);
      }

      const width = widthStr ? parseInt(widthStr, 10) : 0;
      if (width > result.length) {
        const padChar = flags.includes('0') && (lower === 'd' || lower === 'f') ? '0' : ' ';
        if (flags.includes('-')) {
          result = result.padEnd(width, ' ');
        } else {
          result = result.padStart(width, padChar);
        }
      }

      return result;
    },
  );
}
