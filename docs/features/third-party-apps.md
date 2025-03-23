# Third-Party Apps Integration

This document describes the third-party app integration features in our Next.js frontend application, which integrates with our Django backend for managing third-party application connections.

## Features

- OAuth2 integration with multiple providers
- Social login support
- Third-party app authorization
- API key management
- Connected app permissions

## Implementation

### Third-Party Apps API Integration

```typescript
// Third-party apps service
export const thirdPartyApi = {
  // OAuth operations
  async getOAuthProviders(): Promise<OAuthProvider[]>,
  async initiateOAuth(provider: string): Promise<{ authUrl: string }>,
  async completeOAuth(provider: string, code: string): Promise<OAuthResult>,
  
  // Connected apps
  async getConnectedApps(): Promise<ConnectedApp[]>,
  async revokeAccess(appId: string): Promise<void>,
  async updatePermissions(appId: string, permissions: string[]): Promise<void>,
  
  // API keys
  async generateApiKey(name: string, scopes: string[]): Promise<ApiKey>,
  async listApiKeys(): Promise<ApiKey[]>,
  async revokeApiKey(keyId: string): Promise<void>
};
```

### Types

```typescript
interface OAuthProvider {
  id: string;
  name: string;
  icon: string;
  scopes: string[];
  description: string;
}

interface OAuthResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  scope: string;
}

interface ConnectedApp {
  id: string;
  name: string;
  icon: string;
  permissions: string[];
  lastUsed: string;
  connectedAt: string;
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  scopes: string[];
  createdAt: string;
  lastUsed?: string;
}
```

## Components

### OAuth Login Component
```typescript
const OAuthLogin = () => {
  const [providers, setProviders] = useState<OAuthProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProviders = async () => {
      try {
        const data = await thirdPartyApi.getOAuthProviders();
        setProviders(data);
      } catch (error) {
        setError('Failed to load providers');
      } finally {
        setLoading(false);
      }
    };

    loadProviders();
  }, []);

  const handleOAuth = async (providerId: string) => {
    try {
      const { authUrl } = await thirdPartyApi.initiateOAuth(providerId);
      window.location.href = authUrl;
    } catch (error) {
      setError('Failed to initiate OAuth');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="oauth-providers">
      {providers.map(provider => (
        <button
          key={provider.id}
          onClick={() => handleOAuth(provider.id)}
          className={`oauth-button ${provider.id}`}
        >
          <img src={provider.icon} alt={provider.name} />
          Continue with {provider.name}
        </button>
      ))}
    </div>
  );
};
```

### Connected Apps Component
```typescript
const ConnectedApps = () => {
  const [apps, setApps] = useState<ConnectedApp[]>([]);

  useEffect(() => {
    loadConnectedApps();
  }, []);

  const loadConnectedApps = async () => {
    try {
      const data = await thirdPartyApi.getConnectedApps();
      setApps(data);
    } catch (error) {
      // Handle error
    }
  };

  const handleRevoke = async (appId: string) => {
    try {
      await thirdPartyApi.revokeAccess(appId);
      await loadConnectedApps();
    } catch (error) {
      // Handle error
    }
  };

  return (
    <div className="connected-apps">
      {apps.map(app => (
        <div key={app.id} className="app-card">
          <img src={app.icon} alt={app.name} />
          <h3>{app.name}</h3>
          <p>Connected: {new Date(app.connectedAt).toLocaleDateString()}</p>
          <button onClick={() => handleRevoke(app.id)}>
            Revoke Access
          </button>
        </div>
      ))}
    </div>
  );
};
```

## API Endpoints

### OAuth
- GET /api/oauth/providers - List OAuth providers
- POST /api/oauth/initiate - Start OAuth flow
- POST /api/oauth/callback - Handle OAuth callback

### Connected Apps
- GET /api/apps/connected - List connected apps
- DELETE /api/apps/{appId} - Revoke app access
- PATCH /api/apps/{appId}/permissions - Update app permissions

### API Keys
- POST /api/keys - Generate new API key
- GET /api/keys - List API keys
- DELETE /api/keys/{keyId} - Revoke API key

## Error Handling

### Common Error Cases
- OAuth authorization errors
- Invalid callback parameters
- Permission validation errors
- Rate limiting errors
- Invalid API key errors

### Error Response Format
```typescript
interface ThirdPartyError {
  code: string;
  message: string;
  details?: {
    provider?: string;
    reason?: string;
  };
}
```

## Security Considerations

1. OAuth state parameter validation
2. PKCE for OAuth flows
3. Secure API key storage
4. Permission scope validation
5. Rate limiting for API key usage

## Configuration

### Environment Variables
```
NEXT_PUBLIC_OAUTH_PROVIDERS=google,github,facebook
NEXT_PUBLIC_OAUTH_SCOPES=profile,email
NEXT_PUBLIC_API_KEY_EXPIRY_DAYS=90
```

## Notes

1. OAuth flows are handled by the Django backend
2. Frontend manages OAuth redirects and callbacks
3. API keys are stored securely in the database
4. Connected apps are regularly audited
5. Permission scopes are strictly enforced

