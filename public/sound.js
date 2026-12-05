const SOUND_PREF_KEY = 'ailc_sound_enabled';

/**
 * Generates crisp, responsive Web Audio API tactile sounds and optional light haptics.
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
    this.triggerHaptic(14);
  }

  triggerHaptic(durationMs = 14) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(durationMs);
      }
    } catch {
      // Ignore unsupported haptic environments
    }
  }

  /**
   * @param {'tap' | 'send' | 'hint' | 'clarify' | 'complete' | 'error' | 'toggle' | 'pin'} kind
   */
  notify(kind) {
    if (kind === 'send' || kind === 'pin' || kind === 'tap' || kind === 'complete') {
      this.triggerHaptic(kind === 'complete' ? 18 : 12);
    }
    if (!this.enabled) return;
    this.playTone(kind);
  }

  async playTone(kind) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      if (kind === 'tap' || kind === 'pin') {
        // Crisp mechanical tactile pop (pitch sweep)
        this._tactileClick(820, 220, 0.045, 0.28, now);
      } else if (kind === 'send') {
        this._tactileClick(640, 320, 0.05, 0.26, now);
        this._beep(587.33, 0.075, 0.22, now + 0.035, 'triangle');
      } else if (kind === 'toggle') {
        this._tactileClick(740, 360, 0.04, 0.24, now);
        this._beep(659.25, 0.09, 0.26, now + 0.03, 'triangle');
      } else if (kind === 'hint' || kind === 'clarify') {
        this._beep(523.25, 0.09, 0.26, now, 'triangle');
        this._beep(659.25, 0.12, 0.26, now + 0.075, 'triangle');
      } else if (kind === 'complete') {
        this._beep(523.25, 0.1, 0.28, now, 'triangle');
        this._beep(659.25, 0.1, 0.28, now + 0.085, 'triangle');
        this._beep(783.99, 0.18, 0.3, now + 0.17, 'triangle');
      } else if (kind === 'error') {
        this._beep(260, 0.11, 0.24, now, 'sawtooth');
        this._beep(195, 0.13, 0.22, now + 0.09, 'sawtooth');
      }
    } catch {
      // Never fail if audio playback is blocked or unsupported
    }
  }

  _tactileClick(startFreq, endFreq, duration, peakGain, startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  _beep(freq, duration, peakGain, startTime, type) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }
}
