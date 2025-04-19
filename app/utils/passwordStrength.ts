import { PasswordStrengthResult } from '@/types/security';
import zxcvbn from 'zxcvbn';

export function checkPasswordStrength(password: string): PasswordStrengthResult {
  const result = zxcvbn(password);
  return {
    score: result.score,
    feedback: result.feedback
  };
}

export function isPasswordStrong(password: string): boolean {
  const result = checkPasswordStrength(password);
  return result.score >= 4; 
}
