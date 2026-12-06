# Security Specification — 단청운담 (丹靑運談) Firestore Rules

## 1. Data Invariants
1. Every document in `/members/{memberId}` must belong to an email-verified authenticated user (`ownerUid == request.auth.uid`), have `isDemo == false`, `realName` between 1 and 5 characters, valid `username` (`^[a-z0-9_]{4,16}$`), valid `phoneNumber` (9–24 chars), server-validated `createdAt == request.time`, and immutable `id`, `ownerUid`, `username`, and `createdAt`.
2. Every document in `/readings/{readingId}` must reference an existing `/members/{memberId}` owned by the same `request.auth.uid`, enforce `ownerUid == request.auth.uid`, and lock `id`, `ownerUid`, `memberId`, and `createdAt` against mutation.
3. `/publicUsernames/{username}` holds zero PII and cannot be listed (`allow list: if false`), preventing user enumeration while enabling single-username uniqueness checks.
4. Only the verified administrator (`request.auth.token.email == 'kmj890309@gmail.com' && request.auth.token.email_verified == true`) may list all members/readings, delete other users' accounts, or modify `/siteConfig/main`, `/articles/{articleId}`, and `/analytics/main`.
5. No client-provided timestamps are accepted; `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/list on `/members` or `/readings`.
2. Unverified email (`email_verified: false`) attempting to read/write `/members/{id}`, even with spoofed admin email.
3. Authenticated user A attempting `get` or `list` on `/members` belonging to user B.
4. Blanket `list` query on `/members` without `where('ownerUid', '==', auth.uid)` by non-admin.
5. `create` on `/members/{id}` with `ownerUid` set to another user's UID (Identity Spoofing).
6. `create` on `/members/{id}` with an extra ghost field `isAdmin: true` or `role: 'admin'` (Shadow Update / Privilege Escalation).
7. `create` on `/members/{id}` with `id` length > 128 or illegal characters (`../../admin`) (ID Poisoning).
8. `create` on `/members/{id}` with forged client `createdAt` not equal to `request.time` (Temporal Poisoning).
9. `update` on `/members/{id}` attempting to mutate `realName`, `ownerUid`, `username`, or `createdAt` (Immortal Field tampering).
10. `create` on `/readings/{id}` referencing a non-existent `memberId` or another user's `memberId` (Orphaned / Foreign Record Injection).
11. Unauthenticated or non-admin `list` on `/publicUsernames` (Username Enumeration).
12. Non-admin write to `/siteConfig/main`, `/articles/{id}`, or `/analytics/main`.
