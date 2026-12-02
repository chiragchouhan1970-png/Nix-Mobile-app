# CEASER NIX Security Specification

## 1. Data Invariants
- Every preference document under `/users/{userId}/preferences/settings` MUST belong strictly to the authenticated user (`request.auth.uid == userId` and `request.resource.data.uid == request.auth.uid`).
- Write operations require a verified email (`request.auth.token.email_verified == true`).
- No PII (email, phone, address) is stored in public or listable collections; user settings contain only preferences and display name.
- No collection-wide `list` access is permitted anywhere.
- Server timestamps (`request.time`) are strictly enforced on `createdAt` (immutable) and `updatedAt`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/user123/preferences/settings` -> `PERMISSION_DENIED`
2. Cross-user read by `user456` on `/users/user123/preferences/settings` -> `PERMISSION_DENIED`
3. Collection `list` query on `/users` -> `PERMISSION_DENIED`
4. Create with spoofed `uid` (`uid: "victim"`) -> `PERMISSION_DENIED`
5. Create with unverified email token (`email_verified: false`) -> `PERMISSION_DENIED`
6. Create with extra shadow field (`isAdmin: true`) -> `PERMISSION_DENIED`
7. Create with oversized `companionName` (> 32 chars) -> `PERMISSION_DENIED`
8. Create with invalid `theme` enum (`theme: "neon-pink"`) -> `PERMISSION_DENIED`
9. Create with forged client `createdAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`
10. Update mutating immutable `uid` or `createdAt` -> `PERMISSION_DENIED`
11. Update injecting ghost field (`role: "admin"`) -> `PERMISSION_DENIED`
12. Update with invalid `hudBrightness` (`250` > 100 or `-10`) -> `PERMISSION_DENIED`
13. Update with invalid `avatarCharacter` (`"alien"` not in the 12 valid companion character IDs) or invalid hat/glasses/accessory/color enum -> `PERMISSION_DENIED`

