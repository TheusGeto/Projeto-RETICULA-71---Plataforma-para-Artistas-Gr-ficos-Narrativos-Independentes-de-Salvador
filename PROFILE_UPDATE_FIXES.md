# Profile Update Error Fixes - Code Solutions

**Date:** May 11, 2026

---

## FIX #1: Backend Data Update Logic (CRITICAL)

**File:** `reticula71-backend/src/routes/data.ts`  
**Lines:** 109-139  
**Severity:** 🔴 CRITICAL

### Problem:
Using `?? undefined` sets fields to NULL if not provided, losing existing data.

### Current Code (BROKEN):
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

### Fixed Code:
```typescript
router.put('/users/:id', authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (req.userId !== id) {
      return res.status(403).json({ error: 'Você não pode editar outro usuário.' });
    }

    // Only build data object with fields that are explicitly provided
    const data: Record<string, any> = {};
    
    // Only update fields if they are provided in the request
    if (updates.username !== undefined && updates.username !== null) {
      data.username = updates.username;
    }
    
    if (updates.name !== undefined && updates.name !== null) {
      data.artist_name = updates.name;
    } else if (updates.artist_name !== undefined && updates.artist_name !== null) {
      data.artist_name = updates.artist_name;
    }
    
    if (updates.realName !== undefined && updates.realName !== null) {
      data.real_name = updates.realName;
    }
    
    if (updates.avatar !== undefined && updates.avatar !== null) {
      data.avatar = updates.avatar;
    }
    
    if (updates.banner !== undefined && updates.banner !== null) {
      data.banner = updates.banner;
    }
    
    if (updates.bio !== undefined && updates.bio !== null) {
      data.bio = updates.bio;
    }
    
    if (updates.location !== undefined && updates.location !== null) {
      data.location = updates.location;
    }
    
    if (updates.gender !== undefined && updates.gender !== null) {
      data.gender = updates.gender;
    }
    
    if (updates.about !== undefined && updates.about !== null) {
      data.about = updates.about;
    }
    
    if (updates.specialties !== undefined && updates.specialties !== null) {
      data.specialties = JSON.stringify(updates.specialties);
    }
    
    if (updates.socialLinks !== undefined && updates.socialLinks !== null) {
      data.social_links = JSON.stringify(updates.socialLinks);
    }

    // Only update if there are actually changes to make
    if (Object.keys(data).length === 0) {
      const user = await prisma.users.findUnique({
        where: { id }
      });
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }
      return res.json(mapUser(user));
    }

    const user = await prisma.users.update({
      where: { id },
      data
    });

    return res.json(mapUser(user));
  } catch (error) {
    console.error('Error updating user:', error);
    
    // Provide detailed error information
    if (error instanceof Error) {
      return res.status(500).json({ 
        error: 'Erro ao atualizar usuário.',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    
    return res.status(500).json({ error: 'Erro ao atualizar usuário.' });
  }
});
```

### Why This Fixes The Issue:
1. Only updates fields that are explicitly provided
2. Preserves existing data if a field is not included
3. Checks for both `undefined` and `null` values
4. Better error handling with details in development mode

---

## FIX #2: EditProfile Form Pre-population (CRITICAL)

**File:** `reticula71-frontend/src/components/EditProfile.tsx`  
**Lines:** 38-60  
**Severity:** 🔴 CRITICAL

### Problem:
Form fields are initialized empty, losing user's existing data.

### Current Code (BROKEN):
```typescript
const [avatarPreview, setAvatarPreview] = useState(user.avatar);
const [bannerPreview, setBannerPreview] = useState(user.banner || '');
const [name, setName] = useState(user.name);
const [realName, setRealName] = useState(user.realName || '');
const [username, setUsername] = useState(user.username.replace('@', ''));
const [bio, setBio] = useState(user.bio || '');
const [about, setAbout] = useState(''); // ← PROBLEM: Empty!
const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]); // ← PROBLEM: Empty!
const [gender, setGender] = useState(''); // ← PROBLEM: Empty!
const [state, setState] = useState(user.location || 'BA');
const [socialLinks, setSocialLinks] = useState<SocialLinks>({
  instagram: { url: '', show: false },
  linkedin: { url: '', show: false },
  tiktok: { url: '', show: false },
  pinterest: { url: '', show: false }
});
```

