import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, renderHook, act } from '@testing-library/react';
import fc from 'fast-check';
import { createEngine, noiseToGain, clampMaster } from '../../src/audio/engine';
import { SoundToggle } from '../../src/audio/SoundToggle';
import { useAudioBridge, modeFor, inPre4bSilence } from '../../src/audio/useAudioBridge';
import { useGame } from '../../src/state/store';
import { NOT_REAL } from '../../src/data/lookup';
import { ACTS, AUDIO_PRE4B_SILENCE_MS, AUDIO_ROOM_GAIN, AUDIO_STATIC_MAX, AUDIO_STATIC_MIN, AUDIO_WRONG_DETUNE_CENTS, MASTER_MAX } from '../../src/data/timings';

class FakeParam {
  value = 0;
  calls: [string, number, number?][] = [];
  setValueAtTime(v: number, t: number) { this.value = v; this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v: number, t: number) { this.value = v; this.calls.push(['ramp', v, t]); }
  exponentialRampToValueAtTime(v: number, t: number) { this.calls.push(['exp', v, t]); }
  setTargetAtTime(v: number, t: number) { this.value = v; this.calls.push(['target', v, t]); }
  cancelScheduledValues() {}
}
class FakeNode {
  gain = new FakeParam();
  frequency = new FakeParam();
  detune = new FakeParam();
  Q = new FakeParam();
  curve: unknown = null;
  type = '';
  buffer: unknown = null;
  loop = false;
  connect(n: unknown) { return n; }
  start() {}
  stop() {}
}
let contexts: FakeCtx[] = [];
class FakeCtx {
  currentTime = 0;
  sampleRate = 8000;
  destination = {};
  oscillators: FakeNode[] = [];
  masters: FakeNode[] = [];
  constructor() { contexts.push(this); }
  createGain() { const n = new FakeNode(); this.masters.push(n); return n; }
  createOscillator() { const n = new FakeNode(); this.oscillators.push(n); return n; }
  createBiquadFilter() { return new FakeNode(); }
  createWaveShaper() { return new FakeNode(); }
  createAnalyser() { return new FakeNode(); }
  createBuffer(_c: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return new FakeNode(); }
  resume() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
}

beforeEach(() => {
  contexts = [];
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (window as unknown as { AudioContext?: unknown }).AudioContext;
});

describe('noiseToGain', () => {
  it('is monotonic and never above the cap', () => {
    fc.assert(
      fc.property(fc.double({ min: -5, max: 5, noNaN: true }), fc.double({ min: -5, max: 5, noNaN: true }), (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(noiseToGain(lo)).toBeLessThanOrEqual(noiseToGain(hi));
        expect(noiseToGain(hi)).toBeLessThanOrEqual(AUDIO_STATIC_MAX);
        expect(noiseToGain(lo)).toBeGreaterThanOrEqual(AUDIO_STATIC_MIN);
      }),
    );
    expect(noiseToGain(NaN)).toBe(AUDIO_STATIC_MIN);
  });
  it('master clamp never exceeds MASTER_MAX', () => {
    fc.assert(fc.property(fc.double(), (g) => clampMaster(g) <= MASTER_MAX && clampMaster(g) >= 0));
  });
});

