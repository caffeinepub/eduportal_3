# EduPortal

## Current State
- Full-stack education platform with Motoko backend + React frontend
- Classes 9, 10, 11 -- public browsing for students, admin content management
- Admin login currently uses Internet Identity (decentralized cryptographic auth)
- Content items have a "View" button that opens file in new tab (no inline player)
- Upload area shows file limit but no explicit 1GB cap messaging
- SubjectPage shows content list with external link + download buttons only
- AdminLoginPage uses Internet Identity flow with useInternetIdentity hook

## Requested Changes (Diff)

### Add
- Password-based admin login (password: `12345678`) replacing Internet Identity -- store a hashed/salted password client-side check with session storage for admin state
- Built-in media player on SubjectPage: video player (HTML5 `<video>`) for video files, audio player (`<audio>`) for audio files, PDF/image inline viewer (iframe or `<img>`) with fallback download
- Content viewer modal/panel that opens inline when student clicks content item
- 1GB file size limit notice in upload area and client-side validation blocking files > 1GB

### Modify
- AdminLoginPage: replace Internet Identity button with username/password form (password `12345678`), store admin session in sessionStorage
- AdminDashboard: read admin status from sessionStorage instead of Internet Identity
- SubjectPage content items: replace "View" (external link) button with "Open" button that opens inline player modal
- Upload form: add client-side file size check (> 1GB = error toast, reject file)
- Navbar: admin login link goes to `/admin/login`, logout clears sessionStorage

### Remove
- Internet Identity dependency from admin login flow (useInternetIdentity hook still present but not used for admin auth)
- `isCallerAdmin` backend check for admin dashboard access (replaced by local password session)

## Implementation Plan
1. Create `useAdminAuth` hook: reads/writes admin session from sessionStorage, exposes `isAdmin`, `login(password)`, `logout()`
2. Rewrite `AdminLoginPage` to show a password input form, call `login("12345678")` on submit, redirect to `/admin` on success
3. Rewrite `AdminDashboard` auth guard to use `useAdminAuth` instead of `useIsAdmin` + `useInternetIdentity`
4. Create `ContentViewerModal` component: detects file type and renders `<video>`, `<audio>`, `<iframe>`, or `<img>` accordingly; fallback download button
5. Update `SubjectPage` to add "Open" button per content item that opens `ContentViewerModal`
6. Update `UploadContentTab` to validate file size <= 1GB before allowing upload
7. Update Navbar logout to call `useAdminAuth.logout()` when admin is logged in
