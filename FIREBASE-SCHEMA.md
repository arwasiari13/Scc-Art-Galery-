# SCC gallery Firebase plan

The dashboards currently use local demo data. These collections describe the production implementation. Firebase Authentication handles passwords. Never store passwords in Firestore.

## Collections

| Path | Fields |
| --- | --- |
| `users/{uid}` | `name`, `email`, `instagramUsername`, `status` (`pending`, `approved`, `declined`, `suspended`), `reviewNote`, `createdAt`, `reviewedAt`, `reviewedBy` |
| `applications/{uid}/samples/{sampleId}` | `title`, `description`, `storagePath`, `createdAt` |
| `artworks/{artworkId}` | `artistId`, `title`, `description`, `storagePath`, `status` (`pending`, `approved`, `changes_requested`, `declined`), `reviewNote`, `createdAt`, `reviewedAt`, `reviewedBy` |
| `publicArtworks/{artworkId}` | `artistId`, `artistName`, `instagramUsername`, `title`, `description`, `publishedStoragePath`, `publishedAt`, `heartCount` |
| `adminNotifications/{eventId}` | `type` (`artist_registered`, `artwork_submitted`), `artistId`, `artworkId` (optional), `createdAt` |
| `users/{adminUid}/notificationReads/{eventId}` | `readAt` |
| `users/{uid}/notifications/{eventId}` | `type`, `message`, `artworkId` (optional), `createdAt`, `readAt` |

All dates are Firestore timestamps. IDs use the Firebase Auth UID or generated document IDs. Store Instagram usernames without `@`. Public profiles must omit email and private review notes.

## Approval workflow

1. Registration creates an Auth account and a pending user profile. A trusted backend creates an admin notification.
2. A pending artist can submit private application samples so the admin can inspect their drawings. These samples are separate from public gallery submissions.
3. The admin approves or declines the artist and adds a review note. The artist sees the outcome in their dashboard.
4. Only an approved artist can submit a new gallery artwork. New artwork always starts pending. A backend trigger creates an admin notification.
5. Approval of an artist does not approve any artwork automatically. Each artwork receives its own review.
6. Artwork approval copies the reviewed file to a separate published Storage path and creates a publicArtworks document. Changes or replacements require a new pending submission. The approved snapshot is never overwritten by the artist.
7. Declines and requests for changes send an in-app notification to the artist. Suspension removes that artist’s public artwork from publication.

Admin notifications use a Firestore realtime listener. Email or browser push notifications are optional later features. Use deterministic event IDs in backend triggers to avoid duplicate notifications on retries.

## Storage paths

- `applications/{uid}/{sampleId}/{fileName}` for private application samples
- `submissions/{uid}/{artworkId}/{fileName}` for private artwork awaiting review
- `published/{artworkId}/{fileName}` for approved artwork only

Validate file type, size, actual image content, and ownership. Use immutable uploaded file paths. Keep pending image files private and avoid public download-token URLs. Admins and owners load private files through authenticated Storage access.

## Access model

Use a server-issued `admin: true` custom claim. Never accept an admin role from signup or an editable profile field.

- Owners can read their profile, samples, submissions and notifications.
- Only admins can read every artist’s email, review submissions, or read admin notifications.
- Public visitors read only publicArtworks and published images.
- Account status, review outcomes, publication, notification creation and heart counters are written only by trusted backend functions using the Admin SDK.
- Backend functions must verify the Firebase ID token, admin claim where needed, input schema and artist status. Admin SDK bypasses Firestore rules.
- Signup must force pending status, even if the request supplies another status.
- Storage rules must check the user’s approval for new gallery submissions and block overwriting existing files.

## Suggested backend operations

`registerArtist`, `submitApplicationSample`, `reviewArtist`, `submitArtwork`, `reviewArtwork`, `setHeart`, `markNotificationRead`.

Create artist approval and artwork review in transactions. Use idempotent publication jobs to coordinate Firestore and Storage because they cannot share a transaction. Return success only after publication completes. Notification triggers should be deployed on the backend, not implemented as client writes.

## Query indexes

- artworks — artistId ascending, createdAt descending
- artworks — status ascending, createdAt ascending
- users — status ascending, createdAt ascending
- publicArtworks — heartCount descending, publishedAt descending

The supplied rules deny client writes by default. Add the trusted backend operations and test access with the Firebase Emulator before connecting the UI. This document is the schema and implementation plan, not a deployed backend.
