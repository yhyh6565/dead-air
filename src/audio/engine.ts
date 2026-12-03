// Web Audio engine. Everything is generated in code; no files. One AudioContext, created on the first setEnabled(true).
import {
  AUDIO_ACT4_BED,
  AUDIO_CHIME_DECAY_S,
  AUDIO_CHIME_GAIN,
  AUDIO_CHIME_HZ,
  AUDIO_DEAD_AIR_FADE_S,
  AUDIO_DEAD_AIR_MS,
  AUDIO_DRONE_BEAT_HZ,
  AUDIO_DRONE_GAIN,
  AUDIO_DRONE_HZ,
  AUDIO_ROOM_GAIN,
  AUDIO_ROOM_LOWPASS_HZ,
  AUDIO_ENDING_FADE_S,
  AUDIO_SPEECH_RATE,
  AUDIO_SPEECH_VOLUME,
  AUDIO_STATIC_LOWPASS_HZ,
  AUDIO_STATIC_MAX,
  AUDIO_STATIC_MIN,
  AUDIO_WRONG_DETUNE_CENTS,
  ECHO_CLICK,
  MASTER_MAX,
  STING_4B,
  STING_DEADAIR,
  STING_LOUD,
  STING_WRONG,
} from '../data/timings';

/** Public site Listen live: carrier hiss (band-passed noise, well under the bed) and the slow replay of desk-noise clicks. */
const LIVE_HISS = { hz: 3200, q: 0.7, gain: 0.05, replayMs: 6000, clickGapMs: 220, maxClicks: 3 };

/** What the bed should be doing. 'ending' fades out; 'deadair' (the Dead Air ending) goes silent and stays silent. */
export type StingKind = 'deadair' | 'wrong' | 'letter4b' | 'loud';

/** 'room' is Act 1: the room tone only, no bed. */
export type AudioMode = 'off' | 'room' | 'bed' | 'quiet' | 'ending' | 'deadair';

/** Static loudness for a --noise value. Monotonic, clamped to [AUDIO_STATIC_MIN, AUDIO_STATIC_MAX]; NaN counts as 0. */
export function noiseToGain(noise: number): number {
  const n = Number.isFinite(noise) ? Math.min(1, Math.max(0, noise)) : 0;
  return AUDIO_STATIC_MIN + (AUDIO_STATIC_MAX - AUDIO_STATIC_MIN) * n;
}

/** Bed level multiplier per mode. */
export const bedLevel = (mode: AudioMode): number => (mode === 'bed' ? 1 : mode === 'quiet' ? AUDIO_ACT4_BED : 0);

/** Any gain asked of the master is clamped to [0, MASTER_MAX]. */
export const clampMaster = (g: number): number => (Number.isFinite(g) ? Math.min(MASTER_MAX, Math.max(0, g)) : 0);

const readNoise = (): number => {
  if (typeof document === 'undefined') return 0;
  return parseFloat(document.documentElement.style.getPropertyValue('--noise')) || 0;
};

