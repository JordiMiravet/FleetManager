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
