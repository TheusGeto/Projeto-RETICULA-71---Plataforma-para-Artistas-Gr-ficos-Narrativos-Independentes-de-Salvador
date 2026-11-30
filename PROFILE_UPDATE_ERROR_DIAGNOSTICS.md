# Profile Update Error Diagnostics - Error Messages Guide

**Date:** May 11, 2026

---

## Error Detection Guide

This guide helps identify what error message means and what is causing it.

---

## Frontend Error Messages

### Error #1: "Falha ao atualizar perfil."

**Where it appears:** In browser alert after clicking save  
**Likely causes:**
1. **Network error** - Backend not responding
   - Check: Is backend running on port 3000?
   - Check: `npm run dev` in reticula71-backend folder
   - Check: Network tab in DevTools shows 404 or connection refused

2. **Authentication error** - Token is invalid/expired
   - Check: Open DevTools Console
   - Look for: "Token inválido ou expirado."
   - Fix: Log out and log back in

3. **Server error** - Backend crashed or database error
   - Check: Backend console for errors
   - Look for: `Error updating user:` in backend logs
   - Check: Is database running?

4. **Request body too large** - Image data URLs exceed limits
   - Check: DevTools Network tab → PUT request → Payload size
   - If payload > 5MB, this is the problem
   - Fix: Use FIX #3 (image size validation)

5. **Malformed JSON** - Field names don't match
   - Check: Backend logs for "SyntaxError"
   - Check: DevTools Network tab → Preview tab shows response
   - Fix: Ensure field names match backend expectations

---

### Error #2: "Não foi possível efetuar login."

**Where it appears:** At login screen  
**Likely causes (not profile update related but relevant for auth):**
1. Token is expired
2. JWT_SECRET in backend doesn't match
3. Database connection lost

---

## Backend Error Messages (In Server Console)

### Error: "Erro ao atualizar usuário."

**Reason:** Generic catch-all error  
**What to check:**
1. Check full error stack trace above the message
2. Look for:
   - `Unique constraint failed` - Username or email already exists
   - `Expected type` - Wrong data type sent
   - `Field does not exist` - Typo in field name
   - `Connection refused` - Database not running

### Example Error Log:

```
Error updating user: {
  userId: 'abc-123',
  errorName: 'PrismaClientValidationError',
  errorMessage: 'Unknown field `artist_name` for type User',
  timestamp: '2026-05-11T10:30:00Z'
}
```

**What this means:**
- Backend sent `artist_name` field to Prisma
- But Prisma schema doesn't have this field
- Check: Prisma schema field names match backend mapping

---

## Specific Error Scenarios

### Scenario 1: Data Sizes Show User's Data Disappeared

**Symptoms:**
- User had bio: "I'm an artist"
- After editing name, bio is now empty

**Cause:** Backend BUG #1 - `?? undefined` pattern  
**Evidence in logs:** No errors shown, but database data is NULL  
**Test query:**
```sql
SELECT bio, about, gender FROM users WHERE id = 'user-id';
-- Result: NULL, NULL, NULL (if edited)
```

**Fix:** Apply FIX #1

---

### Scenario 2: Avatar/Banner Upload Hangs (Timeout)

**Symptoms:**
- User uploads image
- Page hangs for 30+ seconds
- "Falha ao atualizar perfil." error appears

**Cause:** Frontend BUG #1 - Large base64 strings  
**Evidence in DevTools:**
- Network tab shows PUT request is still "pending"
- Request size > 2MB
- No response from server

**Test in browser console:**
```javascript
// Check payload size
const payload = { /* your payload */ };
console.log(JSON.stringify(payload).length); // Should be < 1MB
```

**Fix:** Apply FIX #3

---

### Scenario 3: Form Fields Are Empty When Opening EditProfile

**Symptoms:**
- User opens EditProfile
- Bio field shows "Conte um pouco sobre você..." (placeholder)
- User's existing bio is not visible
- User saves empty form, bio is deleted

**Cause:** Frontend BUG #4 - Form not pre-populated  
**Evidence:**
- Check EditProfile.tsx line 43: `const [about, setAbout] = useState('');`
- Should be: `const [about, setAbout] = useState(user.about || '');`

**Fix:** Apply FIX #2

---

### Scenario 4: Social Links Don't Save

