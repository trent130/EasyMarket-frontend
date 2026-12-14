export class ApplicationError extends Error {
    constructor(
        message: string,
        public code: string,
        public status: number = 500,
        public details?: Record<string, unknown>
    ) {
        super(message);
        this.name = 'ApplicationError';
    }
}

export class ValidationError extends ApplicationError {
    constructor(message: string, public errors: Record<string, string[]>) {
        super(message, 'VALIDATION_ERROR', 400, { errors });
        this.name = 'ValidationError';
    }
}

export class AuthenticationError extends ApplicationError {
    constructor(message: string = 'Authentication required') {
        super(message, 'AUTHENTICATION_ERROR', 401);
        this.name = 'AuthenticationError';
    }
}

export class AuthorizationError extends ApplicationError {
    constructor(message: string = 'Permission denied') {
        super(message, 'AUTHORIZATION_ERROR', 403);
        this.name = 'AuthorizationError';
    }
}

export class NotFoundError extends ApplicationError {
    constructor(message: string = 'Resource not found') {
        super(message, 'NOT_FOUND', 404);
        this.name = 'NotFoundError';
    }
}

/** Flatten a DRF error value (string, list or nested list) into messages. */
function asMessages(value: unknown): string[] {
    if (typeof value === 'string') return value ? [value] : [];
    if (Array.isArray(value)) return value.flatMap(asMessages);
    return [];
}

/**
 * Turn a DRF field-error payload ({field: ["..."], non_field_errors: [...]})
 * into a field map. Returns undefined when nothing looks like an error list.
 */
function extractFieldErrors(data: unknown): Record<string, string[]> | undefined {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return undefined;
    const errors: Record<string, string[]> = {};
    // `message`, `error` and `detail` are envelope-level messages, not fields.
    const envelopeKeys = new Set(['message', 'error', 'detail']);
    for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
        if (envelopeKeys.has(field)) continue;
        const messages = asMessages(value);
        if (messages.length > 0) errors[field] = messages;
    }
    return Object.keys(errors).length > 0 ? errors : undefined;
}

export function handleApiError(error: unknown): never {
    console.log('handleApiError called with:', error);
    
    if (error instanceof ApplicationError) {
        console.log('Error is ApplicationError:', error);
        throw error;
    }

    if (isAxiosError(error)) {
        console.log('Error is AxiosError. Status:', error.response?.status, 'Data:', error.response?.data);
        const status = error.response?.status || 500;
        const data = error.response?.data;
        // Backend errors come in different envelopes: DRF uses `detail`, a
        // field map ({field: [messages]}) or a list; our views use `message`
        // or `error`.
        const fieldErrors = status === 400 ? extractFieldErrors(data) : undefined;
        const listMessages = asMessages(data);
        const backendMessage =
            (typeof data?.message === 'string' && data.message) ||
            (typeof data?.error === 'string' && data.error) ||
            (typeof data?.detail === 'string' && data.detail) ||
            fieldErrors?.non_field_errors?.[0] ||
            (fieldErrors && Object.values(fieldErrors)[0]?.[0]) ||
            listMessages[0] ||
            undefined;
        const message =
            backendMessage ||
            (status === 429
                ? 'Too many attempts. Please wait a moment and try again.'
                : error.message);
        const details = data;

        switch (status) {
            case 400:
                if (details?.errors) {
                    throw new ValidationError(message, details.errors);
                }
                if (fieldErrors) {
                    throw new ValidationError(message, fieldErrors);
                }
                if (listMessages.length > 0) {
                    throw new ValidationError(message, { non_field_errors: listMessages });
                }
                throw new ApplicationError(message, 'BAD_REQUEST', status, details);
            case 401:
                throw new AuthenticationError(message);
            case 403:
                throw new AuthorizationError(message);
            case 404:
                throw new NotFoundError(message);
            default:
                throw new ApplicationError(
                    message,
                    'API_ERROR',
                    status,
                    details
                );
        }
    }

    if (error instanceof Error) {
        console.log('Error is standard Error:', error);
        throw new ApplicationError(
            error.message,
            'UNKNOWN_ERROR',
            500,
            { originalError: error }
        );
    }

    console.log('Error is unknown type:', error);
    throw new ApplicationError(
        'An unknown error occurred',
        'UNKNOWN_ERROR',
        500,
        { originalError: error }
    );
}

function isAxiosError(error: unknown): error is {
    response?: {
        status?: number;
        data?: {
            message?: string;
            error?: string;
            detail?: string;
            errors?: Record<string, string[]>;
            [key: string]: unknown;
        };
    };
    message: string;
} {
    return (
        typeof error === 'object' &&
        error !== null &&
        'message' in error &&
        ('response' in error || 'request' in error)
    );
}

// Utility function for logging errors
export function logError(error: unknown, context?: string) {
    try {
        handleApiError(error);
    } catch (appError) {
        const errorMessage = appError instanceof Error ? appError.message : 'Unknown error';
        console.error(`${context ? `[${context}] ` : ''}${errorMessage}`, error);
    }
}

// Custom error handler for React components
export function createErrorHandler(context?: string) {
    return (error: unknown) => {
        try {
            handleApiError(error);
        } catch (appError) {
            const errorMessage = appError instanceof Error ? appError.message : 'Unknown error';
            logError(error, context);
            return errorMessage;
        }
    };
}

// TODO: add more error handling to this module