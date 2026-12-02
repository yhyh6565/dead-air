// Vitest turns CSS imports into empty strings, so read the file itself. Node types are not installed.
// @ts-expect-error node:fs has no types here
import { readFileSync } from 'node:fs';

export const eraCss: string = readFileSync('src/shell/era.css', 'utf8');
