import crypto from 'node:crypto';
import { createInitialRunState } from './stateMachine.js';

const DEFAULT_TTL_MS = 60 * 60 * 1000; // 1 hour ephemeral active-run lifetime

/**
 * Ephemeral in-memory store for active tutoring runs.
 * Does not persist conversation content or learner data to disk or database.
 */
export class EphemeralRunStore {
  /**
   * @param {{ ttlMs?: number }} [options]
   */
  constructor({ ttlMs = DEFAULT_TTL_MS } = {}) {
    this.ttlMs = ttlMs;
    this.runs = new Map();
    this.inFlight = new Set();
  }

  cleanupExpired(now = Date.now()) {
    for (const [runId, state] of this.runs.entries()) {
      if (now - state.createdAt > this.ttlMs && !this.inFlight.has(runId)) {
        this.runs.delete(runId);
      }
    }
  }

  createRun(options = {}) {
    this.cleanupExpired();
    const runId = crypto.randomUUID();
    const state = createInitialRunState(runId, options);
    this.runs.set(runId, state);
    return state;
  }

  /**
   * @param {string} runId
   */
  getRun(runId) {
    if (!runId || typeof runId !== 'string') return null;
    this.cleanupExpired();
    return this.runs.get(runId) || null;
  }

  /**
   * @param {string} runId
   */
  deleteRun(runId) {
    if (!runId) return false;
    this.inFlight.delete(runId);
    return this.runs.delete(runId);
  }

  /**
   * Acquires an exclusive in-flight lock for a run to prevent duplicate concurrent submissions.
   * @param {string} runId
   */
  tryAcquireLock(runId) {
    if (this.inFlight.has(runId)) {
      return false;
    }
    this.inFlight.add(runId);
    return true;
  }

  /**
   * @param {string} runId
   */
  releaseLock(runId) {
    this.inFlight.delete(runId);
  }
}
