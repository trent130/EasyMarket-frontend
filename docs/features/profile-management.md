# Profile Management

This document describes the profile management features in our Next.js frontend application, which integrates with our Django backend for user profile management.

## Features

- View and edit user profile information
- Update profile picture
- Manage notification preferences
- View activity history
- Manage connected accounts
- Update security settings

## Implementation

### Profile API Integration

```typescript
// Profile management service
export const profileApi = {
  // Profile operations
  async getProfile(): Promise<UserProfile>,
  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile>,
  async uploadProfilePicture(file: File): Promise<{ url: string }>,
  async deleteProfilePicture(): Promise<void>,

  // Notification preferences
  async getNotificationPreferences(): Promise<NotificationPreferences>,
  async updateNotificationPreferences(prefs: Partial<NotificationPreferences>): Promise<NotificationPreferences>,

  // Activity history
  async getActivityHistory(params: ActivityParams): Promise<PaginatedResponse<Activity>>,
  
  // Connected accounts
  async getConnectedAccounts(): Promise<ConnectedAccount[]>,
  async linkAccount(provider: string): Promise<void>,
  async unlinkAccount(accountId: string): Promise<void>
};
```

### Types

```typescript
interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  timezone: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationPreferences {
  email: boolean;
  push: boolean;
  marketing: boolean;
  security: boolean;
  updates: boolean;
}

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  metadata: Record<string, any>;
}

interface ConnectedAccount {
  id: string;
  provider: string;
  email: string;
  connected: string;
}
```

## Components

### Profile Form Component
```typescript
const ProfileForm = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await profileApi.getProfile();
        setProfile(data);
      } catch (error) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSubmit = async (data: Partial<UserProfile>) => {
    try {
      const updated = await profileApi.updateProfile(data);
      setProfile(updated);
      // Show success message
    } catch (error) {
      // Handle error
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <form onSubmit={handleSubmit}>
      {/* Profile form fields */}
    </form>
  );
};
```

### Profile Picture Component
```typescript
const ProfilePicture = () => {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      const { url } = await profileApi.uploadProfilePicture(file);
      // Update avatar URL
    } catch (error) {
      // Handle error
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {/* Profile picture upload UI */}
    </div>
  );
};
```

## API Endpoints

### Profile Management
- GET /api/profile - Get user profile
- PATCH /api/profile - Update user profile
- POST /api/profile/avatar - Upload profile picture
- DELETE /api/profile/avatar - Remove profile picture

### Notification Preferences
- GET /api/profile/notifications - Get notification preferences
- PATCH /api/profile/notifications - Update notification preferences

### Activity History
- GET /api/profile/activity - Get activity history
- GET /api/profile/activity/{id} - Get specific activity details

### Connected Accounts
- GET /api/profile/connected-accounts - List connected accounts
- POST /api/profile/connected-accounts - Link new account
- DELETE /api/profile/connected-accounts/{id} - Unlink account

## Error Handling

### Common Error Cases
- Validation errors
- File upload errors
- Network errors
- Authorization errors

### Error Response Format
```typescript
interface ProfileError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, any>;
}
```

## Security Considerations

1. Profile updates require authentication
2. Sensitive fields are validated server-side
3. File uploads are restricted by type and size
4. Activity history is paginated
5. Connected accounts require OAuth verification

## Configuration

### Environment Variables
```
NEXT_PUBLIC_MAX_UPLOAD_SIZE=5242880
NEXT_PUBLIC_ALLOWED_FILE_TYPES=image/jpeg,image/png
NEXT_PUBLIC_OAUTH_PROVIDERS=google,github
```

## Notes

1. All profile data is stored and validated by the Django backend
2. Frontend handles form validation and file upload UI
3. Activity history is retained for 30 days
4. Profile pictures are stored in cloud storage
5. Connected accounts use OAuth 2.0 for authentication