export function createEngine() {
  let ctx: AudioContext | null = null;
  let master: GainNode;
  let stingBus: GainNode; // dead-air sting only: it must be heard while master is cut
  let bed: GainNode;
  let room: GainNode; // Act 1 room tone
  let staticGain: GainNode;
  let analyser: AnalyserNode;
  let enabled = false;
  let silenced = false; // the pre-4B silence: every game sound is muted
  let mode: AudioMode = 'off';
  let cutTimer: ReturnType<typeof setTimeout> | null = null;
  let liveHiss: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  let liveTimer: ReturnType<typeof setInterval> | null = null;
  let frame = 0;
  const listeners = new Set<() => void>();

  const now = () => ctx!.currentTime;
  const ramp = (p: AudioParam, to: number, sec: number) => {
    p.cancelScheduledValues(now());
    p.setValueAtTime(p.value, now());
    p.linearRampToValueAtTime(to, now() + sec);
  };

  /** Where the master should sit right now (ignoring a dead-air cut in progress). */
  const masterTarget = () => (enabled && !silenced && mode !== 'ending' && mode !== 'deadair' ? MASTER_MAX : 0);

  const build = (c: AudioContext) => {
    master = c.createGain();
    master.gain.value = 0;
    analyser = c.createAnalyser();
    master.connect(analyser);
    master.connect(c.destination);

    stingBus = c.createGain();
    stingBus.gain.value = MASTER_MAX;
    stingBus.connect(c.destination);

    bed = c.createGain();
    bed.gain.value = 0;
    bed.connect(master);

    for (const hz of [AUDIO_DRONE_HZ, AUDIO_DRONE_HZ + AUDIO_DRONE_BEAT_HZ]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz;
      const g = c.createGain();
      g.gain.value = AUDIO_DRONE_GAIN;
      o.connect(g).connect(bed);
      o.start();
    }

    // Two seconds of looping white noise.
    const buf = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * 2)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = AUDIO_STATIC_LOWPASS_HZ;
    staticGain = c.createGain();
    staticGain.gain.value = AUDIO_STATIC_MIN;
    src.connect(lp).connect(staticGain).connect(bed);
    src.start();

    // Room tone: the same noise, low-passed far down (air and a low hum, no oscillator). Its own gain, so it never rides the bed.
    room = c.createGain();
    room.gain.value = 0;
    room.connect(master);
    const rsrc = c.createBufferSource();
    rsrc.buffer = buf;
    rsrc.loop = true;
    const rlp = c.createBiquadFilter();
    rlp.type = 'lowpass';
    rlp.frequency.value = AUDIO_ROOM_LOWPASS_HZ;
    rsrc.connect(rlp).connect(room);
    rsrc.start();
  };

  const loop = () => {
    frame = requestAnimationFrame(loop);
    if (!ctx || bedLevel(mode) === 0) return;
    staticGain.gain.setTargetAtTime(noiseToGain(readNoise()), now(), 0.08);
  };

  const applyMode = () => {
    if (!ctx) return;
    const fast = mode === 'deadair';
    const sec = mode === 'ending' ? AUDIO_ENDING_FADE_S : fast ? AUDIO_DEAD_AIR_FADE_S : 0.4;
    ramp(bed.gain, bedLevel(mode), mode === 'quiet' ? 2 : sec);
    ramp(room.gain, mode === 'room' ? AUDIO_ROOM_GAIN : 0, mode === 'room' ? 2 : sec);
    if (mode === 'ending' || mode === 'deadair') clearCut();
    // Not while a dead-air cut is running: the cut's own timer restores the master.
    if (!cutTimer) ramp(master.gain, clampMaster(masterTarget()), mode === 'ending' || fast ? sec : 0.1);
  };

  const clearCut = () => {
    if (cutTimer) clearTimeout(cutTimer);
    cutTimer = null;
  };

  const emit = () => listeners.forEach((f) => f());

  const playEcho = () => {
    if (!ctx || !enabled || mode === 'ending' || mode === 'deadair') return;
    const e = ECHO_CLICK;
    const t = now();
    const n = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * e.sec)), ctx.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = n;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = e.hz;
    bp.Q.value = e.q;
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / 255) * 2 - 1) * e.drive);
    shaper.curve = curve;
    const g = ctx.createGain();
    g.gain.value = e.gain;
    src.connect(bp).connect(shaper).connect(g).connect(master);
    src.start(t);
  };

  /** Stop the live programme: hiss out, replay timer off. Safe to call at any time. */
  const endLive = (): boolean => {
    if (liveTimer) clearInterval(liveTimer);
    liveTimer = null;
    if (!liveHiss) return false;
    const h = liveHiss;
    liveHiss = null;
    try {
      h.gain.gain.setTargetAtTime(0, now(), 0.05);
      h.src.stop(now() + 0.4);
    } catch {
      /* context already closed */
    }
    return true;
  };

  return {
    isEnabled: () => enabled,
    /** True once an AudioContext exists (it never exists before the first toggle-on). */
    hasContext: () => ctx !== null,
    getAnalyser: () => analyser ?? null,
    onEnabledChange(f: () => void) {
      listeners.add(f);
      return () => void listeners.delete(f);
    },

    /** Call from a user gesture. Creates the context on the first true. Does nothing if Web Audio is missing. */
    setEnabled(on: boolean) {
      if (on === enabled) return;
      if (on) {
        if (!ctx) {
          const Ctor = typeof window !== 'undefined' ? window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : undefined;
          if (!Ctor) return;
          ctx = new Ctor();
          build(ctx);
          frame = requestAnimationFrame(loop);
        }
        enabled = true;
        void ctx.resume?.();
        applyMode();
      } else {
        enabled = false;
        clearCut();
        endLive();
        if (ctx) {
          ramp(master.gain, 0, 0.05);
          if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
        }
      }
      emit();
    },

    setMode(m: AudioMode) {
      if (m === mode) return;
      mode = m;
      if (m === 'ending' || m === 'deadair') {
        if (endLive()) emit();
      }
      applyMode();
    },

    /** The public site's Listen live: a quiet carrier hiss, and `replays` desk-noise clicks echoed on a slow loop. False (nothing starts) while sound is off. */
    listenLive(replays = 0): boolean {
      if (!ctx || !enabled || mode === 'ending' || mode === 'deadair') return false;
      if (liveHiss) return true;
      const n = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * 2)), ctx.sampleRate);
      const d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = n;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = LIVE_HISS.hz;
      bp.Q.value = LIVE_HISS.q;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now());
      gain.gain.linearRampToValueAtTime(LIVE_HISS.gain, now() + 0.4);
      src.connect(bp).connect(gain).connect(master);
      src.start();
      liveHiss = { src, gain };
      if (replays > 0) {
        const clicks = Math.min(replays, LIVE_HISS.maxClicks);
        liveTimer = setInterval(() => {
          for (let i = 0; i < clicks; i++) setTimeout(() => playEcho(), i * LIVE_HISS.clickGapMs);
        }, LIVE_HISS.replayMs);
      }
      emit();
      return true;
    },
    stopLive() {
      if (endLive()) emit();
    },
    isLive: () => liveHiss !== null,

    /** Short on-air chime. Wrong letters are detuned +40 cents. No-op while sound is off. */
    chime(detuned: boolean) {
      if (!ctx || !enabled) return;
      const t = now();
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = AUDIO_CHIME_HZ;
      if (detuned) o.detune.value = AUDIO_WRONG_DETUNE_CENTS;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(AUDIO_CHIME_GAIN, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + AUDIO_CHIME_DECAY_S);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + AUDIO_CHIME_DECAY_S + 0.05);
    },

    /** The pre-4B silence: all game audio muted (master to 0 and the sting bus refused) until called with false. */
    setSilenced(on: boolean) {
      if (on === silenced) return;
      silenced = on;
      if (on) {
        clearCut();
        if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
      }
      if (ctx && enabled) ramp(master.gain, clampMaster(masterTarget()), on ? AUDIO_DEAD_AIR_FADE_S : 0.1);
    },
    isSilenced: () => silenced,

    /** Short synthesized stings. No-op while sound is off or an ending is playing. All peaks stay under MASTER_MAX. */
    sting(kind: StingKind) {
      if (!ctx || !enabled || silenced || mode === 'ending' || mode === 'deadair') return;
      const t = now();
      // One enveloped oscillator: fast attack, exponential decay, optional pitch glide.
      const tone = (to: AudioNode, hz: number, gain: number, at: number, attack: number, sec: number, endHz = hz, detune = 0) => {
        const o = ctx!.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, at);
        if (endHz !== hz) o.frequency.exponentialRampToValueAtTime(endHz, at + sec);
        o.detune.value = detune;
        const g = ctx!.createGain();
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(gain, at + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, at + sec);
        o.connect(g).connect(to);
        o.start(at);
        o.stop(at + sec + 0.05);
      };
      if (kind === 'deadair') {
        const s = STING_DEADAIR;
        tone(stingBus, s.fromHz, s.gain, t, 0.02, s.sec, s.toHz);
        tone(stingBus, s.fromHz, s.gain, t, 0.02, s.sec, s.toHz, s.detuneCents);
      } else if (kind === 'wrong') {
        const s = STING_WRONG;
        for (const hz of s.hz) tone(master, hz, s.gain, t, 0.03, s.sec);
      } else if (kind === 'letter4b') {
        const s = STING_4B;
        tone(master, s.hz, s.gain, t, s.attackS, s.sec);
        const n = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * s.staticS)), ctx.sampleRate);
        const d = n.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = n;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = s.staticHz;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(s.staticGain, t + s.staticS / 2);
        g.gain.linearRampToValueAtTime(0.0001, t + s.staticS);
        src.connect(bp).connect(g).connect(master);
        src.start(t);
      } else {
        const s = STING_LOUD;
        tone(master, s.hz, s.gain, t, 0.01, s.thumpS, s.endHz);
        tone(master, s.hz, s.secondGain, t + s.gapS, 0.01, s.thumpS, s.endHz);
      }
    },

    /** v6 M3: one replayed desk click, heard on air: a noise burst through a radio bandpass and a soft clip. No-op while sound is off. */
    echo: playEcho,

    /** Dead air: master to 0 in 50 ms, back after 2 s (unless an ending started meanwhile). */
    deadAirCut() {
      if (!ctx || !enabled || silenced || mode === 'ending' || mode === 'deadair') return;
      clearCut();
      ramp(master.gain, 0, AUDIO_DEAD_AIR_FADE_S);
      cutTimer = setTimeout(() => {
        cutTimer = null;
        if (ctx && enabled) ramp(master.gain, clampMaster(masterTarget()), 0.2);
      }, AUDIO_DEAD_AIR_MS);
    },

    /** Read one line slowly and quietly. Returns false (and does nothing) if sound is off or speechSynthesis is missing. */
    speak(text: string): boolean {
      if (!enabled || silenced || typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = AUDIO_SPEECH_RATE;
        u.volume = AUDIO_SPEECH_VOLUME;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
        return true;
      } catch {
        return false;
      }
    },
    cancelSpeech() {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    },

    /** Tests and teardown. */
    dispose() {
      clearCut();
      cancelAnimationFrame(frame);
      void ctx?.close?.();
      ctx = null;
      enabled = false;
      mode = 'off';
      silenced = false;
      liveHiss = null;
      if (liveTimer) clearInterval(liveTimer);
      liveTimer = null;
    },
  };
}

export type AudioEngine = ReturnType<typeof createEngine>;

/** The game's one engine. */
export const audio: AudioEngine = createEngine();
export const setEnabled = (on: boolean) => audio.setEnabled(on);
export const isEnabled = () => audio.isEnabled();
