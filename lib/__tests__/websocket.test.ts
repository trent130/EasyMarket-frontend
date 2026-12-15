import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ACCESS_TOKEN_SUBPROTOCOL,
  computeReconnectDelay,
  isHeartbeatStale,
  MAX_RECONNECT_DELAY_MS,
  WebSocketService,
} from '../websocket';

class MockWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static instances: MockWebSocket[] = [];

  readonly url: string;
  readonly protocols?: string | string[];
  readyState = MockWebSocket.CONNECTING;

  constructor(url: string, protocols?: string | string[]) {
    this.url = url;
    this.protocols = protocols;
    MockWebSocket.instances.push(this);
  }

  close = vi.fn();
  send = vi.fn();
}

describe('WebSocketService handshake authentication', () => {
  afterEach(() => {
    MockWebSocket.instances = [];
    vi.unstubAllGlobals();
  });

  it('keeps the token out of the URL and offers it as a subprotocol', () => {
    vi.stubGlobal('WebSocket', MockWebSocket);
    const service = new WebSocketService({
      url: 'ws://localhost:8000/ws/marketplace/?page=1',
      getToken: () => 'header.payload.signature',
    });

    service.connect();

    const socket = MockWebSocket.instances[0]!;
    expect(socket.url).toBe('ws://localhost:8000/ws/marketplace/?page=1');
    expect(socket.url).not.toContain('token');
    expect(socket.protocols).toEqual([
      ACCESS_TOKEN_SUBPROTOCOL,
      'header.payload.signature',
    ]);
    service.disconnect();
  });

  it('passes no subprotocols when there is no token', () => {
    vi.stubGlobal('WebSocket', MockWebSocket);
    const service = new WebSocketService({
      url: 'ws://localhost:8000/ws/marketplace/',
      getToken: () => null,
    });

    service.connect();

    const socket = MockWebSocket.instances[0]!;
    expect(socket.url).toBe('ws://localhost:8000/ws/marketplace/');
    expect(socket.protocols).toBeUndefined();
    service.disconnect();
  });
});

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
