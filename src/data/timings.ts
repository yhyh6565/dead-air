// All game-state numbers. Source: docs/game-design.md v5 (Arc, Pressure 1, Pressure 2).
// Clock unit: minutes after 01:00. 225 = 04:45.
export const CLOCK_END_MIN = 225;
export const EXPOSURE_MAX = 5;
export const NOISE_EXPOSURE_MAX = 2;

export const ACT1_LETTERS = 5;
export const ACT1_END_MIN = 60; // 02:00; Act 1 clock advances only per finished letter
export const ACT1_MIN_PER_LETTER = ACT1_END_MIN / ACT1_LETTERS; // 12

// Acts 2-4: clock range (minutes after 01:00), real duration, bar length (0 = no bar).
export const ACTS = {
  2: { startMin: 60, endMin: 120, realMs: 230_000, barMs: 25_000 },
  3: { startMin: 120, endMin: 210, realMs: 190_000, barMs: 20_000 },
  4: { startMin: 210, endMin: CLOCK_END_MIN, realMs: 60_000, barMs: 0 },
} as const;

export const PULL_BACK_CUTOFF_MS = 3_000; // reject on slot allowed only while barLeft > this
export const NOISE_RED_MS = 1_500; // VU red for more than this adds exposure
export const NOISE_AMBER_LEAD_MS = 1_000; // amber warns this long before red
export const POINTER_RED_PX_PER_S = 1_200;
export const CLICKS_RED_PER_S = 5;

// Arrivals: a letter enters the inbox when the clock reaches its sent time (src/state/schedule.ts).
// Fairness: before every bar end a careful player must have had a real letter long enough to read it.
export const READ_MS = 6_000; // game-design.md v5: a letter takes 4-6 s to read with hover

// Audio (src/audio). Hard cap on master gain: nothing the engine does can exceed it (audio R12).
export const MASTER_MAX = 0.25;
export const AUDIO_DEAD_AIR_FADE_S = 0.05; // master to 0
export const AUDIO_DEAD_AIR_MS = 2_000; // silence length before the bed resumes
export const AUDIO_ENDING_FADE_S = 1.5;
export const AUDIO_DRONE_HZ = 55; // two sines: 55 Hz and 55 + AUDIO_DRONE_BEAT_HZ
export const AUDIO_DRONE_BEAT_HZ = 0.7;
export const AUDIO_DRONE_GAIN = 0.05; // per oscillator, before master
export const AUDIO_STATIC_MIN = 0.02; // static gain at --noise 0
export const AUDIO_STATIC_MAX = 0.12; // static gain at --noise 1 (cap)
export const AUDIO_STATIC_LOWPASS_HZ = 1_200;
export const AUDIO_ACT4_BED = 0.08; // bed level multiplier in Act 4 ("near silence")
export const AUDIO_CHIME_HZ = 880;
export const AUDIO_CHIME_GAIN = 0.5;
export const AUDIO_CHIME_DECAY_S = 0.4;
export const AUDIO_WRONG_DETUNE_CENTS = 40;
// Stings (Web Audio, no files). Gains are before master; the dead-air sting uses its own bus capped at MASTER_MAX.
export const STING_DEADAIR = { fromHz: 150, toHz: 38, detuneCents: 35, gain: 0.8, sec: 1 }; // low detuned drop
export const STING_WRONG = { hz: [220, 233, 311], gain: 0.12, sec: 1.4 }; // minor-second cluster plus tritone, under the chime
export const STING_4B = { hz: 73, gain: 0.5, attackS: 0.3, sec: 2.6, staticGain: 0.12, staticS: 0.7, staticHz: 1800 }; // distant tone, then a swell of static
export const STING_LOUD = { hz: 62, endHz: 40, gain: 0.9, gapS: 0.22, secondGain: 0.65, thumpS: 0.18 }; // double thump
export const AUDIO_SPEECH_RATE = 0.7;
export const AUDIO_SPEECH_VOLUME = 0.3;

// Live listener count shown on air: base + slow drift + 1 per exposure.
export const LISTENER_BASE = 1_284;

// v6 horror (docs/design-v6-horror.md).
// M1 colleague contamination: burst starts after a delay, runs over a span, then the account is deactivated.
export const CONTAM_DELAY_MS = 3_000;
export const CONTAM_SPAN_MS = 6_000;
export const CONTAM_GONE_MS = 1_500; // after the last burst line
// M2 hidden-line flood.
export const FLOOD_FIRST_MS = 2_500;
export const FLOOD_LATER_MS = 1_500;
export const FLOOD_HOLD_MS = 1_000;
export const FLOOD_REDUCED_HOLD_MS = 2_000;
export const FLOOD_GUARD_MS = 1_000; // release this long after fill + hold even if frames stop
export const FLOOD_MAX = 3;
// M3 broadcast delay.
export const ECHO_DELAY_MS = 7_000;
export const ECHO_MAX_EVENTS = 12;
export const ECHO_MAX_SPAN_MS = 4_000;
export const ECHO_MAX_PER_SHIFT = 3;
export const ECHO_PULSE_MS = 160;
export const ECHO_REDUCED_HOLD_MS = 1_000; // reduced motion: the highlight stays on this long after each replayed event
export const ECHO_CLICK = { hz: 1800, q: 1.2, gain: 0.3, sec: 0.05, drive: 4 }; // radio-filtered click, before master

// Scare pass: the shell and the sound.
export const AWAY_MIN_MS = 20_000; // hidden at least this long during the shift: a banner notes the absence on return
export const TITLE_BASE = 'Night Signal FM';
export const TITLE_AWAY = 'Studio B - still on air';
export const AUDIO_ROOM_GAIN = 0.035; // Act 1 room tone, before master: low-passed air, well under the bed
export const AUDIO_ROOM_LOWPASS_HZ = 320;
export const AUDIO_PRE4B_SILENCE_MS = 8_000; // all game audio muted for this long, ending when the 4B letter appears
export const DARK_4B_MS = 1_500; // the lit 4B window goes dark when the Address row is confirmed (once per shift)
export const ERA_CUT_MS = 400; // the 1974 fall is a hard cut to black, not the red bands
