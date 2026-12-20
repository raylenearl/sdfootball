# Security Specification — San Diego Football Network Score Manager

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified Firestore path is denied for reads and writes.
2. **Public Scoreboard Read, Admin-Only Write**: `scoreOverrides/{gameId}` and `customGames/{gameId}` contain strictly non-PII public sports scores and are readable by all visitors; only the verified bootstrapped admin (`sdfootballnetwork@gmail.com` with `email_verified == true`) or a UID listed in `/admins/{uid}` may create, update, or delete records.
3. **No Self-Assigned Roles**: Clients cannot write to `/admins/{userId}`.
4. **Immutable Ownership & Timestamps**: `gameId`, `createdAt`, and `createdBy` cannot be altered on update. `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
5. **Strict Schema & Bounds**: Every string field enforces a `maxLength`, every score field is either `null` or a finite number in `[0, 250]`, every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and `hasAll` / `hasOnly` block any undeclared shadow fields.
6. **Zero PII Exposure**: Neither `scoreOverrides` nor `customGames` stores email addresses, phone numbers, or user profile details — only Firebase Auth UIDs (`updatedBy`, `createdBy`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Unauthenticated Write**: Create `/scoreOverrides/g-test` with no `request.auth`.
2. **Non-Admin Authenticated Write**: Create `/scoreOverrides/g-test` as `visitor@example.com` (`email_verified: true`).
3. **Email Spoofing Attack**: Update `/scoreOverrides/g-test` as `sdfootballnetwork@gmail.com` with `email_verified: false`.
4. **Shadow Field Injection**: Admin creates `/scoreOverrides/g-test` containing extra undeclared key `isAdmin: true`.
5. **ID Poisoning**: Admin creates `/scoreOverrides/invalid$id!with*spaces` or a 200-char ID.
6. **Score Type Poisoning**: Admin sets `awayScore: "28"` (string instead of number/null).
7. **Out-of-Bounds Score**: Admin sets `homeScore: 999999` or `-5`.
8. **UpdatedBy Spoofing**: Admin sets `updatedBy: "someone-elses-uid"` instead of `request.auth.uid`.
9. **Client Timestamp Forgery**: Admin passes `updatedAt` != `request.time`.
10. **Immutable Field Tampering**: Admin updates `createdAt` or `gameId` on an existing `/scoreOverrides/g-test`.
11. **Oversized Headline DoS**: Admin sets `headlineNote` to a 2000-character string.
12. **Privilege Escalation**: Any signed-in user tries to create `/admins/{theirUid}` with `{ uid: theirUid, role: "admin" }`.
