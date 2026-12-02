import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NotesApp } from '../../src/apps/NotesApp';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';
import { NOTE_BY_ID } from '../../src/data/notes';

const d = () => useDesktop.getState();
const rules = (c: HTMLElement) => [...c.querySelectorAll('[data-rule]')].map((e) => e.getAttribute('data-rule'));

beforeEach(() => {
  useGame.getState().newShift();
  useGame.getState().signIn();
  d().resetAll();
  d().deliverNote('nd06', { silent: true });
});
afterEach(cleanup);

describe('Notes', () => {
  it('reads "No file." with nothing open', () => {
    render(<NotesApp />);
    expect(screen.getByText('No file.')).toBeTruthy();
  });

  it('loses R7, then R4, on reopen; R8 and R9 stay; the third close deletes it', () => {
    const { container } = render(<NotesApp />);
    const seen: (string | null)[][] = [];
    for (let i = 1; i <= 3; i++) {
      act(() => { d().openNote('nd06', i * 1000); });
      seen.push(rules(container));
      act(() => { d().closeWindow('notes', 0); });
    }
    expect(seen[0]).toContain('R7');
    expect(seen[1]).not.toContain('R7');
    expect(seen[1]).toContain('R4');
    expect(seen[2]).not.toContain('R4');
    expect(seen[2]).toEqual(expect.arrayContaining(['R8', 'R9']));
    expect(d().handoff.gone).toBe(true);
    // The Trash copy opens as an empty page.
    act(() => { d().openNote('nd06', 9000); });
    expect(rules(container)).toEqual([]);
    expect(d().handoff.opens).toBe(3);
  });

  it('a second press while the handoff page is shown does not count', () => {
    render(<NotesApp />);
    act(() => { d().openNote('nd06', 1000); });
    act(() => { d().openNote('nd06', 5000); });
    expect(d().handoff.opens).toBe(1);
  });

  it('refuses another file while the handoff page is shown, and loses no rule', () => {
    const { container } = render(<NotesApp />);
    act(() => { d().deliverNote('nd02', { silent: true }); d().openNote('nd06', 1000); });
    act(() => { expect(d().openNote('nd02', 5000)).toBe(false); });
    expect(d().refused?.id).toBe('notes');
    expect(rules(container)).toContain('R7');
  });

  it('shows a rule comment only on focus, and the last comment', () => {
    const { container } = render(<NotesApp />);
    act(() => { d().openNote('nd06', 1000); });
    expect(screen.queryByText(/Slow hands/)).toBeNull();
    fireEvent.focus(container.querySelector('[data-rule="R5"]')!);
    expect(screen.getByText(/Slow hands/)).toBeTruthy();
    expect(screen.getByText("You're doing fine.")).toBeTruthy();
  });

  it('shows another note with its file name and when it last changed', () => {
    const saved = NOTE_BY_ID.nd03.lines;
    NOTE_BY_ID.nd03.lines = [{ id: 't-1', text: 'Plain line.' }, { id: 't-2', text: 'Surface line.', hidden: 'Hidden line.' }];
    try {
      act(() => { d().deliverNote('nd03', { silent: true }); d().openNote('nd03', 1000); });
      const { container } = render(<NotesApp />);
      expect(screen.getByText(NOTE_BY_ID.nd03.file)).toBeTruthy();
      expect(screen.getByText('Plain line.')).toBeTruthy();
      expect(container.querySelector('[data-effect-id="t-2"]')).toBeTruthy(); // the hidden line sits under the spotlight
      expect(screen.getByText(`Last changed ${NOTE_BY_ID.nd03.changed}`)).toBeTruthy();
    } finally {
      NOTE_BY_ID.nd03.lines = saved;
    }
  });
});
