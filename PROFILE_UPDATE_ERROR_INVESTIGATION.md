# Complete Profile Update Error Investigation - AxéLab

**Date:** May 11, 2026  
**Status:** 🔴 CRITICAL ISSUES FOUND

---

## EXECUTIVE SUMMARY

The profile update flow has **5 CRITICAL BUGS** and **multiple data handling issues** that cause profile updates to fail, lose data, or not be saved properly.

---

## 1. BACKEND ISSUES (src/routes/data.ts)

### ✅ PUT /users/:id Handler Overview (Lines 109-139)

**Current Implementation:**
```typescript
router.put('/users/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (req.userId !== id) {
      return res.status(403).json({ error: 'Você não pode editar outro usuário.' });
    }

    const user = await prisma.users.update({
      where: { id },
      data: {
        username: updates.username ?? undefined,
        artist_name: updates.artist_name ?? updates.name,
        real_name: updates.realName ?? undefined,
        avatar: updates.avatar ?? undefined,
        banner: updates.banner ?? undefined,
        bio: updates.bio ?? undefined,
        location: updates.location ?? undefined,
        gender: updates.gender ?? undefined,
        about: updates.about ?? undefined,
        specialties: updates.specialties ? JSON.stringify(updates.specialties) : undefined,
        social_links: updates.socialLinks ? JSON.stringify(updates.socialLinks) : undefined
      }
    });

    return res.json(mapUser(user));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao atualizar usuário.' });
  }
});
```

### ❌ BACKEND BUG #1: Dangerous ?? undefined Pattern (Line 120-132)

**Problem:** Using `?? undefined` means that if a field is NOT provided in the request, it will be SET TO NULL in the database, overwriting existing data.

**Example:**
- User has `bio: "My portfolio"` in database
- Frontend sends update without bio field
- Backend executes: `bio: updates.bio ?? undefined` 
- Result: bio gets set to NULL, user loses their bio!

**Affected Fields:**
- username (line 120)
- real_name (line 122)
- avatar (line 123)
- banner (line 124)
- bio (line 125)
- location (line 126)
- gender (line 127)
- about (line 128)
- specialties (line 129)
- social_links (line 130)

**Fix:** Use conditional logic to only update fields that are actually provided:
```typescript
const data: any = {};
if (updates.username !== undefined) data.username = updates.username;
if (updates.avatar !== undefined) data.avatar = updates.avatar;
// etc...
```

---

### ❌ BACKEND BUG #2: Generic Error Handling (Line 137)

**Problem:** All errors return the same generic message without details, making debugging impossible.

**Current:**
```typescript
} catch (error) {
  console.error(error);
  return res.status(500).json({ error: 'Erro ao atualizar usuário.' });
}
```

**Issues:**
- Error logs to console but frontend doesn't see details
- No distinction between: validation errors, database errors, Prisma errors
- User gets no useful feedback

**Impact:** When profile updates fail, the user doesn't know why.

---

### ❌ BACKEND BUG #3: No Input Validation (Line 110-115)

**Problem:** No validation on incoming data before passing to Prisma

**Missing Validations:**
- Username length constraints (should match DB schema 100 chars max)
- Email format (if updatable)
- Avatar/Banner URL validation (data URLs can be huge!)
- Specialties array validation
- Social links URL format validation

---

### ⚠️ BACKEND BUG #4: Field Name Mapping Issues (Line 121)

**Current Code:**
```typescript
artist_name: updates.artist_name ?? updates.name,
```

**Problem:** Falls back to `updates.name` if `artist_name` not provided, but this is backwards from frontend expectation.

**Frontend sends:** `name` field (from EditProfile)  
**Backend expects:** `artist_name` OR `name` fields

This works but is confusing and fragile.

---

## 2. FRONTEND API ISSUES (src/services/api.ts)

### ✅ updateUserProfile Function (Lines 61-75)

