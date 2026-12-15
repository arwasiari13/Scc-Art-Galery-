# Artwork likes

Each artwork stores `likesCount: 0` when it is created. Its approved public record exposes the same `likesCount` value. The old `heartCount` name in the initial plan is replaced by `likesCount` throughout the production implementation.

Each visitor's like is stored at `artworks/{artworkId}/likes/{uid}` with `createdAt` and `userId`. Firebase Auth supplies the UID. Anonymous sign-in lets a visitor like artwork without completing a registration form. Anonymous accounts are device/browser identities, not a guarantee of one like per human. Link an anonymous account to email/password when the visitor signs up so their likes are preserved.

The backend `setArtworkLike({ artworkId, liked })` operation requires a valid Firebase ID token and a boolean desired state. It runs a Firestore transaction that reads the artwork, its public record, and the UID's like document before writing anything.

- Reject unapproved or unpublished artwork.
- If the desired state already matches the like document, return the current count without changing it.
- When adding a like, create the UID's document and increase both counts by one.
- When removing a like, delete the UID's document and reduce both counts by one without going below zero.
- Deny direct client writes to the like documents and counters.

Passing a desired state makes retries safe. Repeated requests cannot add multiple likes for the same UID. Use server timestamps, transactions, App Check and request limits for the deployed endpoint.

Visitors can read their own like document. Only administrators can list all likes. Public visitors can read the published count but cannot see who liked an artwork.

The featured gallery query orders public artwork by `likesCount` descending and `publishedAt` descending. Create a composite index for those two fields. The client updates displayed counts using Firestore listeners and reverts optimistic UI changes if a request fails.

This document specifies the intended implementation. The current gallery still uses local prototype hearts until the Firebase integration is deployed.
