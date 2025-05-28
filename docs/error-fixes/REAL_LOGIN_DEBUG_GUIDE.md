# Real Login Debug Guide

## Current Status
✅ **Simulation Login**: Works perfectly - auth state persists after reload  
❌ **Real Login**: Doesn't persist - auth state lost on reload

## This Confirms
- localStorage persistence mechanism is working correctly
- AuthContext initialization is working correctly  
- The issue is specifically in the **real login process**

## Debugging Steps

### Step 1: Test Real Login Process
1. Go to `http://localhost:3000/test-auth`
2. Open browser console (F12)
3. Try to login with real credentials
4. Watch for these specific console messages:

#### Expected Success Flow:
```
AuthContext: Attempting login for: [your-email]
AuthAPI: Making login request
AuthAPI: Login response status: 200
AuthContext: Login API call successful
AuthContext: Token in storage immediately after login: true
AuthContext: Attempting to fetch user profile...
AuthContext: User profile fetched after login
AuthContext: Auth state set after login - isAuthenticated: true
```

#### Possible Failure Points:

**A) Login API Call Fails:**
```
AuthAPI: Login error: { status: 401, data: {...}, message: "..." }
```
- **Solution**: Check credentials, backend status, network

**B) No Token in Response:**
```
AuthAPI: No access token in response
```
- **Solution**: Check backend login response format

**C) Token Not Stored:**
```
AuthContext: Token in storage immediately after login: false
```
- **Solution**: Check `setAuthToken` function

**D) Profile Fetch Fails:**
```
AuthContext: Failed to fetch profile after login: [error]
```
- **Solution**: Check `/users/auth/me/` endpoint

### Step 2: Check Network Tab
1. Open Network tab in browser dev tools
2. Try login
3. Check these requests:

#### Login Request (`/users/auth/signin/`):
- **Status**: Should be 200
- **Response**: Should contain `access` or `token` field
- **Example**: `{ "access": "eyJ...", "refresh": "eyJ..." }`

#### Profile Request (`/users/auth/me/`):
- **Status**: Should be 200  
- **Headers**: Should include `Authorization: Bearer [token]`
- **Response**: Should contain user data

### Step 3: Backend Verification
Check if your backend is running and accessible:

```bash
# Test login endpoint directly
curl -X POST http://localhost:8000/api/users/auth/signin/ \
  -H "Content-Type: application/json" \
  -d '{"username_or_email":"your-email","password":"your-password"}'

# Test profile endpoint (replace TOKEN with actual token)
curl -X GET http://localhost:8000/api/users/auth/me/ \
  -H "Authorization: Bearer TOKEN"
```

### Step 4: Common Issues & Solutions

#### Issue 1: Backend Not Running
**Symptoms**: Network errors, connection refused
**Solution**: Start your Django backend server

#### Issue 2: Wrong Credentials
**Symptoms**: 401 Unauthorized on login
**Solution**: Verify username/email and password

#### Issue 3: CORS Issues
**Symptoms**: CORS errors in console
**Solution**: Check Django CORS settings

#### Issue 4: Token Format Mismatch
**Symptoms**: "No access token received" error
**Solution**: Check if backend returns `access` vs `token` field

#### Issue 5: Profile Endpoint 401
**Symptoms**: Login succeeds but profile fetch fails
**Solution**: Check if token is properly set in Authorization header

### Step 5: Quick Fixes to Try

#### Fix 1: Check Token Field Name
The login API expects either `access` or `token` field. Check your backend response.

#### Fix 2: Verify Endpoint URLs
Ensure these endpoints exist in your backend:
- `POST /users/auth/signin/` - Login
- `GET /users/auth/me/` - Get profile

#### Fix 3: Check Authorization Header
The profile request should include: `Authorization: Bearer [your-token]`

### Step 6: Test with Postman/curl
If the frontend isn't working, test the backend directly:

1. **Login**: POST to `/users/auth/signin/`
2. **Copy token** from response
3. **Get profile**: GET to `/users/auth/me/` with Authorization header
4. **Verify** both requests work

### Step 7: Report Results
After testing, report:
1. **Console logs** from the login attempt
2. **Network tab** screenshots showing request/response
3. **Specific error messages** you see
4. **Backend status** (running/not running)

This will help identify the exact point where the real login process is failing.
