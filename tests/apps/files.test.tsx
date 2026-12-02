import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FilesApp } from '../../src/apps/FilesApp';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';
import type { NoteId } from '../../src/state/desktopTypes';

const d = () => useDesktop.getState();
const deliver = (...ids: NoteId[]) => act(() => ids.forEach((i) => d().deliverNote(i, { silent: true })));

beforeEach(() => { useGame.getState().newShift(); useGame.getState().signIn(); d().resetAll(); });
afterEach(cleanup);

describe('Files', () => {
  it('shows the empty states', () => {
    render(<FilesApp />);
    expect(screen.getByText('No files.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Trash' }));
    expect(screen.getByText('Empty.')).toBeTruthy();
  });

  it('lists downloads with where from and when added, and nd04 in Trash', () => {
    deliver('nd02', 'nd03', 'nd04', 'nd07');
    render(<FilesApp />);
    for (const f of ['handoff-ND-02.txt', 'handoff-ND-03.txt', 'handoff-ND-07.txt']) expect(screen.getByRole('button', { name: f })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'handoff-ND-04.txt' })).toBeNull();
    expect(screen.getAllByText('This computer')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Trash' }));
    expect(screen.getByRole('button', { name: 'handoff-ND-04.txt' })).toBeTruthy();
  });

  it("R.'s file lands in Downloads once opened, moves to Trash with 0 KB on the third close", () => {
    deliver('nd06');
    render(<FilesApp />);
    expect(screen.getByText('No files.')).toBeTruthy(); // still only in Chat
    for (let i = 0; i < 3; i++) {
      act(() => { d().openNote('nd06', 1000 * (i + 1)); });
      if (i === 0) expect(screen.getByRole('button', { name: 'handoff-notes.txt' })).toBeTruthy();
      act(() => { d().closeWindow('notes', 0); });
    }
    expect(d().handoff.gone).toBe(true);
    expect(screen.getByText('No files.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Trash' }));
    expect(screen.getByRole('button', { name: 'handoff-notes.txt' })).toBeTruthy();
    expect(screen.getByText('0 KB')).toBeTruthy();
  });

  it('a row opens the note; another file is refused while the handoff page is shown', () => {
    deliver('nd06', 'nd02');
    act(() => { d().openNote('nd06', 1000); });
    render(<FilesApp />);
    fireEvent.click(screen.getByRole('button', { name: 'handoff-ND-02.txt' }));
    expect(d().noteOpen).toBe('nd06');
    expect(d().refused?.id).toBe('notes');
    act(() => { d().closeWindow('notes', 0); });
    fireEvent.click(screen.getByRole('button', { name: 'handoff-ND-02.txt' }));
    expect(d().noteOpen).toBe('nd02');
  });
});
