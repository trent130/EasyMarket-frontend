"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { checkPasswordStrength } from '@/utils/passwordStrength';
import { useAuth } from '@/contexts/AuthContext';
import { PasswordStrengthResult } from '@/types/security';
import { Button } from '@/components/ui/button';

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
    if (!username || !email || !password || !confirmPassword) {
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
      console.log('Submitting registration with:', { username, email });
      
      // Only include the fields expected by the backend
      const userData = {
        username, 
        email,
        password
      };
      
      console.log('Formatted user data for registration:', userData);
      
      // Use the authcontext register
      const response = await register(userData);
      console.log('Registration response:', response);

      setSuccess("Account created successfully!");
      setTimeout(() => router.push('/auth/signin'), 3000);

    } catch (error: any) {
      console.error('Registration error:', error);
      if (error.details) {
        console.error('Error details:', error.details);
      }
      setError(error.message || 'An error occurred during signup');
    } finally {
      setIsLoading(false);
    }
  };

  function handleSocialSignup(arg0: string): void {
    throw new Error('Function not implemented.');
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 border-red-500">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-10 shadow-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create your account</h2>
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
              className="appearance-none rounded relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white"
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
              className="appearance-none rounded relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-black focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              className="appearance-none rounded relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white"
              placeholder="Password"
              value={password}
              onChange={handlePasswordChange}
            />
          </div>
          {passwordStrength && (
            <div className="text-sm">
              <p className={`font-semibold ${passwordStrength.score < 3 ? 'text-red-500' : 'text-green-500'
                }`}>
                Password strength: {['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'][passwordStrength.score]}
              </p>
              {passwordStrength.feedback.warning && (
                <p className="text-yellow-500">{passwordStrength.feedback.warning}</p>
              )}
              {passwordStrength.feedback.suggestions.map((suggestion, index) => (
                <p key={index} className="text-gray-600">{suggestion}</p>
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
              className="appearance-none rounded relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm bg-white"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {/* Error and Success Messages */}
          {error && <p className="text-red-500">{error}</p>}
          {success && <p className="text-green-500">{success}</p>}

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-gray-100 px-2 text-gray-500">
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
        <div className="text-center text-sm text-indigo-600 hover:text-indigo-500">
          Already have an account?
          <Link href="/auth/signin" className="hover:underline ">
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