### Fixed Code:
```typescript
const [avatarPreview, setAvatarPreview] = useState(user.avatar);
const [bannerPreview, setBannerPreview] = useState(user.banner || '');
const [name, setName] = useState(user.name);
const [realName, setRealName] = useState(user.realName || '');
const [username, setUsername] = useState(user.username.replace('@', ''));
const [bio, setBio] = useState(user.bio || '');
const [about, setAbout] = useState(user.about || ''); // ✅ FIXED: Use user.about
const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>(user.specialties || []); // ✅ FIXED: Use user.specialties
const [gender, setGender] = useState(user.gender || ''); // ✅ FIXED: Use user.gender
const [state, setState] = useState(user.location || 'BA');
const [socialLinks, setSocialLinks] = useState<SocialLinks>(
  user.socialLinks || { // ✅ FIXED: Initialize with user data
    instagram: { url: '', show: false },
    linkedin: { url: '', show: false },
    tiktok: { url: '', show: false },
    pinterest: { url: '', show: false }
  }
);
```

### Why This Fixes The Issue:
1. Form fields are now pre-populated with user's actual data
2. User can see what data exists before making changes
3. Saves work is not lost if user forgets to enter a field
4. Better user experience - existing data is respected

---

## FIX #3: Image Upload File Size Validation (CRITICAL)

**File:** `reticula71-frontend/src/components/EditProfile.tsx`  
**Lines:** 65-77  
**Severity:** 🔴 CRITICAL

### Problem:
Base64 images can be massive (1-5 MB+), causing timeouts and memory issues.

### Current Code (BROKEN):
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

### Fixed Code:
```typescript
const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
  const file = e.target.files?.[0];
  if (file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem!');
      return;
    }

    // Validate file size - Max 2MB for avatar, 5MB for banner
    const maxSize = type === 'avatar' ? 2 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxSize) {
      alert(`Imagem muito grande! Máximo ${type === 'avatar' ? '2' : '5'}MB.`);
      return;
    }

    // Validate image dimensions (optional but recommended)
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      
      // Check data URL size
      if (result.length > 3 * 1024 * 1024) { // 3MB base64 limit
        alert('Imagem muito grande para enviar! Tente uma versão menor.');
        return;
      }
      
      // Validate image dimensions
      const img = new Image();
      img.onload = () => {
        const maxWidth = type === 'avatar' ? 500 : 1200;
        const maxHeight = type === 'avatar' ? 500 : 400;
        
        if (img.width > maxWidth || img.height > maxHeight) {
          alert(`Imagem muito grande! Máximo ${maxWidth}x${maxHeight}px.`);
          return;
        }
        
        setTempImage(result);
        setCropType(type);
        setShowCropModal(true);
      };
      img.onerror = () => {
        alert('Erro ao validar imagem.');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  }
};
```

### Why This Fixes The Issue:
1. Validates file size before conversion
2. Prevents massive base64 strings
3. Checks image dimensions
4. Better error messages for users
5. Prevents timeouts on slow connections

---

## FIX #4: Backend Error Handling (HIGH)

**File:** `reticula71-backend/src/routes/data.ts`  
**Lines:** 137  
**Severity:** 🟠 HIGH

### Problem:
Generic error messages don't help debug issues.

### Current Code (BROKEN):
```typescript
} catch (error) {
  console.error(error);
  return res.status(500).json({ error: 'Erro ao atualizar usuário.' });
}
```

### Fixed Code:
```typescript
} catch (error) {
  console.error('Error updating user:', {
    userId: id,
    errorName: error instanceof Error ? error.name : 'Unknown',
    errorMessage: error instanceof Error ? error.message : String(error),
    timestamp: new Date().toISOString()
  });
  
  // Determine error type and provide appropriate response
  if (error instanceof Error) {
    // Prisma validation errors
    if (error.message.includes('Unique constraint failed')) {
      return res.status(409).json({ 
        error: 'Usuário já existe com este nome de usuário ou email.' 
      });
    }
    
    // Field constraint errors
    if (error.message.includes('Expected type')) {
      return res.status(400).json({ 
        error: 'Dados inválidos. Verifique os campos enviados.' 
      });
    }
  }
  
  // Generic error response
  return res.status(500).json({ 
    error: 'Erro ao atualizar usuário.',
    details: process.env.NODE_ENV === 'development' ? 
      (error instanceof Error ? error.message : 'Unknown error') : 
      undefined
  });
}
```