**Symptoms:**
- User adds Instagram profile
- Saves the profile
- Page refreshes, Instagram link is gone

**Cause:** Could be multiple issues:
1. Frontend sends socialLinks but backend doesn't save (Apply FIX #1)
2. JSON.stringify/parse issue
3. socialLinks not included in mapUser response

**Debug steps:**
1. Open DevTools Network tab
2. Click Save Profile
3. Click the PUT request
4. Check "Request" tab - is socialLinks included?
5. Check "Response" tab - is socialLinks in response?
6. Check "Console" tab - are there any JavaScript errors?

---

### Scenario 5: "Você não pode editar outro usuário."

**Symptoms:**
- User gets 403 Forbidden error when trying to save

**Cause:** `req.userId !== id` check in backend  
**Reasons:**
1. Token doesn't contain user ID
2. URL has wrong user ID
3. Token is from different user

**Evidence in backend logs:**
```
if (req.userId !== id) {
  return res.status(403).json({ error: 'Você não pode editar outro usuário.' });
}
// req.userId: undefined or "user-a"
// id from URL: "user-b"
```

**Check:**
1. Are you logged in as the correct user?
2. Did token get corrupted?
3. Test: Check localStorage.getItem('@reticula71:token') in DevTools Console

---

### Scenario 6: "Token de autenticação não fornecido."

**Symptoms:**
- Profile won't update
- Error: "Token de autenticação não fornecido."

**Cause:** Token not being sent in request header  
**Evidence in DevTools Network tab:**
- Request headers don't include `Authorization: Bearer ...`

**Check:**
```javascript
// In DevTools Console, run:
localStorage.getItem('@reticula71:token')
// Should return: eyJhbGciOiJIUzI1NiIs... (long string)
// If it returns: null, you need to log in again
```

**Backend check:**
```typescript
// In data.ts authenticate middleware
const authHeader = req.headers.authorization;
// authHeader is undefined or doesn't have "Bearer "
```

**Fix:** 
1. Log out and log back in
2. Or check `getAuthHeaders()` in api.ts is being called

---

### Scenario 7: Image Upload Shows Error "Imagem muito grande!"

**Symptoms:**
- User selects an image
- Alert appears: "Imagem muito grande! Máximo 2MB."

**Cause:** File size exceeds limit (or data URL limit)  
**Evidence:**
- File size shown in browser file picker is large
- Image dimensions are very high

**Solution:**
1. Compress the image before uploading
2. Or use a smaller image
3. Or resize the image in an image editor

---

## Testing with curl Commands

### Test Backend Avatar/Banner Update:

```bash
# 1. Get a valid token first (login endpoint returns token)
TOKEN="your-jwt-token-here"
USER_ID="your-user-id"

# 2. Test minimal update (just avatar)
curl -X PUT http://localhost:3000/api/users/$USER_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "avatar": "https://example.com/avatar.jpg"
  }'

# 3. Test with all fields
curl -X PUT http://localhost:3000/api/users/$USER_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Name",
    "bio": "New bio",
    "avatar": "https://example.com/avatar.jpg",
    "banner": "https://example.com/banner.jpg",
    "specialties": ["Mangá", "Ilustração"],
    "socialLinks": {
      "instagram": { "url": "username", "show": true }
    }
  }'

# 4. Check if user was updated
curl http://localhost:3000/api/users/$USER_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

## Database Verification Queries

### Check if User Data Was Actually Saved:

```sql
-- View user profile
SELECT id, artist_name, username, avatar, banner, bio, gender, about, specialties, social_links 
FROM users 
WHERE username = 'your_username';

-- Check if fields are NULL (lost data)
SELECT 
  id,
  CASE WHEN bio IS NULL THEN '❌ BIO IS NULL' ELSE '✅ Bio exists' END as bio_status,
  CASE WHEN about IS NULL THEN '❌ ABOUT IS NULL' ELSE '✅ About exists' END as about_status,
  CASE WHEN gender IS NULL THEN '❌ GENDER IS NULL' ELSE '✅ Gender exists' END as gender_status,
  CASE WHEN specialties IS NULL THEN '❌ SPECIALTIES IS NULL' ELSE '✅ Specialties exist' END as specialties_status
FROM users
WHERE username = 'your_username';

