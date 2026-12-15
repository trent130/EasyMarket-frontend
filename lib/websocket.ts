import pako from 'pako';

export enum WebSocketMessageType {
    CHAT_MESSAGE = 'CHAT_MESSAGE',
    NOTIFICATION = 'NOTIFICATION',
    ORDER_UPDATE = 'ORDER_UPDATE',
    PRODUCT_UPDATE = 'PRODUCT_UPDATE',
    USER_STATUS = 'USER_STATUS',
    HEARTBEAT = 'HEARTBEAT',
    HEARTBEAT_ACK = 'HEARTBEAT_ACK',
    BATCH = 'BATCH',
    BATCH_ACK = 'BATCH_ACK'
}

export enum WebSocketErrorType {
    CONNECTION_ERROR = 'CONNECTION_ERROR',
    MESSAGE_ERROR = 'MESSAGE_ERROR',
    COMPRESSION_ERROR = 'COMPRESSION_ERROR',
    AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR'
}

/**
 * Wire envelope used by the marketplace socket: `{ type, payload }`.
 * The server's `PRODUCT_UPDATE` payload is `{ products: [...] }`, and a
 * `BATCH` payload is an array of these envelopes.
 */
export interface WebSocketMessage<T = unknown> {
    type: WebSocketMessageType;
    payload: T;
}

interface WebSocketOptions {
    url: string;
    compression?: boolean;
    batchInterval?: number;
    maxBatchSize?: number;
    reconnectAttempts?: number;
    reconnectDelay?: number;
    heartbeatInterval?: number;
    // Read when a connection is (re)opened so reconnects always use the
    // current access token instead of the one captured at mount.
    getToken?: () => string | null;
}

type Timer = ReturnType<typeof setTimeout>;

/** Reconnect backoff is exponential but never grows past this ceiling. */
export const MAX_RECONNECT_DELAY_MS = 30_000;

/**
 * Subprotocol marker offered together with the access token on the WebSocket
 * handshake: `Sec-WebSocket-Protocol: access_token, <access JWT>`. Browsers
 * cannot set an Authorization header here, and the token must stay out of the
 * URL so proxies and access logs cannot record it.
 */
export const ACCESS_TOKEN_SUBPROTOCOL = 'access_token';

/** Delay before the next reconnect attempt (0-based attempt counter). */
export const computeReconnectDelay = (
    attempt: number,
    baseDelay: number,
    maxDelay: number = MAX_RECONNECT_DELAY_MS
): number => Math.min(baseDelay * Math.pow(2, Math.max(0, attempt)), maxDelay);

/**
 * A socket is considered dead after two missed heartbeat intervals. A
 * non-positive interval disables the check entirely.
 */
export const isHeartbeatStale = (
    lastHeartbeat: number,
    now: number,
    intervalMs: number
): boolean => intervalMs > 0 && now - lastHeartbeat > intervalMs * 2;

const encodeBase64 = (bytes: Uint8Array): string => {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
};

const decodeBase64 = (value: string): Uint8Array => {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
};

const normalizeType = (type: unknown): WebSocketMessageType | null => {
    if (typeof type !== 'string') return null;
    const normalized = type.toUpperCase() as WebSocketMessageType;
    return Object.values(WebSocketMessageType).includes(normalized) ? normalized : null;
};

export class WebSocketService {
    private socket: WebSocket | null = null;
    private messageHandlers: Map<WebSocketMessageType, ((data: unknown) => void)[]> = new Map();
    private reconnectAttempts = 0;
    private readonly maxReconnectAttempts: number;
    private readonly reconnectDelay: number;
    private readonly useCompression: boolean;
    private readonly batchInterval: number;
    private readonly maxBatchSize: number;
    private readonly heartbeatIntervalMs: number;
    private batchedMessages: WebSocketMessage[] = [];
    private batchTimeout: Timer | null = null;
    private heartbeatTimer: Timer | null = null;
    private reconnectTimeout: Timer | null = null;
    // Reconnect attempts are only forgiven once a connection has proven
    // stable; otherwise a flapping socket would reset its budget on every open.
    private stabilityTimer: Timer | null = null;
    private lastHeartbeat: number = Date.now();
    private manuallyClosed = false;

