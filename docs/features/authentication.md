# Authentication Features

This document describes the authentication features available in our Next.js frontend application, which integrates with our Django backend.

## Core Features

### User Authentication
- Email and password-based login
- User registration with validation
- Secure password reset flow
- Session management across devices

### Security Questions
- Additional account security
- Required for sensitive operations
- Customizable questions and answers
- Used in account recovery

### Session Management
- View active sessions
- Terminate individual sessions
- Force logout from all devices
- Session tracking with device info

### Password Management
- Secure password change
- Password reset via email
- Password history tracking
- Password complexity requirements

## Implementation

### Authentication API
```typescript
// Authentication service
export const authApi = {
  // Basic auth operations
  async login(credentials: LoginCredentials): Promise<User>
  async register(data: RegisterData): Promise<User>
  async logout(): Promise<void>
  async me(): Promise<User>

  // Security questions
  async checkSecurityQuestions(): Promise<{ hasSecurityQuestions: boolean }>
  async setSecurityQuestions(questions: SecurityQuestion[]): Promise<void>
  async verifySecurityQuestions(answers: SecurityQuestion[]): Promise<boolean>

  // Session management
  async getSessions(): Promise<Session[]>
  async terminateSession(sessionId: string): Promise<void>
  async terminateAllSessions(): Promise<void>

  // Password management
  async changePassword(oldPassword: string, newPassword: string): Promise<void>
  async requestPasswordReset(email: string): Promise<void>
  async resetPassword(token: string, newPassword: string): Promise<void>
};
```

### Usage Examples

#### Login
```typescript
const handleLogin = async (credentials: LoginCredentials) => {
  try {
    const user = await authApi.login(credentials);
    // Handle successful login
  } catch (error) {
    // Handle login error
  }
};
```

#### Security Questions
```typescript
const handleSetSecurityQuestions = async (questions: SecurityQuestion[]) => {
  try {
    await authApi.setSecurityQuestions(questions);
    // Questions set successfully
  } catch (error) {
    // Handle error
  }
};
```

#### Session Management
```typescript
const handleTerminateSession = async (sessionId: string) => {
  try {
    await authApi.terminateSession(sessionId);
    // Session terminated
  } catch (error) {
    // Handle error
  }
};
```

## Integration Points

### Protected Routes
```typescript
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" />;
  
  return children;
};
```

### Auth Context
```typescript
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const user = await authApi.me();
        setUser(user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

## Configuration

### API Client Setup
```typescript
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## Error Handling

### Standard Error Responses
- 401 - Unauthorized
- 403 - Forbidden
- 404 - Not Found
- 422 - Validation Error
- 500 - Server Error

### Error Handling Example
```typescript
const handleError = (error: any) => {
  if (error.response?.status === 401) {
    // Handle unauthorized
    return;
  }
  
  if (error.response?.status === 422) {
    // Handle validation errors
    return;
  }
  
  // Handle other errors
};
```

## Notes

1. All authentication logic is handled by the Django backend
2. Frontend only manages token storage and API communication
3. Security questions are required for sensitive operations
4. Session management allows for multiple device support
5. Password policies are enforced by the backend

