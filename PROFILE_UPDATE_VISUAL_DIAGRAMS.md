# Profile Update Error Flow - Visual Diagrams

---

## 📊 CURRENT BROKEN DATA FLOW

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PROFILE UPDATE FLOW - BROKEN                     │
└─────────────────────────────────────────────────────────────────────┘

USER INTERACTION
    │
    ▼
┌─────────────────────┐
│   EditProfile.tsx   │
│  Captures Form      │
├─────────────────────┤
│ BUG #2 ❌ Form      │  ← Fields NOT pre-populated
│        fields empty │    User data invisible
│        before fill  │    Can lose existing data
│                     │
│ BUG #3 ❌ Avatar    │  ← Large base64 strings
│        as base64    │    Can timeout/crash
│        no validation│
└─────────────────────┘
    │
    │ onSave({ 
    │   name, realName, username, avatar, banner,
    │   bio, location, gender, about, specialties,
    │   socialLinks
    │ })
    │
    ▼
┌─────────────────────────────────────┐
│  App.tsx handleSaveProfile          │
│  Maps fields & calls API            │
├─────────────────────────────────────┤
│ Creates payload with ALL fields     │
│ (even if unchanged)                 │
└─────────────────────────────────────┘
    │
    │ updateUserProfile(userId, payload)
    │ {
    │   username, artist_name, realName, avatar, 
    │   banner, bio, location, gender, about, 
    │   specialties, socialLinks
    │ }
    │
    ▼
┌──────────────────────────────────┐
│  api.ts updateUserProfile()      │
│  ✅ WORKS CORRECTLY              │
├──────────────────────────────────┤
│ ✅ Sets auth headers             │
│ ✅ Correct endpoint               │
│ ✅ Error handling                 │
└──────────────────────────────────┘
    │
    │ PUT /api/users/:id
    │ Header: Authorization: Bearer {token}
    │ Body: JSON payload
    │
    ▼
┌───────────────────────────────────────────┐
│  Backend data.ts router.put('/users/:id') │
├───────────────────────────────────────────┤
│ 1. authenticate middleware ✅             │
│    Validates token, sets req.userId       │
│                                           │
│ 2. Authorization check ✅                 │
│    req.userId === id                      │
│                                           │
│ 3. DATA UPDATE ❌ BUG #1                 │
│    For each field:                        │
│    data.field = updates.field ?? undefined│
│    ↓                                      │
│    If field NOT in update → SET TO NULL  │
│    User loses existing data! 💀          │
│                                           │
│ 4. Error Handling ❌ BUG #4              │
│    catch all → generic message            │
│    No details for debugging               │
└───────────────────────────────────────────┘
    │
    ▼ UPDATE QUERY
   [MySQL]
   UPDATE users SET
   - bio = NULL (if not in request!) 💥
   - about = NULL (if not in request!) 💥  
   - gender = NULL (if not in request!) 💥
   - specialties = NULL (if not in request!) 💥
   ...
    │
    ▼ ❌ DATA CORRUPTED
┌──────────────────────────────────┐
│ Database Record                  │
│ ❌ bio: NULL (was "My art")     │
│ ❌ about: NULL (was "I...")      │
│ ❌ gender: NULL (was "fem")      │
│ ❌ specialties: NULL             │
│ ✅ name: "Updated Name"          │
└──────────────────────────────────┘
    │
    ▼ Response to Frontend
   mapUser() - recreates data structure
    │
    ▼
┌──────────────────────────────┐
│ Frontend Updates localStorage │
│ & UI State                    │
├──────────────────────────────┤
│ ❌ bio: undefined            │
│ ❌ about: undefined          │
│ ❌ gender: undefined         │
│ ✅ name: "Updated Name"      │
└──────────────────────────────┘
    │
    ▼ USER SEES
   Profile updated, but data lost! 😞
```

---

## ✅ FIXED DATA FLOW

```
┌─────────────────────────────────────────────────────────────────────┐
│                     PROFILE UPDATE FLOW - FIXED                      │
└─────────────────────────────────────────────────────────────────────┘

USER INTERACTION
    │
    ▼
