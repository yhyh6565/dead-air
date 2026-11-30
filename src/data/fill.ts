import type { Persona } from '../state/types';

/** Fill {name} and {cat} slots with the persona (defaults when empty). */
export function fill(text: string, p: Persona): string {
  return text.replaceAll('{name}', p.name || 'Jamie').replaceAll('{cat}', p.cat || 'Miso');
}
