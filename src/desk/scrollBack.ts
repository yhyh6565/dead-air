// Counts attempts to scroll the on-air inbox back up past the handled edge.
// Module-level on purpose: the store has no field for it. The session log reads it.
let attempts = 0;

export function noteScrollBackAttempt(): void {
  attempts += 1;
}

export function getScrollBackAttempts(): number {
  return attempts;
}

/** Test helper. */
export function resetScrollBackAttempts(): void {
  attempts = 0;
}