┌─────────────────────────────────────┐
│   EditProfile.tsx - FIXED           │
│  Captures Form                      │
├─────────────────────────────────────┤
│ FIX #2 ✅ Form fields               │
│        initialized with user data   │
│        User sees existing profile   │
│                                     │
│ FIX #3 ✅ Avatar validated         │
│        File size checked            │
│        No huge base64 strings       │
└─────────────────────────────────────┘
    │
    │ onSave({ 
    │   name: "New Name",
    │   bio: "Same bio or changed",
    │   about: "Same or new",
    │   specialties: ["Mangá", "Ilustração"],
    │   socialLinks: {...},
    │   ... all fields with ACTUAL VALUES
    │ })
    │
    ▼
┌─────────────────────────────────────┐
│  App.tsx handleSaveProfile          │
│  Maps fields & calls API            │
├─────────────────────────────────────┤
│ Creates payload with PROVIDED      │
│ field values (including unchanged)  │
└─────────────────────────────────────┘
    │
    │ updateUserProfile(userId, payload)
    │
    ▼
┌──────────────────────────────────┐
│  api.ts updateUserProfile()      │
│  ✅ WORKS CORRECTLY              │
└──────────────────────────────────┘
    │
    │ PUT /api/users/:id
    │ Headers + Auth ✅
    │ Payload with values ✅
    │
    ▼
┌───────────────────────────────────────────────┐
│  Backend data.ts router.put('/users/:id')     │
│  FIXED VERSION                                │
├───────────────────────────────────────────────┤
│ 1. authenticate middleware ✅                 │
│                                               │
│ 2. Authorization check ✅                     │
│                                               │
│ 3. Validation ✅ (NEW)                       │
│    - Field lengths OK?                        │
│    - Image URLs valid?                        │
│    - specialties is array?                    │
│                                               │
│ 4. DATA UPDATE ✅ FIX #1                     │
│    const data = {};                           │
│    if (updates.bio !== undefined) {           │
│      data.bio = updates.bio;  ← Only add     │
│    }  ← if explicitly provided              │
│    if (updates.about !== undefined) {        │
│      data.about = updates.about;             │
│    }                                          │
│    ← RESULT: Only changed fields              │
│                                               │
│ 5. Error Handling ✅ FIX #4                  │
│    catch (error) {                            │
│      if (error.code === 'P2002') {           │
│        return 409 Conflict                    │
│      }                                        │
│      return detailed error message            │
│    }                                          │
└───────────────────────────────────────────────┘
    │
    ▼ UPDATE QUERY
   [MySQL]
   UPDATE users SET
   + bio = "User's bio or new bio" 
   + about = "User's about or new about"
   + name = "Updated Name"
   → ONLY these fields in SET clause
    │
    ▼ ✅ DATA PRESERVED
┌──────────────────────────────────┐
│ Database Record                  │
│ ✅ bio: "My art" (preserved)    │
│ ✅ about: "I..." (preserved)    │
│ ✅ gender: "fem" (preserved)    │
│ ✅ specialties: [...] (saved)   │
│ ✅ name: "Updated Name" (new)   │
│ ✅ socialLinks: {...} (saved)   │
└──────────────────────────────────┘
    │
    ▼ Response to Frontend
   mapUser() - complete data
    │
    ▼
┌──────────────────────────────┐
│ Frontend Updates             │
│ localStorage & UI State      │
├──────────────────────────────┤
│ ✅ bio: "My art"            │
│ ✅ about: "I..."            │
│ ✅ gender: "fem"            │
│ ✅ specialties: [...]       │
│ ✅ name: "Updated Name"     │
└──────────────────────────────┘
    │
    ▼ USER SEES
   Profile updated successfully! ✨
   All data preserved!
