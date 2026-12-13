import { describe, expect, it } from 'vitest';
import {
  computeReconnectDelay,
  isHeartbeatStale,
  MAX_RECONNECT_DELAY_MS,
} from '../websocket';

describe('computeReconnectDelay', () => {
  it('starts at the base delay and doubles per attempt', () => {
    expect(computeReconnectDelay(0, 1000)).toBe(1000);
    expect(computeReconnectDelay(1, 1000)).toBe(2000);
    expect(computeReconnectDelay(3, 1000)).toBe(8000);
  });

  it('caps the delay so backoff cannot grow unbounded', () => {
    expect(computeReconnectDelay(20, 1000)).toBe(MAX_RECONNECT_DELAY_MS);
    expect(computeReconnectDelay(5, 1000, 10_000)).toBe(10_000);
  });

  it('treats negative attempts as the first attempt', () => {
    expect(computeReconnectDelay(-2, 1000)).toBe(1000);
  });
});

describe('isHeartbeatStale', () => {
  it('keeps a connection with recent traffic', () => {
    expect(isHeartbeatStale(10_000, 12_000, 15_000)).toBe(false);
  });

  it('declares a connection dead after two missed intervals', () => {
    expect(isHeartbeatStale(10_000, 40_001, 15_000)).toBe(true);
  });

  it('never kills a connection when heartbeats are disabled', () => {
    expect(isHeartbeatStale(0, 1_000_000, 0)).toBe(false);
  });
});