### Why This Fixes The Issue:
1. Provides specific error codes (409 for conflicts, 400 for bad requests)
2. Better error messages for debugging
3. Different messages for different error types
4. Detailed logging on server side

---

## FIX #5: EditProfile Complete State Management

**File:** `reticula71-frontend/src/components/EditProfile.tsx`  
**Lines:** 25-60  
**Severity:** 🟡 MEDIUM

### Additional Issue:
The `about` field textarea should also validate input similar to bio.

### Current Code:
```typescript
{/* Sobre o Artista */}
<div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
  boxShadow: '4px 4px 0px #DB2777'
}}>
  <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
    🎨 Sobre o Artista
  </h3>
  <textarea
    value={about}
    onChange={(e) => setAbout(e.target.value)}
    placeholder="Conte mais sobre sua jornada artística..."
    rows={5}
    className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none mb-4"
  />
```

### Fixed Code (Add Character Limit):
```typescript
{/* Sobre o Artista */}
<div className="bg-white rounded-2xl p-5 shadow-md border-4 border-black" style={{
  boxShadow: '4px 4px 0px #DB2777'
}}>
  <h3 className="text-[#1E3A8A] font-black text-lg mb-4 flex items-center gap-2">
    🎨 Sobre o Artista
  </h3>
  <textarea
    value={about}
    onChange={(e) => setAbout(e.target.value.slice(0, 500))}
    placeholder="Conte mais sobre sua jornada artística..."
    rows={5}
    className="w-full px-4 py-3 border-3 border-black rounded-xl focus:border-[#FBBF24] focus:outline-none focus:ring-4 focus:ring-[#FBBF24]/20 font-semibold resize-none mb-4"
  />
  <div className="text-right mb-4">
    <span className={`text-sm font-bold ${about.length >= 500 ? 'text-red-500' : 'text-gray-600'}`}>
      {about.length}/500
    </span>
  </div>
```

---

## FIX #6: App.tsx Backend Field Name Mapping (MINOR)

**File:** `reticula71-frontend/src/App.tsx`  
**Lines:** 313-324  
**Severity:** 🟡 MEDIUM

### Problem:
Sending `artist_name` to backend when it expects `name` field, relying on fallback.

### Current Code:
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

### Issue:
- Should send `name` field (for backend fallback) not `artist_name`
- Backend expects: `updates.name` or `updates.artist_name`

### Better Code:
```typescript
const payload = {
  username: updatedData.username?.replace(/^@/, '') || currentUser.username,
  name: updatedData.name || currentUser.name, // Send 'name' not 'artist_name'
  realName: updatedData.realName || currentUser.realName,
  avatar: updatedData.avatar || currentUser.avatar,
  banner: updatedData.banner || currentUser.banner,
  bio: updatedData.bio || currentUser.bio,
  location: updatedData.location || currentUser.location,
  gender: updatedData.gender || currentUser.gender,
  about: updatedData.about || currentUser.about,
  specialties: updatedData.specialties || currentUser.specialties,
  socialLinks: updatedData.socialLinks || currentUser.socialLinks
};
```

---

## TESTING CHECKLIST

After applying fixes, test the following scenarios:

- [ ] User can edit profile name and changes are saved
- [ ] User can edit bio without losing other profile data
- [ ] User can add specialties and they persist
- [ ] User can add social links and they persist
- [ ] User can upload avatar without timeout
- [ ] User can upload banner without timeout
- [ ] Avatar/banner size validation works
- [ ] User gets specific error messages on validation failures
- [ ] Existing profile data is visible when opening EditProfile
- [ ] User can clear optional fields (gender, realName, etc.)
- [ ] Backend logs contain detailed error information
- [ ] Frontend receives helpful error messages from backend

---

## IMPLEMENTATION PRIORITY

1. **First:** Apply FIX #1 (Backend data logic) - Most critical
2. **Second:** Apply FIX #2 (Form pre-population) - User experience critical
3. **Third:** Apply FIX #3 (Image size validation) - Prevents timeouts
4. **Fourth:** Apply FIX #4 (Error handling) - Debugging aid
5. **Fifth:** Apply FIX #5 (Character limits) - Polish
6. **Sixth:** Apply FIX #6 (Field mapping) - Cleanup