```

---

## 🔀 CRITICAL BUG #1: The ?? undefined Problem

```
BROKEN APPROACH:
┌────────────────────────────────────────────────┐
│ const updates = {                              │
│   name: "New Name"                             │
│   // bio NOT provided                          │
│   // about NOT provided                        │
│ }                                              │
│                                                │
│ await prisma.users.update({                    │
│   where: { id },                               │
│   data: {                                      │
│     artist_name: updates.name,     ✅ Set    │
│     bio: updates.bio ?? undefined, ❌ Problem │
│     about: updates.about ?? undefined,❌ Problem
│     gender: updates.gender ?? undefined, ❌ Problem
│   }                                            │
│ })                                             │
│                                                │
│ RESULT: bio = NULL, about = NULL, gender = NULL
│ USER LOSES ALL THIS DATA! 💀                 │
└────────────────────────────────────────────────┘

FIXED APPROACH:
┌────────────────────────────────────────────────┐
│ const updates = { name: "New Name" }           │
│                                                │
│ const data = {};                               │
│ if (updates.name !== undefined) {              │
│   data.artist_name = updates.name; ✅ Add   │
│ }                                              │
│ if (updates.bio !== undefined) {               │
│   data.bio = updates.bio;                      │
│ }                    ↑ NOT provided, so       │
│ if (updates.about !== undefined) {             │ DON'T add to data
│   data.about = updates.about;                  │ object
│ }  ↑ NOT provided, so DON'T add                │
│                                                │
│ await prisma.users.update({                    │
│   where: { id },                               │
│   data // Only { artist_name: "..." }         │
│ })                                             │
│                                                │
│ RESULT: Only artist_name changed              │
│ bio, about, gender PRESERVED! ✅              │
└────────────────────────────────────────────────┘
```

---

## 🖼️ CRITICAL BUG #2: Image Upload Issues

```
BROKEN APPROACH:
┌─────────────────────────────────────┐
│ User selects 5MB image              │
│           │                         │
│           ▼                         │
│ FileReader.readAsDataURL()          │
│           │                         │
│           ▼                         │
│ Base64 string: 6-7MB                │
│           │                         │
│           ▼                         │
│ Send in JSON: 7MB request           │
│           │                         │
│           ▼                         │
│ Network timeout or crash! 💥       │
│                                     │
│ User never sees profile updated    │
└─────────────────────────────────────┘

FIXED APPROACH:
┌─────────────────────────────────────┐
│ User selects 5MB image              │
│           │                         │
│           ▼                         │
│ Validate file size < 2MB            │
│ ❌ Too large! Show error            │
│           │                         │
│           ▼                         │
│ User selects smaller image (1MB)    │
│           │                         │
│           ▼                         │
│ FileReader.readAsDataURL()          │
│           │                         │
│           ▼                         │
│ Base64 string: 1.3MB                │
│           │                         │
│           ▼                         │
│ Validate base64 size < 3MB          │
│ ✅ OK!                              │
│           │                         │
│           ▼                         │
│ Send in JSON: ~1.5MB request ✅     │
│           │                         │
│           ▼                         │
│ Profile updates successfully! ✨   │
└─────────────────────────────────────┘
```

---

## 🧹 CRITICAL BUG #3: Form Not Pre-populated

```
BROKEN APPROACH:
┌───────────────────────────────────┐
│ User opens EditProfile             │
│                                   │
│ Database has:                     │
│ ✅ bio: "I'm an artist"           │
│ ✅ about: "Been drawing 10 years"│
│ ✅ gender: "feminine"             │
│ ✅ specialties: ["Mangá", ...]   │
│                                   │
│ But form shows:                   │
│ ❌ bio: "" (empty - shows hint)  │
│ ❌ about: "" (empty)             │
│ ❌ gender: "" (empty)            │
│ ❌ specialties: [] (empty)       │
│                                   │
│ User doesn't know what's there    │
│ If they save without filling in:  │
│ All existing data DELETED! 😞    │
└───────────────────────────────────┘

