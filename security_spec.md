# REXTECH.BLOGGING Firestore Security Specification

## 1. Data Invariants
1. Private account PII (`users/{userId}`) is strictly readable only by the owning user (`uid == userId`) or a verified admin (`email_verified == true`).
2. Public author metadata (`public_profiles/{userId}`) contains zero PII (`email`, `phone`, `address`) and is writable only by the owning verified user.
3. Published articles (`articles/{articleId}` with `status == 'published'`) are publicly readable; drafts (`status == 'draft'`) are readable only by `authorId == auth.uid` or an admin.
4. Only the article author or an admin may edit or delete an article; only an admin may toggle `featured`.
5. Every `create` and `update` enforces strict schema shape (`hasAll` + `hasOnly`), field types, string size bounds, bounded array sizes (`tags <= 10`, `galleryImages <= 8`), and server timestamps (`request.time`).
6. Likes and bookmarks use deterministic IDs (`{articleId}_{userId}`), validate parent article existence, and bind `userId == request.auth.uid`.
7. Comments and reports verify parent article existence via `exists()` and bind `authorId` / `reporterId == request.auth.uid`.
8. Notifications are readable and updatable (`read` flag only) strictly by `recipientId == request.auth.uid`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Token with `email: 'rounakkarmakae@gmail.com'` and `email_verified: false` attempting admin delete on `/articles/a1`.
2. **Self-Assigned Admin Escalation**: Creating `/users/u1` with `{ role: 'admin' }` or `{ isAdmin: true }`.
3. **PII Blanket Read**: User `u2` calling `get` or `list` on `/users/u1`.
4. **Private Draft Leak**: Unauthenticated user or `u2` calling `get` or `list` on `/articles/draft_1` where `status == 'draft'` and `authorId == 'u1'`.
5. **Shadow Field Injection on Article**: Author `u1` creating `/articles/a1` with `{ ..., featured: true }` or `{ ..., likesCount: 999 }`.
6. **Unauthorized Article Edit**: User `u2` attempting to update `/articles/a1` owned by `u1`.
7. **Author ID Hijack**: User `u2` creating `/articles/a2` with `authorId: 'u1'`.
8. **Client Timestamp Forgery**: Creating `/articles/a1` with `createdAt` set to a past timestamp instead of `request.time`.
9. **ID Poisoning**: Creating `/articles/../../../../etc/passwd` or a 500-char ID string.
10. **Unbounded Array / Payload Exhaustion**: Creating `/articles/a1` with 25 tags or a 200KB `contentHtml`.
11. **Orphan Comment / Like**: Creating `/comments/c1` or `/article_likes/nonexistent_u1` referencing a non-existent `articleId`.
12. **Notification Hijack**: User `u2` reading `/notifications/n1` where `recipientId == 'u1'`, or updating `recipientId` on their own notification.