```typescript
export async function updateUserProfile(userId: string, payload: Record<string, unknown>) {
  const response = await fetch(`${API_BASE}/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error((data as any).error || 'Falha ao atualizar perfil.');
  }

  return response.json();
}
```

**Status:** ✅ This looks CORRECT
- Proper headers with authorization
- Correct URL construction
- Proper error handling
- Token is being sent via `getAuthHeaders()`

---

## 3. FRONTEND LOGIC ISSUES (src/App.tsx)

### ❌ APP.tsx BUG #1: Username Sanitization Issue (Line 313)

**Current Code (handleSaveProfile):**
```typescript
const payload = {
  username: (updatedData.username as string)?.replace(/^@/, '') ?? currentUser.username,
  // ...
};
```

**Problem:** Using regex `replace(/^@/, '')` is inefficient when you just need to strip the first character. The regex pattern only replaces ONE `@` at the start.

**Better Approach:**
```typescript
username: updatedData.username?.replace(/^@/, '') || currentUser.username,
```

Actually, the current code should work fine - this is minor.

---

### ❌ APP.tsx BUG #2: Fallback Pattern is Inefficient (Lines 313-324)

**Current Pattern:**
```typescript
const payload = {
  username: updatedData.username ?? currentUser.username,
  artist_name: updatedData.name ?? currentUser.name,
  realName: updatedData.realName ?? currentUser.realName,
  avatar: updatedData.avatar ?? currentUser.avatar,
  // ...
  socialLinks: updatedData.socialLinks ?? currentUser.socialLinks
};
```

**Problem:** Sending ALL fields (even unchanged ones) forces backend to rewrite entire record. If backend uses `?? undefined` pattern, unchanged fields will be set to NULL.

**Should Send:** Only fields that were actually changed

---

### ❌ APP.tsx BUG #3: Critical - Not All Fields Are Included! (Lines 312-324)

Looking at EditProfile.tsx line 229-244, the `handleSave` function creates:
```typescript
const updatedUser = {
  name,
  realName,
  username: username.replace(/^@/, ''),
  avatar: avatarPreview,
  banner: bannerPreview,
  bio,
  location: state,
  gender,
  about,
  specialties: selectedSpecialties
};

