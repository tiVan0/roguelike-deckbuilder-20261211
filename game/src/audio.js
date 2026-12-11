// Tiny procedural sounds: a few WebAudio blips, no audio files at all.
// The context is created on the first user gesture (browsers demand that);
// before that every call is a silent no-op.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type, vol, when = 0) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

export const sfx = {
  playCard() { blip(520, 0.09, 'triangle', 0.12); blip(780, 0.07, 'triangle', 0.08, 0.05); },
  hit() { blip(180, 0.12, 'sawtooth', 0.14); blip(90, 0.14, 'square', 0.1, 0.02); },
  blocked() { blip(300, 0.08, 'square', 0.08); },
  draw() { blip(660, 0.05, 'sine', 0.06); },
  heal() { blip(440, 0.12, 'sine', 0.1); blip(660, 0.14, 'sine', 0.08, 0.08); },
  coin() { blip(880, 0.08, 'sine', 0.09); blip(1320, 0.12, 'sine', 0.07, 0.07); },
  enemyAct() { blip(140, 0.16, 'sawtooth', 0.12); },
  win() { blip(523, 0.12, 'triangle', 0.12); blip(659, 0.12, 'triangle', 0.12, 0.1); blip(784, 0.2, 'triangle', 0.12, 0.2); },
  lose() { blip(220, 0.3, 'sawtooth', 0.12); blip(165, 0.4, 'sawtooth', 0.1, 0.2); },
  click() { blip(700, 0.04, 'sine', 0.05); },
};
