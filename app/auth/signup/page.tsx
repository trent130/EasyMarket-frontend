"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { checkPasswordStrength } from '@/utils/passwordStrength';
import { useAuth } from '@/contexts/AuthContext';
import { PasswordStrengthResult } from '@/types/security';
import { Button } from '@/components/ui/button';
import { RegisterData } from '@/types/api';

/**
 * Handles the sign up form submission.
 *
 * Validates the input fields and sends a signup request to the server 
 * with the user's name, email, and password.
 *
 * Displays an appropriate success message and redirects to the signin page on successful signup, 
 * or shows an error message if the signup fails.
 *
 * @returns {JSX.Element} The signup form.
 */
export default function SignUp() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrengthResult | null>(null);
  const router = useRouter();
  const { register } = useAuth();

  /**
   * Handles the password input change event.
   *
   * Updates the password state with the new value and evaluates the password
   * strength using the checkPasswordStrength function. The strength result
   * is then stored in the passwordStrength state.
   *
   * @param e - The change event for the password input field.
   */
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setPasswordStrength(checkPasswordStrength(newPassword));
  };

  /**
   * Handles the form submission for the signup process.
   *
   * Prevents default form submission behavior, clears any existing error or success messages,
   * and performs input validation. Validates that all fields are filled, passwords match,
   * and password strength is sufficient. If validation passes, sends
   * a signup request to the server with the user's name, email, and password.
   *
   * Displays an appropriate success message and redirects to the signin page on successful
   * signup, or shows an error message if the signup fails.
   *
   * @param e - The form event triggered by the submission.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    // Input validation
    if (!username || !email || !firstName || !lastName || !password || !confirmPassword) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (!passwordStrength || passwordStrength.score < 3) {
      setError('Please choose a stronger password');
      setIsLoading(false);
      return;
    }

    try {
      console.log('Submitting registration with:', { username, email, firstName, lastName });
      
      // Include all fields expected by the backend
      const userData: RegisterData = {
        username, 
        email,
        password,
        password_confirm: confirmPassword,
        first_name: firstName,
        last_name: lastName
      };
      
      console.log('Formatted user data for registration:', userData);
      
      // Use the authcontext register
      const response = await register(userData);
      console.log('Registration response:', response);

      setSuccess("Account created successfully!");
      setTimeout(() => router.push('/auth/signin'), 3000);

    } catch (error: unknown) {
      console.error('Registration error:', error);
      if (error && typeof error === 'object' && 'details' in error) {
        console.error('Error details:', error.details);
      }
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during signup';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  function handleSocialSignup(_provider: string): void {
    throw new Error('Function not implemented.');
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-card p-10 shadow-md border border-border">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">Create your account</h2>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Username Input */}
          <div>
            <label htmlFor="name" className="sr-only">Username</label>
            <input
              id="Username"
              name="username"
              type="text"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="sr-only">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* First Name Input */}
          <div>
            <label htmlFor="firstName" className="sr-only">First Name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>

          {/* Last Name Input */}
          <div>
            <label htmlFor="lastName" className="sr-only">Last Name</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="password" className="sr-only">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
            />
          </div>
          {passwordStrength && (
            <div className="text-sm">
              <p className={`font-semibold ${passwordStrength.score < 3 ? 'text-destructive' : 'text-green-500'
                }`}>
                Password strength: {['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][passwordStrength.score]}
              </p>
              {passwordStrength.feedback.warning && (
                <p className="text-yellow-500">{passwordStrength.feedback.warning}</p>
              )}
              {passwordStrength.feedback.suggestions.map((suggestion, index) => (
                <p key={index} className="text-muted-foreground">{suggestion}</p>
              ))}
            </div>
          )}

          {/* Confirm Password Input */}
          <div>
            <label htmlFor="confirmPassword" className="sr-only">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              disabled={isLoading}
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary focus:z-10 sm:text-sm bg-background"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {/* Error and Success Messages */}
          {error && <p className="text-destructive">{error}</p>}
          {success && <p className="text-green-500">{success}</p>}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-primary py-2 px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSocialSignup("google")}>
              Continue with Google
            </Button>
            <Button variant="outline" onClick={() => handleSocialSignup("github")}>
              Continue with GitHub
            </Button>
          </div>
        </form>
        <div className="text-center text-sm text-primary hover:text-primary/80">
          Already have an account?
          <Link href="/auth/signin" className="hover:underline ml-1">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}


/**TODO
 * Handle the social signup functionalities properly in the backend and interction point in the frontend
 * optimize the ui
 */