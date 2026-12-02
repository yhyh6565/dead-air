// Vitest turns CSS imports into empty strings, so read the file itself. Node types are not installed.
// @ts-expect-error node:fs has no types here
import { readFileSync as read } from 'node:fs';

export const readFileSync = (path: string): string => read(path, 'utf8');
export const eraCss: string = readFileSync('src/shell/era.css');
