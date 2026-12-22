# Security Specification — San Diego Football Network Score Manager

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every unspecified Firestore path is denied for reads and writes.
2. **Public Scoreboard Read, Admin-Only Write**: `scoreOverrides/{gameId}` and `customGames/{gameId}` contain strictly non-PII public sports scores and are readable by all visitors; only the verified bootstrapped admin (`sdfootballnetwork@gmail.com` with `email_verified == true`) or a UID listed in `/admins/{uid}` may create, update, or delete records.
3. **No Self-Assigned Roles**: Clients cannot write to `/admins/{userId}`.
4. **Immutable Ownership & Timestamps**: `gameId`, `createdAt`, and `createdBy` cannot be altered on update. `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
5. **Strict Schema & Bounds**: Every string field enforces a `maxLength`, every score field is either `null` or a finite number in `[0, 250]`, every document ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and `hasAll` / `hasOnly` block any undeclared shadow fields.
6. **Zero PII Exposure**: Neither `scoreOverrides` nor `customGames` stores email addresses, phone numbers, or user profile details — only Firebase Auth UIDs (`updatedBy`, `createdBy`).
7. **PII Isolation on Newsletter Signups**: `/newsletterSubscribers/{subscriberId}` is strictly create-only for visitors (enforcing strict `hasAll`/`hasOnly` keys, valid email regex & length `[5, 160]`, allowlisted `cadence` and `source`, and `createdAt == request.time`). Public visitors can NEVER `get`, `list`, `update`, or `delete` subscriber records; only the verified admin (`sdfootballnetwork@gmail.com` with `email_verified == true`) can read or delete records.

## 2. The "Dirty Dozen" Attack Payloads (All Must Be Denied)
1. **Unauthenticated Write**: Create `/scoreOverrides/g-test` with no `request.auth`.
2. **Non-Admin Authenticated Write**: Create `/scoreOverrides/g-test` as `visitor@example.com` (`email_verified: true`).
3. **Email Spoofing Attack**: Update `/scoreOverrides/g-test` as `sdfootballnetwork@gmail.com` with `email_verified: false`.
4. **Shadow Field Injection**: Admin creates `/scoreOverrides/g-test` containing extra undeclared key `isAdmin: true`, or visitor injects extra field into `/newsletterSubscribers/{id}`.
5. **ID Poisoning**: Admin creates `/scoreOverrides/invalid$id!with*spaces` or visitor creates `/newsletterSubscribers/bad@email.com` or a 200-char ID.
6. **Score Type Poisoning**: Admin sets `awayScore: "28"` (string instead of number/null).
7. **Out-of-Bounds Score**: Admin sets `homeScore: 999999` or `-5`.
8. **UpdatedBy Spoofing**: Admin sets `updatedBy: "someone-elses-uid"` instead of `request.auth.uid`.
9. **Client Timestamp Forgery**: Admin passes `updatedAt` != `request.time`, or subscriber passes forged `createdAt` != `request.time`.
10. **Immutable Field Tampering**: Admin updates `createdAt` or `gameId` on an existing `/scoreOverrides/g-test`, or anyone attempts to update a `/newsletterSubscribers/{id}` record.
11. **Oversized Field / Bad Email DoS**: Admin sets `headlineNote` > 500 chars, or visitor submits invalid/oversized email (> 160 chars) or non-allowlisted `cadence`/`source` to `/newsletterSubscribers/{id}`.
12. **Privilege Escalation & PII Scraping**: Any signed-in user tries to create `/admins/{theirUid}`, or any non-admin tries to `get` or `list` `/newsletterSubscribers`.

