# Study Hub Security Specification

## 1. Data Invariants
1. Every document lives strictly under `/users/{uid}` or a subcollection (`/tasks`, `/classes`, `/notes`) owned by `{uid}`.
2. A user can only read, list, create, update, or delete their own documents (`request.auth.uid == uid`).
3. Writes require a verified email (`request.auth.token.email_verified == true`), matching Google sign-in.
4. `uid`, `ownerId`, and `createdAt` are immutable after creation.
5. `createdAt` and `updatedAt` must strictly equal `request.time` on creation, and `updatedAt` must equal `request.time` on updates.
6. Every document ID (`uid`, `taskId`, `classId`, `noteId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters on single-document operations.
7. Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`. No extra/shadow keys are allowed (`hasOnly`).
8. Subcollection list queries enforce `isOwner(uid) && resource.data.ownerId == request.auth.uid`.
9. PII (`email` inside `/users/{uid}`) is strictly owner-only and immutable after creation.

## 2. Dirty Dozen Malicious Payloads
1. **Unauthenticated Task Create**: No auth token creating `/users/u1/tasks/t1`.
2. **Cross-User Read (PII Leak)**: User `u2` reading `/users/u1` containing `email`.
3. **Cross-User Task Write**: User `u2` creating `/users/u1/tasks/t1`.
4. **Owner Spoofing**: User `u1` creating `/users/u1/tasks/t1` with `ownerId: "u2"`.
5. **Shadow Field Injection**: User `u1` creating a task with extra field `isAdmin: true`.
6. **Unverified Email Write**: User `u1` with `email_verified: false` creating a note.
7. **ID Poisoning**: Creating `/users/u1/tasks/` with a 200-char invalid ID containing spaces.
8. **Client Timestamp Forgery**: Creating a note with `createdAt: new Date('2020-01-01')`.
9. **Immutable Owner Mutation**: Updating a task to change `ownerId` to `"u2"`.
10. **Value Poisoning**: Updating a task `priority` to `"critical"` (invalid enum).
11. **Oversized Note Body**: Creating a note with `content` length > 8000 characters.
12. **Unscoped List Query**: User `u2` listing `/users/u1/tasks` where `resource.data.ownerId != "u2"`.
