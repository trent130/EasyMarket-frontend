import { Validator } from './validation';

export interface PasswordResetInput {
  token: string;
  password: string;
  confirmPassword: string;
}

export type PasswordResetErrors = Partial<Record<keyof PasswordResetInput, string>>;

/**
 * Client-side checks for the reset-password form. The backend repeats these
 * (and enforces Django's password validators), but failing fast keeps the
 * one-time token from being spent on a request that cannot succeed.
 */
export function validatePasswordResetInput(input: PasswordResetInput): PasswordResetErrors {
  const errors: PasswordResetErrors = {};

  if (!input.token.trim()) {
    errors.token = 'This reset link is missing its token. Request a new email.';
  }

  const passwordErrors = new Validator<string>()
    .required('Enter a new password.')
    .min(8, 'Use at least 8 characters.')
    .validate(input.password);
  if (passwordErrors.length > 0) {
    errors.password = passwordErrors[0];
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'The passwords do not match.';
  }

  return errors;
}

export const hasPasswordResetErrors = (errors: PasswordResetErrors): boolean =>
  Object.keys(errors).length > 0;