    constructor(private readonly options: WebSocketOptions) {
        this.maxReconnectAttempts = options.reconnectAttempts ?? 5;
        this.reconnectDelay = options.reconnectDelay ?? 1000;
        this.useCompression = options.compression ?? false;
        this.batchInterval = options.batchInterval ?? 100;
        this.maxBatchSize = options.maxBatchSize ?? 100;
        this.heartbeatIntervalMs = options.heartbeatInterval ?? 15000;
    }

    /** How long a connection must stay open before retries are forgotten. */
    private get stableConnectionMs(): number {
        return Math.max(this.heartbeatIntervalMs * 2, this.reconnectDelay * 2, 5_000);
    }

    /** Subprotocols offered on the handshake, reading the token at connect time. */
    private buildProtocols(): string[] {
        const token = this.options.getToken?.();
        return token ? [ACCESS_TOKEN_SUBPROTOCOL, token] : [];
    }

    /**
     * Connects to the WebSocket endpoint and sets up event listeners.
     * Reconnection is attempted with exponential backoff until
     * `maxReconnectAttempts` is reached or `disconnect()` is called.
     */
    connect(): void {
        this.manuallyClosed = false;
        this.clearReconnectTimer();

        if (
            this.socket?.readyState === WebSocket.OPEN ||
            this.socket?.readyState === WebSocket.CONNECTING
        ) {
            return;
        }

        const protocols = this.buildProtocols();
        this.socket =
            protocols.length > 0
                ? new WebSocket(this.options.url, protocols)
                : new WebSocket(this.options.url);

        this.socket.onopen = () => {
            this.clearStabilityTimer();
            this.stabilityTimer = setTimeout(() => {
                this.stabilityTimer = null;
                this.reconnectAttempts = 0;
            }, this.stableConnectionMs);
            this.startHeartbeat();
        };

        this.socket.onmessage = async (event) => {
            // Any inbound frame proves the server is alive, including ACK
            // types this client does not otherwise handle.
            this.lastHeartbeat = Date.now();
            try {
                let data = event.data;
                if (this.useCompression && typeof data === 'string') {
                    data = await this.decompress(data);
                }

                const message = JSON.parse(data) as WebSocketMessage;
                const type = normalizeType(message.type);
                if (!type) return;

                if (type === WebSocketMessageType.BATCH) {
                    const batch = Array.isArray(message.payload) ? message.payload : [];
                    batch.forEach((item) => this.handleMessage(item));
                } else {
                    this.handleMessage({ ...message, type });
                }
            } catch (error) {
                this.handleError(WebSocketErrorType.MESSAGE_ERROR, error);
            }
        };

        this.socket.onclose = () => {
            this.clearStabilityTimer();
            this.stopHeartbeat();

            if (!this.manuallyClosed) {
                this.handleError(WebSocketErrorType.CONNECTION_ERROR, new Error('Connection closed unexpectedly'));
                this.handleDisconnect();
            }
        };

        this.socket.onerror = (error) => {
            this.handleError(WebSocketErrorType.CONNECTION_ERROR, error);
        };
    }

    private async compress(data: string): Promise<string> {
        try {
            const compressed = pako.deflate(new TextEncoder().encode(data));
            return encodeBase64(compressed);
        } catch (error) {
            this.handleError(WebSocketErrorType.COMPRESSION_ERROR, error);
            return data;
        }
    }

    private async decompress(data: string): Promise<string> {
        try {
            const decompressed = pako.inflate(decodeBase64(data));
            return new TextDecoder().decode(decompressed);
        } catch (error) {
            this.handleError(WebSocketErrorType.COMPRESSION_ERROR, error);
            return data;
        }
    }

    /**
     * Dispatches an incoming envelope to the handlers registered for its type.
     */
    private handleMessage(message: WebSocketMessage) {
        const type = normalizeType(message.type);
        if (!type) return;

        if (
            type === WebSocketMessageType.HEARTBEAT ||
            type === WebSocketMessageType.HEARTBEAT_ACK ||
            type === WebSocketMessageType.BATCH_ACK
        ) {
            this.lastHeartbeat = Date.now();
            return;
        }

        const handlers = this.messageHandlers.get(type) || [];
        handlers.forEach(handler => {
            try {
                handler(message.payload);
            } catch (error) {
                this.handleError(WebSocketErrorType.MESSAGE_ERROR, error);
            }
        });
    }

