# Security Documentation

This document outlines the security measures implemented in our Next.js frontend application, which works in conjunction with our Django backend.

## Authentication

### JWT-Based Authentication
- All authentication is handled through JWT tokens
- Tokens are stored in localStorage
- Automatically included in API requests via Authorization header
- Token expiration and validation handled by Django backend

### Session Management
- Multiple concurrent sessions supported
- Each session tracked with device and IP information
- Ability to view and terminate individual sessions
- Force logout from all devices option available

### Password Security
- Password requirements enforced by Django backend
- Password history maintained by backend
- Secure password reset flow via email
- Password change requires current password verification

### Security Questions
- Additional account recovery method
- Required for sensitive operations
- Answers stored securely in Django backend
- Verification required for password reset

## Frontend Security Measures

### API Communication
```typescript
// All API calls are centralized through the apiClient
import { apiClient } from '@/services/api-client';

// Automatic token inclusion in requests
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic handling of authentication errors
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      clearAuthData();
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);
```

### Data Storage
- No sensitive data stored in frontend except JWT token
- Token stored in localStorage for persistence
- Session data managed by backend
- User preferences stored in backend

### Error Handling
- Standardized error responses
- No sensitive information in error messages
- Proper handling of authentication errors
- Rate limiting handled by backend

## Security Best Practices

### API Requests
- All requests use HTTPS
- Authentication token included in Authorization header
- No sensitive data in URL parameters
- Request validation handled by backend

### Form Security
- Input validation on both frontend and backend
- CSRF protection handled by Django
- Rate limiting on authentication attempts
- Proper error handling and user feedback

### Route Protection
- Protected routes require authentication
- Role-based access control
- Automatic redirect to login for unauthorized access
- Session validation on sensitive operations

## Development Guidelines

1. **API Integration**
   - Use the `authApi` service for all auth operations
   - Never store sensitive data in frontend state
   - Always handle authentication errors
   - Validate input before sending to API

2. **Security Headers**
   ```typescript
   // Example of required headers
   const headers = {
     'Content-Type': 'application/json',
     'Authorization': `Bearer ${token}`,
   };
   ```

3. **Error Handling**
   ```typescript
   try {
     const response = await authApi.login(credentials);
     // Handle success
   } catch (error) {
     // Handle error without exposing sensitive details
     handleError(error);
   }
   ```

4. **Protected Routes**
   ```typescript
   // Example of protected route
   const ProtectedRoute = ({ children }) => {
     const { user, loading } = useAuth();
     
     if (loading) return <LoadingSpinner />;
     if (!user) return <Navigate to="/login" />;
     
     return children;
   };
   ```

## Security Checklist

- [ ] Use HTTPS for all API communication
- [ ] Implement proper token storage
- [ ] Handle authentication errors
- [ ] Validate input data
- [ ] Protect sensitive routes
- [ ] Implement proper error handling
- [ ] Use security questions for recovery
- [ ] Monitor session activity
- [ ] Implement password policies
- [ ] Regular security audits

## Notes

1. All security-critical operations are handled by the Django backend
2. Frontend focuses on proper integration and user experience
3. Regular security audits should be performed
4. Keep dependencies updated for security patches
5. Follow Django security best practices