onSave({ ...updatedUser, socialLinks });
```

BUT in App.tsx handleSaveProfile (line 312-324), it only receives and processes these fields. Let me verify the exact fields sent to the API...

**Current handleSaveProfile:**
```typescript
const payload = {
  username: (updatedData.username as string)?.replace(/^@/, '') ?? currentUser.username,
  artist_name: updatedData.name ?? currentUser.name,
  realName: updatedData.realName ?? currentUser.realName,
  avatar: updatedData.avatar ?? currentUser.avatar,
  banner: updatedData.banner ?? currentUser.banner,
  bio: updatedData.bio ?? currentUser.bio,
  location: updatedData.location ?? currentUser.location,
  gender: updatedData.gender ?? currentUser.gender,
  about: updatedData.about ?? currentUser.about,
  specialties: updatedData.specialties ?? currentUser.specialties,
  socialLinks: updatedData.socialLinks ?? currentUser.socialLinks
};
```

**Wait - this LOOKS correct!** Let me check if these fields are actually being passed from EditProfile...

---

## 4. EDITPROFILE COMPONENT ISSUES (src/components/EditProfile.tsx)

### ❌ EDITPROFILE BUG #1: Image Upload Handling (Lines 65-77)

**Current Code:**
```typescript
const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
  const file = e.target.files?.[0];
  if (file) {
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem!');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setTempImage(reader.result as string);
      setCropType(type);
      setShowCropModal(true);
    };
    reader.readAsDataURL(file);
  }
};
```

**Critical Issue:** Files are being converted to DATA URLs (base64 encoded)!

**Impact:**
- Avatar can become 1-2 MB base64 string
- Banner can become 5-10 MB base64 string
- Sending huge strings in JSON over HTTP
- Could exceed server request size limits
- Could cause timeout on slow connections

**Expected Behavior:** Should upload files to CDN/storage service, not send as base64

---

### ❌ EDITPROFILE BUG #2: Crop Modal Doesn't Actually Crop (Lines 79-84)

**Current Code:**
```typescript
const handleCropConfirm = () => {
  // Simulação de crop - em produção, usaria biblioteca como react-easy-crop
  if (cropType === 'avatar') {
    setAvatarPreview(tempImage);
  } else {
    setBannerPreview(tempImage);
  }
  setShowCropModal(false);
  setTempImage('');
};
```

**Problem:** It says "Simulação de crop" (simulation of crop) - it's just using the full image without any actual cropping!

The crop modal (lines 152-190) shows a dashed border but doesn't actually crop the image.

---

### ⚠️ EDITPROFILE BUG #3: Missing Image URL Validation (Line 83-84)

**Problem:** Data URLs are sent directly without size validation

**Should Add:**
```typescript
if (dataUrl.length > 2_000_000) { // 2MB limit
  alert('Imagem muito grande! Máximo 2MB.');
  return;
}
```

---

### ❌ EDITPROFILE BUG #4: Local State Not Synced to User (Lines 38-60)

**Current State Variables:**
```typescript
const [avatarPreview, setAvatarPreview] = useState(user.avatar);
const [bannerPreview, setBannerPreview] = useState(user.banner || '');
const [name, setName] = useState(user.name);
const [realName, setRealName] = useState(user.realName || '');
const [username, setUsername] = useState(user.username.replace('@', ''));
const [bio, setBio] = useState(user.bio || '');
const [about, setAbout] = useState(''); // ← INITIALIZED TO EMPTY!
const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]); // ← EMPTY!
const [gender, setGender] = useState(''); // ← EMPTY!
const [state, setState] = useState(user.location || 'BA');
const [socialLinks, setSocialLinks] = useState<SocialLinks>({...});
```

**Problem:**
- `about` - initialized to empty string instead of user.about
- `selectedSpecialties` - initialized to empty array instead of user.specialties
- `gender` - initialized to empty string instead of user.gender
- User's existing data is not pre-populated in form!

**User Experience:**
- User opens EditProfile, all their existing about/specialty/gender data is GONE
- They see empty fields
- If they save without entering data, their profile data is cleared!

---

### ⚠️ EDITPROFILE BUG #5: About Field Not Saved (Line 500+)

Looking at the save button and the complete form, there IS a textarea for "about" (lines 454-463), but I need to verify it's being sent to onSave...

**The handleSave function (line 229-244):**
```typescript
const handleSave = () => {
  const updatedUser = {
    name,
    realName,
    username: username.replace(/^@/, ''),
    avatar: avatarPreview,
    banner: bannerPreview,
    bio,
    location: state,
    gender,
    about,  // ← YES, included here
    specialties: selectedSpecialties
  };

  onSave({ ...updatedUser, socialLinks });
};
```

**This DOES include about, gender, specialties, and socialLinks** ✅

---

## 5. DATABASE/TYPE ISSUES (prisma/schema.prisma)

### ✅ Schema Verification (Lines 149-164)

```prisma
model users {
  id                                   String          @id @db.VarChar(36)
  email                                String          @unique(map: "email") @db.VarChar(255)
  password_hash                        String?         @db.VarChar(255)
  artist_name                          String          @db.VarChar(255)
  real_name                            String?         @db.VarChar(255)
  username                             String          @unique(map: "username") @db.VarChar(100)
  user_type                            users_user_type @default(artist)
  avatar                               String?         @db.Text
  banner                               String?         @db.Text
  bio                                  String?         @db.Text
  location                             String?         @db.VarChar(255)
  gender                               String?         @db.VarChar(50)
  about                                String?         @db.LongText
  specialties                          String?         @db.LongText
  social_links                         String?         @db.LongText
  ...
```

**Status:** ✅ Schema looks correct
- All fields exist
- Nullable fields use `?`
- Large text fields use `@db.LongText` and `@db.Text`

---

## 6. REQUEST/RESPONSE PAYLOAD ANALYSIS

### Expected Frontend → Backend Payload:
```json
{
  "username": "username_here",
  "artist_name": "Name Here",
  "realName": "Real Name Or Null",
  "avatar": "https://... or data:image/...",
  "banner": "https://... or data:image/...",
  "bio": "Bio text",
  "location": "BA",
  "gender": "masculino|feminino|nao-binario|outro",
  "about": "About artist text",
  "specialties": ["Mangá", "Ilustração"],
  "socialLinks": {
    "instagram": { "url": "username", "show": true },
    "linkedin": { "url": "profile", "show": false },
    "tiktok": { "url": "@user", "show": true },
    "pinterest": { "url": "username", "show": false }
  }
}
```

### Expected Backend → Frontend Response:
```json
{
  "id": "user-id",
  "name": "artist_name",
  "realName": "real_name or undefined",
  "username": "username",
  "email": "email@example.com",
  "type": "artist|fan",
  "avatar": "url",
  "banner": "url or undefined",
  "bio": "text",
  "location": "BA",
  "followers": 0,
  "following": 0,
  "views": 0,
  "works": 0,
  "posts": 0,
  "gender": "gender or undefined",
  "about": "text",
  "specialties": ["array"],
  "socialLinks": { "object" }
}
```

---

## NETWORK ISSUES

### ✅ Base URL Verification
- Frontend: `http://localhost:3000/api` (Line api.ts:1)
- Backend: Uses `/api` prefix with Express routing ✅

### ✅ CORS Configuration
- Backend enables CORS in server.ts: `app.use(cors());` ✅

### ✅ Request Headers
- `Content-Type: application/json` ✅
- `Authorization: Bearer {token}` ✅

---

## AUTHENTICATION MIDDLEWARE ANALYSIS

### ✅ authenticate Function (Lines 16-26, data.ts)

```typescript
const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
  }

  const token = authHeader.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.userId = payload.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
};
```

**Status:** ✅ Middleware looks correct

**But Check:**
- JWT_SECRET from environment variable
- Token expiration time
- Is token being refreshed?

---

## PRIORITY FIXES (In Order)

### 🔴 CRITICAL - Must Fix Immediately:

1. **Backend BUG #1** - Remove `?? undefined` pattern (Line 120-132)
   - Currently deletes user data when fields aren't included
   - Fix: Only update fields that are actually provided

2. **EditProfile BUG #4** - Pre-populate form fields (Line 38-60)
   - Currently loses user's about/specialty/gender data
   - Fix: Initialize state with actual user values

3. **EditProfile BUG #1** - Fix image upload (Line 65-77)
   - Currently sends massive base64 strings
   - Fix: Implement proper file upload to storage service

### 🟠 HIGH - Should Fix Soon:

4. **Backend BUG #2** - Detailed error handling (Line 137)
   - Currently returns generic error messages
   - Fix: Return specific error details for debugging

5. **Backend BUG #3** - Add input validation (Line 110-115)
   - Currently no validation on incoming data
   - Fix: Add validation for all fields

### 🟡 MEDIUM - Should Consider:

6. **App.tsx BUG #2** - Send only changed fields
   - Currently sends all fields even if unchanged
   - Fix: Implement differential update

---

## SUMMARY TABLE

| Component | Issue | Severity | Line(s) | Impact |
|-----------|-------|----------|---------|--------|
| Backend (data.ts) | ?? undefined pattern clears data | 🔴 CRITICAL | 120-132 | Lost profile data |
| Backend (data.ts) | Generic error messages | 🟠 HIGH | 137 | Can't debug issues |
| Backend (data.ts) | No input validation | 🟠 HIGH | 110-115 | Security risk |
| EditProfile.tsx | Data URLs (base64) too large | 🔴 CRITICAL | 65-84 | Timeouts, failures |
| EditProfile.tsx | Form fields not pre-populated | 🔴 CRITICAL | 38-60 | Data loss |
| EditProfile.tsx | No image size validation | 🟠 HIGH | 83-84 | Memory issues |
| App.tsx | Sends all fields unnecessarily | 🟡 MEDIUM | 313-324 | Combined with backend bug = data loss |
| API (api.ts) | N/A - Looks correct | ✅ | - | - |

---

## IMMEDIATE ACTION ITEMS

**Backend fixes needed:**
- [x] Identify the ?? undefined issue
- [x] Identify generic error handling
- [ ] Fix field update logic
- [ ] Add detailed error responses

**Frontend fixes needed:**
- [x] Identify missing pre-population
- [x] Identify base64 upload issue
- [ ] Fix form initialization
- [ ] Implement proper file upload

**Configuration needed:**
- [ ] Set up CDN/file storage service for images
- [ ] Implement image optimization before upload
- [ ] Add request size limit checks

