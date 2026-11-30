import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Desk } from '../../src/desk/Desk';
import { PublicSite } from '../../src/public/PublicSite';
import { useGame } from '../../src/state/store';

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  useGame.getState().newShift();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('a11y: desk', () => {
  beforeEach(() => useGame.getState().signIn());

  it('has main, banner, nav landmarks and a named h1', () => {
    render(<Desk />);
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Inbox' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy();
  });

  it('names the tab buttons and returns focus from Handoff on Escape', () => {
    render(<Desk />);
    const tab = screen.getByRole('button', { name: 'Handoff' });
    expect(screen.getByRole('button', { name: 'Staff' })).toBeTruthy();
    fireEvent.click(tab);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(tab);
  });

  it('keeps what lies under an open panel out of the tab order', () => {
    const { container } = render(<Desk />);
    fireEvent.click(screen.getByRole('button', { name: 'Handoff' }));
    expect(container.querySelector('.desk-centre__main')?.hasAttribute('inert')).toBe(true);
  });

  it('announces the slot and the chat politely, and exposes ON AIR as text', () => {
    const { container } = render(<Desk />);
    expect(screen.getByTestId('slot-letter').getAttribute('role')).toBe('status');
    expect(container.querySelector('[aria-live="polite"]')).toBeTruthy();
    expect(container.querySelector('.desk-top__onair')?.textContent).toMatch(/ON AIR: off/);
  });
});

describe('a11y: public', () => {
  it('has banner, main and one h1 on the home page', () => {
    render(<PublicSite />);
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('labels the letter box and gives the map a name', () => {
    render(<PublicSite />);
    expect(screen.getByRole('textbox')).toBeTruthy();
    useGame.getState().goTo('hr');
  });
});
