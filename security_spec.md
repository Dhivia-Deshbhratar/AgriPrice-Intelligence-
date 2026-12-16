# Firestore Security Specification

## 1. Data Invariants
1. A `FarmerProfile` document at `/users/{userId}` can only be read, created, or updated by the verified user whose `request.auth.uid == userId`.
2. A `LocationRouteSetup` document at `/users/{userId}/locationSetup/{setupId}` can only be read or written by the authenticated owner whose parent profile matches `request.auth.uid == userId`, with `userId` strictly matching `request.auth.uid`.
3. `createdAt` and `updatedAt` timestamps must match `request.time`, and `createdAt` and `uid` / `userId` are immutable after creation.
4. No unauthenticated access or cross-user PII reads are permitted anywhere in Firestore.

## 2. Adversarial Test Scenarios ("Dirty Dozen" Payloads)
1. Unauthenticated read on `/users/user_1` -> `PERMISSION_DENIED`
2. Cross-user read on `/users/user_2` as `user_1` -> `PERMISSION_DENIED`
3. Unverified email write on `/users/user_1` (`email_verified: false`) -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on `/users/user_1` create -> `PERMISSION_DENIED`
5. Identity spoofing (`uid: "user_2"`) on `/users/user_1` create -> `PERMISSION_DENIED`
6. Invalid `farmingCategory: "Livestock"` on `/users/user_1` -> `PERMISSION_DENIED`
7. Oversized `fullName` (> 120 chars) -> `PERMISSION_DENIED`
8. Fake client-side `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
9. Mutating immutable `uid` or `createdAt` on `/users/user_1` update -> `PERMISSION_DENIED`
10. Oversized path ID (> 128 chars or invalid characters) on `locationSetup` -> `PERMISSION_DENIED`
11. Cross-user write on `/users/user_2/locationSetup/current` as `user_1` -> `PERMISSION_DENIED`
12. Listing `/users` collection as any user -> `PERMISSION_DENIED`
