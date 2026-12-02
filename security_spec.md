# GeekTabs Cloud Backup Security Specification

## Phase 0: Data Invariants
1. **Strict Owner Isolation & PII Protection:**
   - Every `/users/{userId}` document contains PII (`email`, `displayName`, `photoURL`) and can ONLY be `get`, `create`, `update`, or `delete` by `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
   - `list` on `/users` is strictly denied (`allow list: if false;`) to prevent account enumeration.
2. **Verified Email Gate:**
   - No Firestore reads or writes are permitted unless `request.auth != null && request.auth.token.email_verified == true`.
3. **Parent Master Gate & Canonical Backup Path:**
   - `/users/{userId}/backups/{backupId}` requires `backupId == 'workspace'`, `isValidId(backupId)`, `request.auth.uid == userId`, `request.auth.token.email_verified == true`, and `exists(/databases/$(database)/documents/users/$(userId))`.
4. **Native Map/List Storage & Bounded Payloads:**
   - No serialized JSON blobs: all backup domains (`bookmarks`, `calendar`, `todo`, `todoSections`, `notes`, `settings`) are stored as native Firestore Maps and Lists with strict `.size()` and element-type guards.
5. **Temporal Integrity & Immutability:**
   - `uid`, `ownerId`, and `createdAt` are immutable after creation.
   - `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Zero Shadow Fields / Action-Scoped Updates:**
   - `create` enforces `keys().hasAll(...) && keys().hasOnly(...)`.
   - `update` wraps `isValid...()` and restricts mutated keys via `affectedKeys().hasOnly(...)`.

---

## Phase 0: The "Dirty Dozen" Adversarial Payloads

### 1. Cross-User Profile Read/Write (Identity Spoofing)
```json
{
  "auth": { "uid": "attacker_uid", "token": { "email": "attacker@example.com", "email_verified": true } },
  "path": "/users/victim_uid",
  "operation": "get"
}
```
Expected: `PERMISSION_DENIED`.

### 2. Unverified Email Spoof on Profile Create
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": false } },
  "path": "/users/user_123",
  "operation": "create",
  "data": {
    "uid": "user_123",
    "email": "user@example.com",
    "displayName": "User",
    "photoURL": "",
    "createdAt": "REQUEST_TIME",
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED`.

### 3. Shadow Field / Privilege Escalation Injection on User Create
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123",
  "operation": "create",
  "data": {
    "uid": "user_123",
    "email": "user@example.com",
    "displayName": "User",
    "photoURL": "",
    "role": "admin",
    "isAdmin": true,
    "createdAt": "REQUEST_TIME",
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED`.

### 4. Blanket User Collection Listing
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users",
  "operation": "list"
}
```
Expected: `PERMISSION_DENIED`.

### 5. Orphaned Backup Without Parent User Document (Master Gate Bypass)
```json
{
  "auth": { "uid": "orphan_uid", "token": { "email": "orphan@example.com", "email_verified": true } },
  "path": "/users/orphan_uid/backups/workspace",
  "operation": "create",
  "data": {
    "ownerId": "orphan_uid",
    "version": 1,
    "clientUpdatedAt": 1730000000000,
    "clientInstanceId": "tab_1",
    "createdAt": "REQUEST_TIME",
    "updatedAt": "REQUEST_TIME",
    "bookmarks": [],
    "calendar": { "events": [], "country1Mode": "auto", "country1": "USA", "country2": "UK", "calendarCountry": "GLOBAL" },
    "todo": [],
    "todoSections": [],
    "todoActiveSection": "Today",
    "todoSeeded": true,
    "notes": { "sections": [], "notes": [], "activeSectionId": "sec-quick", "activeNoteId": "" },
    "settings": { "theme": "default-earth", "isDarkMode": true, "cardBgMode": "white", "textColor": "default", "pageName": "", "language": "English", "searchEngine": "google", "deletedDefaultWallpapers": [], "weatherTempUnit": "C", "weatherForecastMode": "daily", "weatherLocation": "", "weatherInputs": [] }
  }
}
```
Expected: `PERMISSION_DENIED` (parent `/users/orphan_uid` does not exist).

### 6. Invalid Backup Document ID Poisoning
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/arbitrary_junk_id$!",
  "operation": "create",
  "data": { "ownerId": "user_123" }
}
```
Expected: `PERMISSION_DENIED`.

