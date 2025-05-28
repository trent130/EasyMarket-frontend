'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TestAuthPage() {
  const { user, isAuthenticated, loading, login, logout } = useAuth();
  const [credentials, setCredentials] = useState({
    username_or_email: '',
    password: ''
  });
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<any>({});

  // Update debug info every second
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (typeof window !== 'undefined') {
        setDebugInfo({
          timestamp: new Date().toLocaleTimeString(),
          localStorage_token: localStorage.getItem('token') ? 'exists' : 'not found',
          localStorage_user: localStorage.getItem('user') ? 'exists' : 'not found',
          context_isAuthenticated: isAuthenticated,
          context_user: user ? user.username || user.email : 'null',
          context_loading: loading
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated, user, loading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setError(null);

    try {
      await login(credentials.username_or_email, credentials.password);
      console.log('Login successful!');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      console.error('Login error:', err);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      console.log('Logout successful!');
    } catch (err: any) {
      console.error('Logout error:', err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2">Loading auth state...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              Authentication Test
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Auth Status */}
            <div className="bg-gray-100 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Auth Status:</h3>
              <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
              <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
              {user && (
                <div className="mt-2">
                  <p><strong>User:</strong> {user.username || user.email}</p>
                  <p><strong>ID:</strong> {user.id}</p>
                </div>
              )}
            </div>

            {/* Login Form */}
            {!isAuthenticated && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="username_or_email">Username or Email</Label>
                  <Input
                    id="username_or_email"
                    name="username_or_email"
                    type="text"
                    value={credentials.username_or_email}
                    onChange={handleInputChange}
                    placeholder="Enter username or email"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    value={credentials.password}
                    onChange={handleInputChange}
                    placeholder="Enter password"
                    required
                  />
                </div>
                {error && (
                  <div className="text-red-600 text-sm">{error}</div>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginLoading}
                >
                  {loginLoading ? 'Logging in...' : 'Login'}
                </Button>
              </form>
            )}

            {/* Logout Button */}
            {isAuthenticated && (
              <div className="space-y-4">
                <div className="text-green-600 text-center">
                  ✅ You are logged in!
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="w-full"
                >
                  Logout
                </Button>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 p-4 rounded-lg text-sm">
              <h4 className="font-semibold mb-2">Test Instructions:</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>Try "🎭 Simulate Login" first - this should work</li>
                <li>Try real login with your credentials</li>
                <li>Watch console logs for detailed debugging</li>
                <li>If real login works, test page refresh</li>
                <li>Check if auth state persists across tabs</li>
              </ol>
              <div className="mt-2 p-2 bg-yellow-100 rounded">
                <strong>Debug Focus:</strong> If simulation works but real login doesn't,
                the issue is in the login API call or token handling.
              </div>
            </div>

            {/* Real-time Debug Info */}
            <div className="bg-yellow-50 p-4 rounded-lg text-sm">
              <h4 className="font-semibold mb-2">Real-time Debug Info:</h4>
              <div className="space-y-1 font-mono text-xs">
                <p><strong>Timestamp:</strong> {debugInfo.timestamp}</p>
                <p><strong>LocalStorage Token:</strong> {debugInfo.localStorage_token}</p>
                <p><strong>LocalStorage User:</strong> {debugInfo.localStorage_user}</p>
                <p><strong>Context isAuthenticated:</strong> {String(debugInfo.context_isAuthenticated)}</p>
                <p><strong>Context User:</strong> {debugInfo.context_user}</p>
                <p><strong>Context Loading:</strong> {String(debugInfo.context_loading)}</p>
              </div>
            </div>

            {/* Manual Refresh Button */}
            <div className="bg-red-50 p-4 rounded-lg text-sm">
              <h4 className="font-semibold mb-2">Manual Tests:</h4>
              <div className="space-y-2">
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  🔄 Reload Page (Test Persistence)
                </Button>
                <Button
                  onClick={() => {
                    console.log('=== MANUAL DEBUG ===');
                    console.log('localStorage token:', localStorage.getItem('token'));
                    console.log('localStorage user:', localStorage.getItem('user'));
                    console.log('Context state:', { isAuthenticated, user, loading });
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  🐛 Log Debug Info to Console
                </Button>
                <Button
                  onClick={() => {
                    // Test localStorage directly
                    const testToken = 'test-token-' + Date.now();
                    const testUser = JSON.stringify({ username: 'test', id: 1 });
                    localStorage.setItem('token', testToken);
                    localStorage.setItem('user', testUser);
                    console.log('Test data set in localStorage');
                    console.log('Token:', localStorage.getItem('token'));
                    console.log('User:', localStorage.getItem('user'));
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  🧪 Test localStorage Set
                </Button>
                <Button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    console.log('Test data cleared from localStorage');
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  🗑️ Clear localStorage
                </Button>
                <Button
                  onClick={() => {
                    // Simulate a real login scenario
                    const testToken = 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.test';
                    const testUser = JSON.stringify({
                      username: 'testuser',
                      email: 'test@example.com',
                      id: 1
                    });
                    localStorage.setItem('token', testToken);
                    localStorage.setItem('user', testUser);
                    console.log('Simulated login data set');
                    console.log('Now reload the page to test persistence');
                  }}
                  variant="default"
                  size="sm"
                  className="w-full"
                >
                  🎭 Simulate Login & Test Reload
                </Button>
                <Button
                  onClick={async () => {
                    console.log('=== BACKEND CONNECTIVITY TEST ===');
                    try {
                      const response = await fetch('http://localhost:8000/api/users/auth/signin/', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ test: 'connectivity' })
                      });
                      console.log('Backend response status:', response.status);
                      console.log('Backend is reachable');
                      if (response.status === 400) {
                        console.log('✅ Backend is running (400 = bad request is expected)');
                      }
                    } catch (error) {
                      console.error('❌ Backend connectivity failed:', error);
                      console.log('Make sure your Django backend is running on port 8000');
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  🔌 Test Backend Connectivity
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
