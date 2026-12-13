import { SchematicsException } from '@angular-devkit/schematics';
import { emitKeypressEvents, type Key } from 'node:readline';
import { createInterface } from 'node:readline/promises';
import { parseAerisColor } from '../../theme-builder/public-api';

type Choices<T extends string> = readonly (readonly [T, string])[];
const back = Symbol('back');
export const cancelled = new SchematicsException(
  'Aeris setup cancelled. No configuration changes applied.',
);

export function safe(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');
}

export function swatch(value: string): string {
  const color = parseAerisColor(value);
  if (
    !color ||
    process.env['TERM'] === 'dumb' ||
    process.env['NO_COLOR'] !== undefined ||
    !process.stdout.hasColors?.(16777216)
  )
    return '';
  return '\x1b[48;2;' + [color.red, color.green, color.blue].join(';') + 'm  \x1b[0m ';
}

// Keep only completed answers. Back replays the same conditional questions without
// reusing any choices downstream of the one the user is changing.
export class AerisPrompter {
  private readonly history: string[][] = [];
  private cursor = 0;
  plain =
    process.env['TERM'] === 'dumb' ||
    !process.stdin.setRawMode ||
    (process.stdout.columns ?? 80) < 44;

  reset(): void {
    this.history.length = 0;
  }

  async run<T>(dialog: () => Promise<T>): Promise<T> {
    while (true) {
      this.cursor = 0;
      try {
        return await dialog();
      } catch (error) {
        if (error !== back) throw error;
        if (!this.history.pop()) throw cancelled;
      }
    }
  }

  async select<T extends string>(message: string, choices: Choices<T>, fallback: T): Promise<T> {
    const [value] = await this.ask(() => this.menu(message, choices, fallback));
    return value as T;
  }

  async multiple<T extends string>(message: string, choices: Choices<T>): Promise<T[]> {
    return (await this.ask(() => this.menu(message, choices))) as T[];
  }

  async confirm(message: string, fallback: boolean): Promise<boolean> {
    return (
      (await this.select(
        message,
        [
          ['yes', 'Yes'],
          ['no', 'No'],
        ],
        fallback ? 'yes' : 'no',
      )) === 'yes'
    );
  }

  async color(message: string, fallback: string): Promise<string> {
    return this.input(message, fallback, (value) => {
      if (!parseAerisColor(value)) throw new Error('Enter an opaque HEX, RGB or HSL color.');
    });
  }

  async input(
    message: string,
    fallback: string,
    validate?: (value: string) => void,
  ): Promise<string> {
    const [answer] = await this.ask(async () => {
      while (true) {
        const value = (await this.line(message + ' [' + fallback + ']: ')) || fallback;
        try {
          validate?.(value);
        } catch (error) {
          process.stdout.write(safe(String(error)) + '\n');
          continue;
        }
        if (swatch(value)) process.stdout.write('  ' + swatch(value) + safe(value) + '\n');
        return [value];
      }
    });
    return answer;
  }

  private async ask(prompt: () => Promise<string[]>): Promise<string[]> {
    const previous = this.history[this.cursor++];
    if (previous) return previous;
    const answer = await prompt();
    this.history.push(answer);
    return answer;
  }