FIXED APPROACH:
┌───────────────────────────────────┐
│ User opens EditProfile             │
│                                   │
│ Database has:                     │
│ ✅ bio: "I'm an artist"           │
│ ✅ about: "Been drawing..."       │
│ ✅ gender: "feminine"             │
│ ✅ specialties: ["Mangá"]         │
│                                   │
│ Form SHOWS existing data:         │
│ ✅ bio: "I'm an artist"           │
│ ✅ about: "Been drawing..."       │
│ ✅ gender: "feminine" (selected)  │
│ ✅ specialties: "Mangá" (checked) │
│                                   │
│ User can:                         │
│ - See what exists                 │
│ - Edit only what they want        │
│ - Keep rest unchanged ✅          │
└───────────────────────────────────┘
```

---

## 📈 Impact Timeline

```
BEFORE FIXES (Current):
┌─────────────────────────────────────┐
│ Over time, each profile update:      │
│                                      │
│ Day 1: User updates name             │
│   bio deleted? Maybe not              │
│   Depending on what was sent         │
│                                      │
│ Day 2: User updates bio              │
│   bio saved, but about deleted!      │
│                                      │
│ Day 3: User adds specialties         │
│   specialties saved, but bio deleted!│
│                                      │
│ Day 4: Profile corrupted             │
│   Most fields are NULL               │
│   User frustrated 😞                │
│                                      │
│ Result: Incomplete, unusable profile │
└─────────────────────────────────────┘

AFTER FIXES:
┌─────────────────────────────────────┐
│ Profile updates work correctly:      │
│                                      │
│ Day 1: User updates name             │
│   ✅ Name updated, rest preserved    │
│                                      │
│ Day 2: User updates bio              │
│   ✅ Bio updated, rest preserved     │
│                                      │
│ Day 3: User adds specialties         │
│   ✅ Specialties added, rest ok      │
│                                      │
│ Day 4: Profile complete             │
│   All fields present and correct     │
│   User happy! ✨                    │
│                                      │
│ Result: Stable, complete profile    │
└─────────────────────────────────────┘
```

---

## 🎯 Fix Priority Visual

```
   IMPACT
    │
    │     BUG #1 (Data loss)    🔴 CRITICAL
    │     ╔═══════════════════╗
    │     ║ Backend ?? undefined║  Delete all updates
    │     ╚═══════════════════╝
    │              │
    │     BUG #2   ▼   BUG #3
    │     ╔══════╦═══════╗  🔴 CRITICAL
    │     ║Form ║ Image  ║  Destroy data / Timeout
    │     ║  ║  ║upload ║
    │     ╚══════╩═══════╝
    │              │
    │        ╔─────┴─────╗
    │        ▼           ▼
    │     BUG #4      BUG #5  🟠 HIGH
    │   ╔════════╗  ╔═════════╗
    │   ║ Error  ║  ║No Input ║  Debugging / Security
    │   ║Messages║  ║Validation║
    │   ╚════════╝  ╚═════════╝
    │        │           │
    │        └─────┬─────┘
    │              ▼
    │          BUG #6  🟡 MEDIUM
    │        ╔──────────╗
    │        ║Character ║  Polish
    │        ║ Limits   ║
    │        ╚──────────╝
    │
    └─────────────────────────► TIME TO FIX
    
    APPLY IN ORDER: 1, 2, 3, 4, 5, 6
```

---

## ✅ Verification State Machine

```
                    ┌──────────────┐
                    │  Start: Bug  │
                    └───────┬──────┘
                            │
                ┌───────────┴───────────┐
                ▼                       ▼
           Apply Fix          Test Scenario
                │                       │
                └───────────┬───────────┘
                            ▼
                    ┌──────────────┐
                    │ Check Database
                    └───────┬──────┘
                            │
                ┌───────────┴───────────┐
            ✅ Pass              ❌ Fail
                │                   │
                ▼                   ▼
            Next Fix          Revert Fix
                │                   │
                │          Review Logs
                │                   │
                │          Adjust Code
                │                   │
                │          Retest
                │                   │
                └───────────┬───────┘
                            ▼
                    ┌──────────────┐
                    │ All Tests Pass?
                    └───────┬──────┘
                            │
                ┌───────────┴───────────┐
               ✅ Yes              ❌ No
                │                   │
                ▼                   ▼
            Deploy          Back to Step 1
                │
                ▼
        ┌──────────────┐
        │  Monitor     │
        │ No Issues    │
        └──────────────┘
```