    private handleError(type: WebSocketErrorType, error: unknown) {
        console.error(`WebSocket ${type}:`, error);
        // Here you could add error reporting to a monitoring service
    }

    /**
     * Schedules a reconnect with exponential backoff. Timers are tracked so
     * `disconnect()` (logout/unmount) can cancel a pending reconnect.
     */
    private handleDisconnect() {
        if (this.manuallyClosed) return;
        if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
        if (this.reconnectTimeout) return;

        const delay = computeReconnectDelay(this.reconnectAttempts, this.reconnectDelay);
        this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            this.reconnectAttempts += 1;
            this.connect();
        }, delay);
    }

    private clearReconnectTimer() {
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
    }

    private clearStabilityTimer() {
        if (this.stabilityTimer) {
            clearTimeout(this.stabilityTimer);
            this.stabilityTimer = null;
        }
    }

    /**
     * Subscribes to incoming WebSocket messages of the given type.
     */
    subscribe<T>(type: WebSocketMessageType, handler: (data: T) => void) {
        const handlers = this.messageHandlers.get(type) || [];
        handlers.push(handler as (data: unknown) => void);
        this.messageHandlers.set(type, handlers);
    }

    /**
     * Unsubscribes from incoming WebSocket messages of the given type.
     */
    unsubscribe<T>(type: WebSocketMessageType, handler: (data: T) => void) {
        const handlers = this.messageHandlers.get(type) || [];
        this.messageHandlers.set(
            type,
            handlers.filter(h => h !== handler)
        );
    }

    /**
     * Sends a message of the given type with the given payload.
     * Messages are batched and only sent while the socket is open.
     */
    async send(type: WebSocketMessageType, payload: unknown) {
        const message: WebSocketMessage = { type, payload };

        if (this.batchedMessages.length < this.maxBatchSize) {
            this.batchedMessages.push(message);

            if (!this.batchTimeout) {
                this.batchTimeout = setTimeout(() => this.sendBatch(), this.batchInterval);
            }
        } else {
            await this.sendBatch();
            this.batchedMessages.push(message);
            this.batchTimeout = setTimeout(() => this.sendBatch(), this.batchInterval);
        }
    }

    private startHeartbeat() {
        this.stopHeartbeat();
        this.lastHeartbeat = Date.now();

        if (this.heartbeatIntervalMs <= 0) return;

        this.heartbeatTimer = setInterval(() => {
            if (isHeartbeatStale(this.lastHeartbeat, Date.now(), this.heartbeatIntervalMs)) {
                this.socket?.close();
                return;
            }
            // Heartbeats bypass the batch queue: a batched heartbeat can wait
            // behind application messages and makes the liveness check useless.
            void this.sendDirect(WebSocketMessageType.HEARTBEAT, { timestamp: Date.now() });
        }, this.heartbeatIntervalMs);
    }

    private stopHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    }

    /** Sends a single message immediately, bypassing the batch queue. */
    private async sendDirect(type: WebSocketMessageType, payload: unknown) {
        if (this.socket?.readyState !== WebSocket.OPEN) return;

        let data = JSON.stringify({ type, payload } as WebSocketMessage);
        if (this.useCompression) {
            data = await this.compress(data);
        }

        if (this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(data);
        }
    }

    private async sendBatch() {
        if (this.batchedMessages.length === 0) {
            this.batchTimeout = null;
            return;
        }

        const batch: WebSocketMessage = {
            type: WebSocketMessageType.BATCH,
            payload: this.batchedMessages
        };

        let data = JSON.stringify(batch);
        if (this.useCompression) {
            data = await this.compress(data);
        }

        if (this.socket?.readyState === WebSocket.OPEN) {
            this.socket.send(data);
        }

        this.batchedMessages = [];
        this.batchTimeout = null;
    }

    /**
     * Disconnects from the WebSocket endpoint, cancelling reconnects and
     * clearing all registered message handlers.
     */
    disconnect() {
        this.manuallyClosed = true;
        this.clearReconnectTimer();
        this.clearStabilityTimer();
        this.stopHeartbeat();

        if (this.batchTimeout) {
            clearTimeout(this.batchTimeout);
            this.batchTimeout = null;
        }

        this.socket?.close();
        this.socket = null;
        this.messageHandlers.clear();
        this.batchedMessages = [];
    }
}
