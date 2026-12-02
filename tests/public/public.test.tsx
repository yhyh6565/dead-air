import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { BrowserApp } from '../../src/apps/BrowserApp';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';
import { PERSONA_FIELDS } from '../../src/data/persona';
import { SITE } from '../../src/data/site';

beforeEach(() => { useGame.getState().newShift(); useDesktop.getState().resetAll(); });
afterEach(cleanup);

const confirmBtn = (label: string) =>
  screen.getByRole('button', { name: new RegExp(`${SITE.hrConfirmLabel}.*${label}`) });
const cont = () => screen.getByRole('button', { name: SITE.hrContinueLabel }) as HTMLButtonElement;
const toHr = () => { useGame.getState().goTo('hr'); useDesktop.getState().setPage('hr'); };

describe('station site in the Browser', () => {
  it('letter form shows thanks; the Staff link opens the HR portal', () => {
    render(<BrowserApp />);
    fireEvent.click(screen.getByRole('button', { name: SITE.sendLetterTitle }));
    fireEvent.change(screen.getByLabelText(SITE.sendLetterLabel), { target: { value: 'hi' } });
    fireEvent.click(screen.getByRole('button', { name: SITE.sendLetterSubmit }));
    expect(screen.getByRole('status').textContent).toBe(SITE.sendLetterThanks);
    fireEvent.click(screen.getByRole('button', { name: SITE.navHome }));
    fireEvent.click(screen.getByRole('button', { name: SITE.staffLinkLabel }));
    expect(useGame.getState().phase).toBe('hr');
    expect(useDesktop.getState().page).toBe('hr');
  });

  it('Continue is disabled until every field is confirmed', () => {
    toHr();
    render(<BrowserApp />);
    expect(cont().disabled).toBe(true);
    PERSONA_FIELDS.forEach((f, i) => {
      fireEvent.click(confirmBtn(f.label));
      expect(cont().disabled).toBe(i < PERSONA_FIELDS.length - 1);
    });
  });

  it('rejects a name of 0 or 21 characters, accepts 20 and trims', () => {
    toHr();
    render(<BrowserApp />);
    const input = screen.getByLabelText('Preferred name') as HTMLInputElement;
    const label = 'Preferred name';
    for (const bad of ['', '   ', 'x'.repeat(21)]) {
      fireEvent.change(input, { target: { value: bad } });
      fireEvent.click(confirmBtn(label));
      expect(screen.getByRole('alert').textContent).toBe(SITE.hrInvalid);
      expect(within(screen.getByRole('button', { name: new RegExp(label) })).queryByText(SITE.hrConfirmedLabel)).toBeNull();
    }
    fireEvent.change(input, { target: { value: `  ${'x'.repeat(20)} ` } });
    fireEvent.click(confirmBtn(label));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('Continue stores the persona and Sign in starts the desk at act 1', () => {
    toHr();
    render(<BrowserApp />);
    fireEvent.change(screen.getByLabelText('Preferred name'), { target: { value: ' Robin ' } });
    PERSONA_FIELDS.forEach((f) => fireEvent.click(confirmBtn(f.label)));
    fireEvent.click(cont());
    expect(useGame.getState().phase).toBe('signin');
    expect(useGame.getState().persona.name).toBe('Robin');
    expect(useDesktop.getState().page).toBe('signin');
    expect((screen.getByLabelText(SITE.signInCodeLabel) as HTMLInputElement).value).toBe('ND-07');
    fireEvent.click(screen.getByRole('button', { name: SITE.signInButton }));
    expect(useGame.getState().phase).toBe('desk');
    expect(useGame.getState().act).toBe(1);
  });
});
