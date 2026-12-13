import { describe, expect, it } from 'vitest';
import { handleApiError, ValidationError } from '../errorHandling';

const axiosError = (status: number, data: unknown) => ({
  message: `Request failed with status code ${status}`,
  isAxiosError: true,
  response: { status, data },
});

const capture = (error: unknown): Error => {
  let captured: unknown;
  try {
    handleApiError(error);
  } catch (thrown) {
    captured = thrown;
  }
  if (captured instanceof Error) return captured;
  throw new Error('handleApiError did not throw');
};

describe('handleApiError', () => {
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

    expect(error.message).toBe('Must be positive');
  });

  it('handles list-valued error bodies', () => {
    const error = capture(axiosError(400, ['Invalid input']));

    expect(error).toBeInstanceOf(ValidationError);
    expect(error.message).toBe('Invalid input');
  });

  it('keeps DRF detail messages', () => {
    const error = capture(axiosError(404, { detail: 'Not found.' }));

    expect(error.message).toBe('Not found.');
  });

  it('falls back to the axios message for an empty 400 body', () => {
    const error = capture(axiosError(400, {}));

    expect(error.message).toBe('Request failed with status code 400');
  });
});
