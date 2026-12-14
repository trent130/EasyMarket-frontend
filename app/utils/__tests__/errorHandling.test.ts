import { describe, expect, it, vi } from 'vitest';
import {
  ApplicationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ValidationError,
  handleApiError,
  logError,
} from '../errorHandling';

const axiosError = (status: number, data?: unknown) => ({
  isAxiosError: true,
  message: `Request failed with status code ${status}`,
  response: { status, data },
});

const capture = (error: unknown): unknown => {
  try {
    handleApiError(error);
  } catch (thrown) {
    return thrown;
  }
};

describe('handleApiError', () => {
  it('rethrows an ApplicationError unchanged', () => {
    const original = new ApplicationError('boom', 'BOOM', 418);

    expect(capture(original)).toBe(original);
  });

  it.each([
    ['message', { message: 'From message' }],
    ['error', { error: 'From error' }],
    ['detail', { detail: 'From detail' }],
  ])('uses the %s field of the backend envelope', (_field, data) => {
    const thrown = capture(axiosError(400, data)) as ApplicationError;

    expect(thrown).toBeInstanceOf(ApplicationError);
    expect(thrown.message).toBe(Object.values(data)[0]);
    expect(thrown.code).toBe('BAD_REQUEST');
  });

  it('maps status codes to typed errors', () => {
    expect(capture(axiosError(401))).toBeInstanceOf(AuthenticationError);
    expect(capture(axiosError(403))).toBeInstanceOf(AuthorizationError);
    expect(capture(axiosError(404))).toBeInstanceOf(NotFoundError);
    const server = capture(axiosError(500)) as ApplicationError;
    expect(server).toBeInstanceOf(ApplicationError);
    expect(server.code).toBe('API_ERROR');
    expect(server.status).toBe(500);
  });

  it('turns a DRF field-error envelope into a ValidationError', () => {
    const errors = { email: ['This field is required.'] };

    const thrown = capture(axiosError(400, { errors })) as ValidationError;

    expect(thrown).toBeInstanceOf(ValidationError);
    expect(thrown.errors).toEqual(errors);
    expect(thrown.code).toBe('VALIDATION_ERROR');
  });

  it('explains throttling when the backend sends no message', () => {
    const thrown = capture(axiosError(429)) as ApplicationError;

    expect(thrown.message).toMatch(/too many attempts/i);
  });

  it('keeps the axios message for other statuses', () => {
    const thrown = capture(axiosError(502)) as ApplicationError;

    expect(thrown.message).toBe('Request failed with status code 502');
  });

  it('wraps a plain Error as UNKNOWN_ERROR', () => {
    const thrown = capture(new Error('kaput')) as ApplicationError;

    expect(thrown.code).toBe('UNKNOWN_ERROR');
    expect(thrown.message).toBe('kaput');
  });

  it('wraps a non-error value', () => {
    const thrown = capture('nope') as ApplicationError;

    expect(thrown.code).toBe('UNKNOWN_ERROR');
    expect(thrown.message).toMatch(/unknown error/i);
  });
});

describe('logError', () => {
  it('logs and does not rethrow', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => logError(new Error('quiet'), 'context')).not.toThrow();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
