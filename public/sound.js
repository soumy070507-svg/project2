const SOUND_PREF_KEY = 'ailc_sound_enabled';

/**
 * Generates subtle, short, local Web Audio API tactile sounds and optional light haptics.
 * Sound is OFF by default, never plays on page load, and never fetches external audio.
 */
export class TactileFeedback {
  constructor() {
    this.enabled = false;
    this.ctx = null;

    try {
      const saved = window.localStorage.getItem(SOUND_PREF_KEY);
      this.enabled = saved === 'true';
    } catch {
      this.enabled = false;
    }
  }

  isEnabled() {
    return this.enabled;
  }

  setEnabled(nextEnabled) {
    this.enabled = Boolean(nextEnabled);
    try {
      window.localStorage.setItem(SOUND_PREF_KEY, String(this.enabled));
    } catch {
      // Ignore storage failures in private browsing
    }
    if (this.enabled) {
      this.playTone('toggle');
    }
    this.triggerHaptic(8);
  }

  triggerHaptic(durationMs = 10) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(durationMs);
      }
    } catch {
      // Ignore unsupported haptic environments
    }
  }

  /**
   * @param {'send' | 'hint' | 'clarify' | 'complete' | 'error' | 'toggle' | 'pin'} kind
   */
  notify(kind) {
    if (kind === 'send' || kind === 'pin' || kind === 'complete') {
      this.triggerHaptic(kind === 'complete' ? 14 : 8);
    }
    if (!this.enabled) return;
    this.playTone(kind);
  }

  playTone(kind) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const now = this.ctx.currentTime;
      if (kind === 'send') {
        this._beep(440, 0.055, 0.045, now, 'sine');
      } else if (kind === 'pin') {
        this._beep(520, 0.04, 0.03, now, 'sine');
      } else if (kind === 'toggle') {
        this._beep(523.25, 0.06, 0.04, now, 'sine');
      } else if (kind === 'hint' || kind === 'clarify') {
        this._beep(440, 0.07, 0.04, now, 'triangle');
        this._beep(554.37, 0.09, 0.04, now + 0.065, 'triangle');
      } else if (kind === 'complete') {
        this._beep(523.25, 0.08, 0.045, now, 'sine');
        this._beep(659.25, 0.08, 0.045, now + 0.075, 'sine');
        this._beep(783.99, 0.14, 0.045, now + 0.15, 'sine');
      } else if (kind === 'error') {
        this._beep(260, 0.1, 0.035, now, 'sine');
      }
    } catch {
      // Never fail if audio playback is blocked or unsupported
    }
  }

  _beep(freq, duration, peakGain, startTime, type) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }
}
