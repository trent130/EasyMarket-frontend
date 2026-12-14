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

  it('parses DRF field errors into a ValidationError', () => {
    const error = capture(
      axiosError(400, {
        email: ['Already exists'],
        non_field_errors: ['Bad combination'],
      })
    ) as ValidationError;

    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Bad combination');
    expect(error.errors).toEqual({
      email: ['Already exists'],
      non_field_errors: ['Bad combination'],
    });
  });

  it('falls back to the first field message', () => {
    const error = capture(axiosError(400, { price: ['Must be positive'] }));

    expect((error as Error).message).toBe('Must be positive');
  });

  it('handles list-valued error bodies', () => {
    const error = capture(axiosError(400, ['Invalid input']));

    expect(error).toBeInstanceOf(ValidationError);
    expect((error as Error).message).toBe('Invalid input');
  });

  it('keeps DRF detail messages', () => {
    const error = capture(axiosError(404, { detail: 'Not found.' }));

    expect((error as Error).message).toBe('Not found.');
  });

  it('falls back to the axios message for an empty 400 body', () => {
    const error = capture(axiosError(400, {}));

    expect((error as Error).message).toBe('Request failed with status code 400');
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
