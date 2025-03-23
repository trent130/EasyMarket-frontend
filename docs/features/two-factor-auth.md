# Two-Factor Authentication (2FA)

This document describes the two-factor authentication implementation in our Next.js frontend application, which integrates with our Django backend for secure 2FA handling.

## Overview

Two-factor authentication adds an extra layer of security to user accounts by requiring a second form of verification in addition to the password. In our application, 2FA is handled entirely by the Django backend, with the frontend providing the necessary UI components and API integration.

## Features

- Email-based 2FA codes
- Backup codes generation and management
- Device remember functionality
- 2FA setup and configuration
- 2FA recovery options

## Implementation

### 2FA API Integration

```typescript
// Two-factor authentication service
export const twoFactorApi = {
  // 2FA setup
  async enable2FA(): Promise<{ secret: string; qrCode: string }>,
  async verify2FASetup(code: string): Promise<void>,
  async disable2FA(code: string): Promise<void>,

  // 2FA verification
  async verify2FACode(code: string): Promise<{ token: string }>,
  async resend2FACode(): Promise<void>,

  // Backup codes
  async generateBackupCodes(): Promise<string[]>,
  async verifyBackupCode(code: string): Promise<{ token: string }>,

  // Device management
  async getTrustedDevices(): Promise<Device[]>,
  async removeTrustedDevice(deviceId: string): Promise<void>
};
```

### Usage Examples

#### Enable 2FA
```typescript
const handle2FASetup = async () => {
  try {
    // Get 2FA setup data
    const { secret, qrCode } = await twoFactorApi.enable2FA();
    
    // Display QR code and secret to user
    setQRCode(qrCode);
    setSecret(secret);
    
    // Verify setup with code from authenticator app
    await twoFactorApi.verify2FASetup(code);
    
    // 2FA enabled successfully
  } catch (error) {
    // Handle setup error
  }
};
```

#### Verify 2FA Code
```typescript
const handle2FAVerification = async (code: string) => {
  try {
    const { token } = await twoFactorApi.verify2FACode(code);
    // Store token and complete login
  } catch (error) {
    // Handle verification error
  }
};
```

## User Flow

1. User enables 2FA in account settings
2. Backend generates secret and QR code
3. User scans QR code with authenticator app
4. User verifies setup with code from app
5. 2FA is now required for future logins
6. Backup codes are generated for recovery

## Frontend Components

### 2FA Setup Component
```typescript
const TwoFactorSetup = () => {
  const [step, setStep] = useState<'initial' | 'qr' | 'verify'>('initial');
  const [qrCode, setQRCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');

  const handleSetup = async () => {
    try {
      const { qrCode, secret } = await twoFactorApi.enable2FA();
      setQRCode(qrCode);
      setSecret(secret);
      setStep('qr');
    } catch (error) {
      // Handle error
    }
  };

  return (
    <div>
      {/* Render appropriate setup step */}
    </div>
  );
};
```

### 2FA Verification Component
```typescript
const TwoFactorVerification = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleVerify = async () => {
    try {
      const { token } = await twoFactorApi.verify2FACode(code);
      // Complete login with token
    } catch (error) {
      setError('Invalid code');
    }
  };

  return (
    <div>
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter 2FA code"
      />
      <button onClick={handleVerify}>Verify</button>
      {error && <p>{error}</p>}
    </div>
  );
};
```

## Error Handling

### Common Error Cases
- Invalid 2FA code
- Expired 2FA code
- Setup verification failed
- Network errors
- Backend validation errors

### Error Response Format
```typescript
interface TwoFactorError {
  code: string;
  message: string;
  details?: {
    remainingAttempts?: number;
    timeoutSeconds?: number;
  };
}
```

## Security Considerations

1. All 2FA secrets and verification logic are handled by the Django backend
2. Frontend only manages UI and API communication
3. Backup codes are generated and validated by the backend
4. Rate limiting is enforced by the backend
5. Device trust tokens are securely stored

## Configuration

### Environment Variables
```
NEXT_PUBLIC_2FA_ENABLED=true
NEXT_PUBLIC_2FA_ATTEMPTS_LIMIT=3
NEXT_PUBLIC_2FA_CODE_EXPIRY=300
```

## Notes

1. 2FA implementation follows TOTP standard (RFC 6238)
2. Compatible with standard authenticator apps (Google Authenticator, Authy, etc.)
3. Backup codes are one-time use only
4. Device trust expires after 30 days
5. Rate limiting applies to all 2FA-related endpoints

## Supported 2FA Methods

1. Time-based One-Time Password (TOTP)
2. WebAuthn (for supported devices)

## TOTP Implementation

Time-based One-Time Password (TOTP) is an algorithm that generates a one-time password which uses the current time as a source of uniqueness.

### Setup Process

1. User navigates to 2FA settings in their profile
2. User chooses to enable TOTP
3. System generates a secret key
4. System displays a QR code and the secret key to the user
5. User scans the QR code with their authenticator app (e.g., Google Authenticator, Authy)
6. User enters the current TOTP code to verify setup
7. System validates the code and enables TOTP for the user's account

### Authentication Process

1. User enters their username and password
2. If correct, the system prompts for the TOTP code
3. User enters the current code from their authenticator app
4. System validates the code
5. If valid, the user is granted access

## WebAuthn Implementation

WebAuthn (Web Authentication) is a web standard published by the World Wide Web Consortium (W3C). It allows servers to register and authenticate users using public key cryptography instead of a password.

### Setup Process

1. User navigates to 2FA settings in their profile
2. User chooses to enable WebAuthn
3. System initiates the WebAuthn registration process
4. User's browser prompts them to create a new credential (e.g., using a security key or biometric)
5. User completes the credential creation process
6. Browser sends the credential public key and other registration data to the server
7. Server validates and stores the credential information

### Authentication Process

1. User enters their username
2. System initiates the WebAuthn authentication process
3. User's browser prompts them to use their WebAuthn method (e.g., touch their security key or use biometric)
4. User completes the authentication
5. Browser sends the authentication data to the server
6. Server validates the authentication and grants access if valid

## Backup Codes

To ensure users don't lose access to their accounts, we provide backup codes when 2FA is enabled.

1. System generates a set of one-time use backup codes
2. User is prompted to save these codes securely
3. If a user loses access to their 2FA method, they can use a backup code to gain access
4. Once a backup code is used, it becomes invalid

## Security Considerations

- TOTP secrets and WebAuthn credential information are stored securely and encrypted
- Failed 2FA attempts are logged and count towards account lockout thresholds
- Users are notified via email when 2FA is enabled, disabled, or when backup codes are used
- 2FA can be required for sensitive operations (e.g., changing password, disabling 2FA)

## Disabling 2FA

1. User navigates to 2FA settings in their profile
2. User chooses to disable 2FA
3. System requires re-authentication and possibly additional verification
4. If verified, 2FA is disabled for the account

For more details on the API endpoints related to two-factor authentication, please refer to the [API Documentation](../api/README.md).

