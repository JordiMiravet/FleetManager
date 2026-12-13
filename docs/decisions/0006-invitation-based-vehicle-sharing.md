# ADR 0006: Invitation-based vehicle sharing

Back to the [ADR index](index.md).

- **Status:** Accepted
- **Date:** 2026-12-13
- **Related:** Epic #660, tasks #661 to #668 and #669. Supersedes the sharing rule of [ADR 0004](0004-backend-authorization-and-module-boundaries.md). See the [Architecture Guide](../architecture.md) for the resulting structure.

## Context

[ADR 0004](0004-backend-authorization-and-module-boundaries.md) enforced the authorization rules on the server, and one of them was that the owner of a vehicle shares it with another user by email. That sharing was immediate: `POST /vehicles/:id/users` looked up the user in Firebase and added them to the vehicle in the same request.

This had two problems:

- The recipient never decided anything. A user could be given access to a vehicle, and to its location and events, without knowing it.
- The frontend already had the interface of an invitation system (notification bell, invitation cards and statuses), but it worked only on a static list of mock invitations that was never loaded or cleared, and no backend supported it. The epic of ADR 0004 left the invitations backend out on purpose.

The goal was to make sharing require the consent of the recipient, and to connect the existing interface to the backend.

## Decision

Sharing a vehicle is done with invitations. The owner sends an invitation by email, the recipient accepts or declines it from the notification bell, and the user is added to the vehicle only when the invitation is accepted. The change was made in independent tasks (#661 to #668), each with its own pull request, adding the new behavior first and removing the old one last, so the application worked after every merge.

### Invitations

An invitation is a document with the vehicle id and name, the owner id and email, the id and email of the invited user, a status (`pending`, `accepted` or `declined`) and dates. The invited user is identified by their Firebase uid, found by email when the invitation is created, so only users with an account can be invited (404 otherwise).

The vehicle name and the owner email are stored in the invitation, so the recipient can see them without having access to the vehicle.

### Routes

| Route | Who | Purpose |
| --- | --- | --- |
| `POST /vehicles/:id/invitations` | Owner | Create a pending invitation |
| `GET /vehicles/:id/invitations` | Owner | List the pending invitations of the vehicle |
| `DELETE /vehicles/:id/invitations/:invitationId` | Owner | Cancel a pending invitation |
| `GET /invitations` | Any user | List the pending invitations of the current user |
| `POST /invitations/:id/accept` | Invited user | Accept the invitation and get access |
| `POST /invitations/:id/decline` | Invited user | Decline the invitation |

`POST /vehicles/:id/users` is removed and now answers 404. `DELETE /vehicles/:id/users/:userId` is unchanged: the owner can remove a user and a shared user can leave the vehicle.