### 7. OwnerId Spoofing in Backup Payload
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "create",
  "data": {
    "ownerId": "victim_uid",
    "version": 1,
    "clientUpdatedAt": 1730000000000,
    "clientInstanceId": "tab_1",
    "createdAt": "REQUEST_TIME",
    "updatedAt": "REQUEST_TIME",
    "bookmarks": [],
    "calendar": { "events": [], "country1Mode": "auto", "country1": "USA", "country2": "UK", "calendarCountry": "GLOBAL" },
    "todo": [],
    "todoSections": [],
    "todoActiveSection": "Today",
    "todoSeeded": true,
    "notes": { "sections": [], "notes": [], "activeSectionId": "sec-quick", "activeNoteId": "" },
    "settings": { "theme": "default-earth", "isDarkMode": true, "cardBgMode": "white", "textColor": "default", "pageName": "", "language": "English", "searchEngine": "google", "deletedDefaultWallpapers": [], "weatherTempUnit": "C", "weatherForecastMode": "daily", "weatherLocation": "", "weatherInputs": [] }
  }
}
```
Expected: `PERMISSION_DENIED`.

### 8. Client-Forged Timestamp Attack (Temporal Integrity Bypass)
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "create",
  "data": {
    "ownerId": "user_123",
    "version": 1,
    "clientUpdatedAt": 1730000000000,
    "clientInstanceId": "tab_1",
    "createdAt": "2020-01-01T00:00:00Z",
    "updatedAt": "2020-01-01T00:00:00Z",
    "bookmarks": [],
    "calendar": { "events": [], "country1Mode": "auto", "country1": "USA", "country2": "UK", "calendarCountry": "GLOBAL" },
    "todo": [],
    "todoSections": [],
    "todoActiveSection": "Today",
    "todoSeeded": true,
    "notes": { "sections": [], "notes": [], "activeSectionId": "sec-quick", "activeNoteId": "" },
    "settings": { "theme": "default-earth", "isDarkMode": true, "cardBgMode": "white", "textColor": "default", "pageName": "", "language": "English", "searchEngine": "google", "deletedDefaultWallpapers": [], "weatherTempUnit": "C", "weatherForecastMode": "daily", "weatherLocation": "", "weatherInputs": [] }
  }
}
```
Expected: `PERMISSION_DENIED`.

### 9. Immutable Field Tampering on Update (`createdAt` / `ownerId`)
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "update",
  "data": {
    "ownerId": "other_uid",
    "createdAt": "REQUEST_TIME",
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED`.

### 10. Value / Type Poisoning on Update (Scalar Array Element Instead of Map)
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "update",
  "data": {
    "todo": ["malicious_string_instead_of_map"],
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED`.

### 11. Resource Poisoning / Denial of Wallet Oversized String
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "update",
  "data": {
    "todoActiveSection": "<5000_char_string>",
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED` (`todoActiveSection.size() <= 128`).

### 12. Shadow Field Injection inside Nested Settings Map
```json
{
  "auth": { "uid": "user_123", "token": { "email": "user@example.com", "email_verified": true } },
  "path": "/users/user_123/backups/workspace",
  "operation": "update",
  "data": {
    "settings": {
      "theme": "default-earth",
      "isDarkMode": true,
      "cardBgMode": "white",
      "textColor": "default",
      "pageName": "",
      "language": "English",
      "searchEngine": "google",
      "deletedDefaultWallpapers": [],
      "weatherTempUnit": "C",
      "weatherForecastMode": "daily",
      "weatherLocation": "",
      "weatherInputs": [],
      "ghostField": "injected"
    },
    "updatedAt": "REQUEST_TIME"
  }
}
```
Expected: `PERMISSION_DENIED`.