  private async menu(
    message: string,
    choices: Choices<string>,
    fallback?: string,
  ): Promise<string[]> {
    const multi = fallback === undefined;
    if (this.plain) {
      process.stdout.write('\n' + message + '\n');
      choices.forEach(([value, label], index) =>
        process.stdout.write(
          '  ' + (index + 1) + '. ' + label + (value === fallback ? ' (default)' : '') + '\n',
        ),
      );
      while (true) {
        const answer = await this.line(
          multi ? 'Numbers separated by commas (Enter for none): ' : 'Choice: ',
        );
        if (!answer) return fallback ? [fallback] : [];
        const items = answer.split(',').map((item) => choices[Number(item.trim()) - 1]?.[0]);
        if ((multi || items.length === 1) && items.every(Boolean)) return [...new Set(items)];
        process.stdout.write('Choose a listed number or type :back.\n');
      }
    }

    const { stdin, stdout } = process;
    const selected = new Set<string>();
    let index = Math.max(
      0,
      choices.findIndex(([value]) => value === fallback),
    );
    const height = Math.max(1, Math.min(8, choices.length, (stdout.rows || 24) - 4));
    const render = () => {
      const start = Math.max(0, Math.min(index - Math.floor(height / 2), choices.length - height));
      const rows = choices.slice(start, start + height).map(([value, label], offset) => {
        const marker = start + offset === index ? '  > ' : '    ';
        const prefix = marker + (multi ? (selected.has(value) ? '[x] ' : '[ ] ') : '');
        const text = prefix + label;
        const plain = text.replace(/\x1b\[[0-9;]*m/g, '');
        return plain.length >= stdout.columns ? plain.slice(0, stdout.columns - 2) + '…' : text;
      });
      stdout.write(rows.join('\n') + '\n');
    };
    const clear = () => {
      stdout.moveCursor(0, -height);
      stdout.cursorTo(0);
      stdout.clearScreenDown();
    };
    const raw = stdin.isRaw;
    const paused = stdin.isPaused();
    try {
      stdin.setRawMode(true);
    } catch {
      this.plain = true;
      return this.menu(message, choices, fallback);
    }
    stdout.write('\n' + message + (multi ? '  (Space to select)' : '') + '\n');
    emitKeypressEvents(stdin);
    const controller = new AbortController();
    try {
      stdin.resume();
      render();
      return await new Promise<string[]>((resolve, reject) => {
        const onKey = (_: string, key: Key) => {
          if (key.ctrl && (key.name === 'c' || key.name === 'd')) return reject(cancelled);
          if (key.name === 'escape') {
            clear();
            return reject(back);
          }
          const value = choices[index][0];
          if (key.name === 'return' || key.name === 'enter') {
            const answer = multi ? [...selected] : [value];
            clear();
            stdout.moveCursor(0, -1);
            stdout.cursorTo(0);
            stdout.clearLine(0);
            stdout.write('  ✓ ' + message + '  ·  ' + safe(answer.join(', ') || 'None') + '\n');
            return resolve(answer);
          }
          if (key.name === 'down' || key.name === 'right') index = (index + 1) % choices.length;
          else if (key.name === 'up' || key.name === 'left')
            index = (index + choices.length - 1) % choices.length;
          else if (key.name === 'space' && multi) {
            if (selected.has(value)) selected.delete(value);
            else selected.add(value);
          } else return;
          clear();
          render();
        };
        const onEnd = () => reject(cancelled);
        stdin.on('keypress', onKey);
        stdin.once('end', onEnd);
        controller.signal.addEventListener('abort', () => {
          stdin.off('keypress', onKey);
          stdin.off('end', onEnd);
        });
      });
    } finally {
      controller.abort();
      stdin.setRawMode(raw);
      if (paused || stdin.listenerCount('keypress') === 0) stdin.pause();
    }
  }

  private async line(message: string): Promise<string> {
    const terminal = createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: !this.plain,
    });
    const abort = new AbortController();
    const escape = (_: string, key: Key) => {
      if (key.name === 'escape') abort.abort(back);
    };
    terminal.once('SIGINT', () => abort.abort(cancelled));
    terminal.once('close', () => abort.abort(cancelled));
    process.stdin.on('keypress', escape);
    try {
      const answer = (await terminal.question(message, { signal: abort.signal })).trim();
      if (answer === ':back') throw back;
      if (answer === ':cancel') throw cancelled;
      return answer;
    } catch (error) {
      throw abort.signal.reason ?? error;
    } finally {
      process.stdin.off('keypress', escape);
      terminal.close();
    }
  }
}
