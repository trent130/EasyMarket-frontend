# Authentication Flow

This document describes the authentication flow in our Django-backed Next.js application.

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Django
    participant Database

    User->>Frontend: Enter Credentials
    Frontend->>Django: POST /auth/login
    Django->>Database: Validate Credentials
    Database-->>Django: Credentials Valid
    Django->>Django: Generate JWT Token
    Django-->>Frontend: Return User & Token
    Frontend->>Frontend: Store Token in localStorage
    Frontend->>Django: Request Protected Resource
    Note over Frontend,Django: Include Bearer Token
    Django->>Django: Validate Token
    Django-->>Frontend: Return Resource
    Frontend-->>User: Display Resource

    Note over User,Database: Password Reset Flow
    User->>Frontend: Request Password Reset
    Frontend->>Django: POST /auth/password/reset
    Django->>User: Send Reset Email
    User->>Frontend: Click Reset Link
    Frontend->>Django: POST /auth/password/reset/confirm
    Django->>Database: Update Password
    Django-->>Frontend: Password Updated

    Note over User,Database: Security Questions
    User->>Frontend: Set Security Questions
    Frontend->>Django: POST /auth/security-questions
    Django->>Database: Store Questions
    Database-->>Django: Confirm Storage
    Django-->>Frontend: Questions Saved
```

## Authentication API Endpoints

All authentication-related functionality is handled through the following endpoints:

### Basic Authentication
- `POST /auth/login` - Login with email and password
- `POST /auth/register` - Register new user
- `POST /auth/logout` - Logout user
- `GET /auth/me` - Get current user info

### Security Questions
- `GET /auth/security-questions` - Check if user has set security questions
- `POST /auth/security-questions` - Set security questions
- `POST /auth/security-questions/verify` - Verify security question answers

### Session Management
- `GET /auth/sessions` - List active sessions
- `DELETE /auth/sessions/:id` - Terminate specific session
- `DELETE /auth/sessions` - Terminate all sessions

### Password Management
- `POST /auth/change-password` - Change password (requires old password)
- `POST /auth/password/reset` - Request password reset
- `POST /auth/password/reset/confirm` - Reset password with token

## Frontend Implementation

The frontend uses the `authApi` service to interact with these endpoints:

```typescript
// Example usage of authApi
const handleLogin = async (credentials: LoginCredentials) => {
  try {
    const user = await authApi.login(credentials);
    // User is now logged in
  } catch (error) {
    // Handle login error
  }
};
```

## Security Features

1. **JWT Authentication**
   - Tokens are stored in localStorage
   - Automatically included in API requests
   - Token expiration handled by Django

2. **Session Management**
   - Multiple device sessions supported
   - Ability to terminate individual sessions
   - Session tracking with device and IP information

3. **Password Security**
   - Password reset via email
   - Password change requires current password
   - Password history and complexity handled by Django

4. **Security Questions**
   - Additional account recovery method
   - Required for sensitive operations
   - Answers stored securely in Django

## Error Handling

The API returns standardized error responses:
- 401 - Unauthorized (invalid/expired token)
- 403 - Forbidden (insufficient permissions)
- 404 - Not Found
- 422 - Validation Error
- 500 - Server Error

## Notes

- All security-critical operations are handled by the Django backend
- Frontend only manages token storage and API communication
- Session state is maintained through JWT tokens
- No sensitive data is stored in the frontend except the JWT token