-- View specialties (stored as JSON)
SELECT id, specialties FROM users WHERE username = 'your_username';
-- Result should look like: ["Mangá","Ilustração"]
-- If NULL or empty string, data was not saved

-- View social links (stored as JSON)
SELECT id, social_links FROM users WHERE username = 'your_username';
-- Result should look like: {"instagram":{"url":"user","show":true}}
```

---

## Chrome DevTools Debugging

### Step 1: Monitor Network Requests

1. Open DevTools (F12)
2. Go to Network tab
3. Filter by "Fetch/XHR"
4. Click Save Profile in EditProfile
5. Look for PUT request to `/api/users/...`
6. Click it and check:
   - **Request tab** - What fields are being sent?
   - **Response tab** - What did server return?
   - **Console tab** - Any JavaScript errors?

### Step 2: Check Stored Data

```javascript
// In DevTools Console:

// Check stored user data
JSON.parse(localStorage.getItem('reticula71_current_user'))

// Check if token exists
localStorage.getItem('@reticula71:token')

// Manually check the payload being sent (in browser):
// Add logging to EditProfile.tsx handleSave():
console.log('Payload being sent:', updatedUser);
```

### Step 3: Simulate Errors

```javascript
// In DevTools Console, clear token to simulate auth error:
localStorage.removeItem('@reticula71:token');
// Try to save profile → should get 401 error

// Add very large data to simulate size error:
const hugeImage = 'data:image/jpeg;base64,' + 'A'.repeat(5000000);
// Try to save with hugeImage → should see timeout
```

---

## Common Fixes Checklist

### If "Data lost after update":
- [ ] Apply FIX #1 - Backend field update logic
- [ ] Verify: Database still has the data (check with SQL query)
- [ ] Verify: mapUser function returns the data

### If "Avatar upload times out":
- [ ] Apply FIX #3 - Image size validation
- [ ] Check DevTools Network - is payload > 2MB?
- [ ] Check backend console - does server receive the request?

### If "Existing data not shown in form":
- [ ] Apply FIX #2 - Form pre-population
- [ ] Verify: user.specialties, user.about, user.gender exist in User interface
- [ ] Verify: EditProfile receives correct user object

### If "Generic error with no details":
- [ ] Apply FIX #4 - Backend error handling
- [ ] Check backend console for full error stack trace
- [ ] Enable NODE_ENV=development to see detailed errors

### If "Social links don't save":
- [ ] Check: Are socialLinks included in payload?
- [ ] Check: Is mapUser returning socialLinks?
- [ ] Check: Is User interface definition including socialLinks?
- [ ] Apply FIX #1 - Backend field update logic

---

## Recovery Steps

If a user's profile data was corrupted:

1. **As database admin:**
   ```sql
   -- Restore NULL fields to empty strings (not ideal but better than NULL)
   UPDATE users 
   SET 
     bio = COALESCE(bio, ''),
     about = COALESCE(about, ''),
     gender = COALESCE(gender, '')
   WHERE username = 'affected_user';
   ```

2. **Ask user to:**
   - Log out completely
   - Clear browser cache
   - Close and reopen browser
   - Log back in
   - Update profile with correct information

3. **In database, verify:**
   ```sql
   SELECT bio, about, gender FROM users WHERE username = 'affected_user';
   -- Should not show NULL values anymore
   ```

---

## Performance Monitoring

### Monitor Request Sizes:

```javascript
// In DevTools Console, create a function to check payload size:
function checkPayloadSize(data) {
  const sizeInBytes = new Blob([JSON.stringify(data)]).size;
  const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
  console.log(`Payload size: ${sizeInMB}MB (${sizeInBytes} bytes)`);
  return sizeInBytes;
}

// Use it:
const payload = { /* your data */ };
checkPayloadSize(payload);
```

### Monitor Request Times:

```javascript
// In api.ts updateUserProfile:
const startTime = performance.now();
const response = await fetch(...);
const endTime = performance.now();
console.log(`Request took ${endTime - startTime}ms`);
```

---

## Next Steps

After applying the fixes:

1. **Test each scenario** mentioned in "Error Scenarios" section
2. **Check backend logs** for "Error updating user:" messages (should be gone)
3. **Verify database** that data is saved correctly
4. **Check frontend console** that no JavaScript errors appear
5. **Test with different browsers** to ensure compatibility