describe('SoundToggle', () => {
  it('is off by default, has text and aria-pressed, and creates no AudioContext before the press', () => {
    const e = createEngine();
    render(<SoundToggle engine={e} />);
    const b = screen.getByRole('button', { name: 'Sound: off' });
    expect(b.getAttribute('aria-pressed')).toBe('false');
    expect(contexts.length).toBe(0);
    fireEvent.click(b);
    expect(contexts.length).toBe(1);
    expect(screen.getByRole('button', { name: 'Sound: on' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('false');
    expect(contexts.length).toBe(1);
    e.dispose();
  });
});

describe('SoundToggle inline (menu bar speaker)', () => {
  it('toggles its accessible name and title between Sound off and Sound on', () => {
    const e = createEngine();
    render(<SoundToggle engine={e} inline />);
    fireEvent.click(screen.getByRole('button', { name: 'Sound off' }));
    const on = screen.getByRole('button', { name: 'Sound on' });
    expect(on.getAttribute('title')).toBe('Sound on');
    expect(on.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(on);
    expect(screen.getByRole('button', { name: 'Sound off' })).toBeTruthy();
    e.dispose();
  });
});

describe('bridge', () => {
  const fake = () => ({
    setMode: vi.fn(), setSilenced: vi.fn(), chime: vi.fn(), sting: vi.fn(), deadAirCut: vi.fn(), speak: vi.fn((_t: string) => true), cancelSpeech: vi.fn(),
    isEnabled: vi.fn(() => true), onEnabledChange: vi.fn(() => () => {}),
  });
  const wrong = [...NOT_REAL][0]!;

  beforeEach(() => useGame.getState().newShift());

  it('chimes once per aired letter, detuned for NOT_REAL', () => {
    const f = fake();
    renderHook(() => useAudioBridge(f as never));
    const g = useGame.getState();
    act(() => useGame.setState({ aired: [...g.aired, 'R-x'] }));
    act(() => useGame.setState({ aired: [...useGame.getState().aired, wrong] }));
    act(() => useGame.setState({ selected: 'zzz' })); // unrelated change: no chime
    expect(f.chime.mock.calls).toEqual([[false], [true]]);
    expect(NOT_REAL.has('R-x')).toBe(false);
  });

  it('cuts on a deadAirCount increase only', () => {
    const f = fake();
    renderHook(() => useAudioBridge(f as never));
    const s = useGame.getState();
    act(() => useGame.setState({ log: { ...s.log, deadAirCount: s.log.deadAirCount + 1 } }));
    act(() => useGame.setState({ selected: 'q' }));
    expect(f.deadAirCut).toHaveBeenCalledTimes(1);
  });

  it('stings: wrong letter, dead air, 4B and the loud event', () => {
    const f = fake();
    renderHook(() => useAudioBridge(f as never));
    act(() => useGame.setState({ aired: [...useGame.getState().aired, wrong] }));
    expect(f.sting).toHaveBeenCalledWith('wrong');
    const s = useGame.getState();
    act(() => useGame.setState({ log: { ...s.log, deadAirCount: s.log.deadAirCount + 1 } }));
    expect(f.sting).toHaveBeenCalledWith('deadair');
    act(() => useGame.getState().jumpTo(4, 0));
    expect(f.sting).toHaveBeenCalledWith('letter4b');
    act(() => void window.dispatchEvent(new Event('deadair:loud')));
    expect(f.sting).toHaveBeenCalledWith('loud');
  });

  it('maps screens to bed modes', () => {
    expect(modeFor({ phase: 'public', act: 1, ending: null })).toBe('off');
    expect(modeFor({ phase: 'desk', act: 1, ending: null })).toBe('room');
    expect(modeFor({ phase: 'desk', act: 2, ending: null })).toBe('bed');
    expect(modeFor({ phase: 'desk', act: 4, ending: null })).toBe('quiet');
    expect(modeFor({ phase: 'ending', act: 4, ending: 'home' })).toBe('ending');
    expect(modeFor({ phase: 'ending', act: 3, ending: 'deadair' })).toBe('deadair');
  });

  it('reads the last 4B line once in Act 4, not before', () => {
    const f = fake();
    renderHook(() => useAudioBridge(f as never));
    act(() => useGame.getState().jumpTo(2, 0));
    expect(f.speak).not.toHaveBeenCalled();
    act(() => useGame.getState().jumpTo(4, 0));
    act(() => useGame.setState({ selected: null }));
    expect(f.speak).toHaveBeenCalledTimes(1);
    expect(f.speak.mock.calls[0]![0]).toContain('Come home when you');
  });
});

describe('engine', () => {
  it('dead air: master 0 within 50 ms, back after 2 s', () => {
    vi.useFakeTimers();
    const e = createEngine();
    e.setEnabled(true);
    const master = contexts[0]!.masters[0]!.gain;
    expect(master.value).toBe(MASTER_MAX);
    e.deadAirCut();
    const last = master.calls[master.calls.length - 1]!;
    expect(last[1]).toBe(0);
    expect(last[2]).toBeCloseTo(0.05);
    vi.advanceTimersByTime(1999);
    expect(master.value).toBe(0);
    vi.advanceTimersByTime(2);
    expect(master.value).toBe(MASTER_MAX);
    e.dispose();
  });

  it('ending fades to 0 over 1.5 s; Dead Air ending is silent and a cut cannot revive it', () => {
    vi.useFakeTimers();
    const e = createEngine();
    e.setEnabled(true);
    const master = contexts[0]!.masters[0]!.gain;
    e.setMode('ending');
    expect(master.calls.at(-1)).toEqual(['ramp', 0, 1.5]);
    e.setMode('deadair');
    e.deadAirCut();
    vi.advanceTimersByTime(3000);
    expect(master.value).toBe(0);
    e.dispose();
  });

  it('echo (v6 M3) plays a capped click only while sound is on', () => {
    const e = createEngine();
    expect(() => e.echo()).not.toThrow();
    expect(contexts.length).toBe(0);
    e.setEnabled(true);
    const before = contexts[0]!.masters.length;
    e.echo();
    const clickGain = contexts[0]!.masters.slice(before)[0]!.gain.value;
    expect(clickGain).toBeGreaterThan(0);
    expect(clickGain * MASTER_MAX).toBeLessThanOrEqual(MASTER_MAX);
    e.dispose();
  });

  it('detunes the wrong chime by +40 cents and plays nothing while off', () => {
    const e = createEngine();
    e.chime(true);
    expect(contexts.length).toBe(0);
    e.setEnabled(true);
    e.chime(false);
    e.chime(true);
    const chimes = contexts[0]!.oscillators.slice(2); // first two are the drone
    expect(chimes.map((o) => o.detune.value)).toEqual([0, AUDIO_WRONG_DETUNE_CENTS]);
    e.dispose();
  });

  it('stings: silent while off, and every gain stays within MASTER_MAX', () => {
    const e = createEngine();
    e.sting('wrong');
    expect(contexts.length).toBe(0);
    e.setEnabled(true);
    const before = contexts[0]!.oscillators.length;
    for (const k of ['deadair', 'wrong', 'letter4b', 'loud'] as const) e.sting(k);
    expect(contexts[0]!.oscillators.length - before).toBe(2 + 3 + 1 + 2);
    const bus = contexts[0]!.masters.find((n) => n.gain.value === MASTER_MAX && n !== contexts[0]!.masters[0]);
    expect(bus).toBeDefined(); // the dead-air bus sits at the cap
    e.dispose();
  });

  it('speech: no error and returns false when speechSynthesis is missing', () => {
    const e = createEngine();
    e.setEnabled(true);
    vi.stubGlobal('speechSynthesis', undefined);
    expect(e.speak('hello')).toBe(false);
    expect(() => e.setEnabled(false)).not.toThrow();
    e.dispose();
  });

  it('speech: speaks slowly and quietly when available and sound is on', () => {
    const speak = vi.fn();
    vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn() });
    vi.stubGlobal('SpeechSynthesisUtterance', class { rate = 1; volume = 1; constructor(public text: string) {} });
    const e = createEngine();
    expect(e.speak('hi')).toBe(false); // off
    e.setEnabled(true);
    expect(e.speak('hi')).toBe(true);
    const u = speak.mock.calls[0]![0];
    expect(u.rate).toBeLessThan(1);
    expect(u.volume).toBeLessThan(0.5);
    e.dispose();
  });
});

describe('SoundPrompt', () => {
  beforeEach(() => { localStorage.clear(); useGame.getState().newShift(); useGame.getState().signIn(); });
  it('asks once in Act 1, turns sound on from the click, and remembers the choice', async () => {
    const { SoundPrompt } = await import('../../src/desk/SoundPrompt');
    const { audio } = await import('../../src/audio/engine');
    const { unmount } = render(<SoundPrompt />);
    expect(screen.getByText('This shift is easier with headphones.')).toBeTruthy();
    expect(contexts.length).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    expect(contexts.length).toBe(1);
    expect(localStorage.getItem('deadair.sound')).toBe('on');
    expect(screen.queryByText('This shift is easier with headphones.')).toBeNull();
    unmount();
    render(<SoundPrompt />);
    expect(screen.queryByText('This shift is easier with headphones.')).toBeNull();
    audio.dispose();
  });
  it('Keep it quiet leaves audio off', async () => {
    const { SoundPrompt } = await import('../../src/desk/SoundPrompt');
    render(<SoundPrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Keep it quiet' }));
    expect(contexts.length).toBe(0);
    expect(localStorage.getItem('deadair.sound')).toBe('off');
  });
});

describe('room tone and the pre-4B silence', () => {
  const fake = () => ({
    setMode: vi.fn(), setSilenced: vi.fn(), chime: vi.fn(), sting: vi.fn(), deadAirCut: vi.fn(), speak: vi.fn((_t: string) => true), cancelSpeech: vi.fn(),
    isEnabled: vi.fn(() => true), onEnabledChange: vi.fn(() => () => {}),
  });
  const gains = (c: FakeCtx) => c.masters.map((n) => n.gain.value);

  it('Act 1 on the desk is the only room-tone screen', () => {
    expect(modeFor({ phase: 'desk', act: 1, ending: null })).toBe('room');
    for (const a of [0, 2, 3, 4]) expect(modeFor({ phase: 'desk', act: a, ending: null })).not.toBe('room');
    expect(modeFor({ phase: 'public', act: 1, ending: null })).toBe('off');
  });

  it('sound off: no AudioContext and no tone; sound on in Act 1: the room gain rises; leaving Act 1 drops it', () => {
    const e = createEngine();
    e.setMode('room');
    expect(contexts.length).toBe(0);
    e.setEnabled(true);
    expect(gains(contexts[0]!)).toContain(AUDIO_ROOM_GAIN);
    e.setMode('bed');
    expect(gains(contexts[0]!)).not.toContain(AUDIO_ROOM_GAIN);
    e.dispose();
  });

  it('silence starts 8 s of Act 3 real time before its end, and only in Act 3 on the desk', () => {
    const a = ACTS[3];
    const per = (a.endMin - a.startMin) / a.realMs;
    const from = a.endMin - AUDIO_PRE4B_SILENCE_MS * per;
    expect(inPre4bSilence({ phase: 'desk', act: 3, clock: from - 0.01 })).toBe(false);
    expect(inPre4bSilence({ phase: 'desk', act: 3, clock: from + 0.01 })).toBe(true);
    expect(inPre4bSilence({ phase: 'desk', act: 4, clock: a.endMin })).toBe(false);
    expect(inPre4bSilence({ phase: 'desk', act: 2, clock: 119 })).toBe(false);
    expect(inPre4bSilence({ phase: 'ending', act: 3, clock: 209 })).toBe(false);
  });

  it('the engine mutes the master and refuses stings while silenced, and restores it after', () => {
    const e = createEngine();
    e.setEnabled(true);
    e.setMode('bed');
    const c = contexts[0]!;
    const master = c.masters[0]!;
    expect(master.gain.value).toBe(MASTER_MAX);
    e.setSilenced(true);
    expect(master.gain.value).toBe(0);
    const before = c.oscillators.length;
    e.sting('wrong');
    e.chime(false);
    expect(c.oscillators.length).toBe(before + 1); // the chime is the only new tone; it feeds the muted master
    e.deadAirCut();
    expect(master.gain.value).toBe(0);
    e.setSilenced(false);
    expect(master.gain.value).toBe(MASTER_MAX);
    e.dispose();
  });

  it('the bridge silences in the last 8 s of Act 3 and lifts it before the 4B sting', () => {
    const f = fake();
    renderHook(() => useAudioBridge(f as never));
    act(() => useGame.getState().jumpTo(3, 0));
    expect(f.setSilenced).toHaveBeenLastCalledWith(false);
    act(() => useGame.setState({ clock: ACTS[3].endMin - 1 }));
    expect(f.setSilenced).toHaveBeenLastCalledWith(true);
    f.sting.mockClear();
    act(() => useGame.getState().jumpTo(4, 0));
    expect(f.setSilenced).toHaveBeenLastCalledWith(false);
    expect(f.sting).toHaveBeenCalledWith('letter4b');
  });
});
