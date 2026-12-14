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

### Rules

- **Owner only:** only the owner can create, list and cancel the invitations of a vehicle. A shared user receives 403 and a user without access receives 404.
- **Invalid invitees:** inviting yourself or a user who already has access returns 400, and an unknown email returns 404.
- **One pending invitation:** a partial unique index on the vehicle and the invited user, which only covers pending invitations, rejects a second one with 409. A declined or accepted invitation does not prevent inviting the same user again.
- **Recipient only:** accepting and declining are restricted to the invited user. An invitation that does not exist, belongs to someone else or is no longer pending is reported as 404 with the same message, so its existence is not revealed.
- **Answering is atomic:** the status changes from `pending` with a single conditional update, so two simultaneous requests cannot both answer the same invitation. The same applies to cancelling, which deletes the pending invitation.
- **Accepting adds the user:** after the invitation is marked as accepted, the user is added to the vehicle with the atomic `$push` that already existed. If that fails (for example because the vehicle was deleted), the invitation goes back to `pending` and the error is propagated.
- **Declining is final for that invitation,** and the owner can send a new one.
- **Deleting a vehicle** also deletes all its invitations, whatever their status, after the vehicle and its events.

### Module boundaries

- `InvitationsModule` owns the invitations and imports `VehicleAccessModule`. It never imports the vehicle module.
- The atomic operation that adds a user to a vehicle moved to `VehicleAccessService.addUser`, so the invitations can grant access without depending on the vehicle module.
- `VehicleModule` imports `InvitationsModule`, which exports `InvitationsService`, to delete the invitations of a deleted vehicle. The dependency goes only from vehicles to invitations, so there are no circular module dependencies.
- `VehicleSharingService` only keeps removing users, and no longer depends on Firebase.

### Frontend

- `InvitationService` loads the pending invitations from `GET /invitations` when the user logs in, clears them when the user logs out, answers them through the API and reloads the vehicles after accepting. If the backend answers 404 to an answer (for example because the owner cancelled the invitation), the invitation is removed from the bell.
- The users modal sends an invitation instead of adding the user, shows a confirmation and stays open. It also shows the pending invitations of the vehicle to the owner, with a button to cancel each one. Backend errors are shown as readable text.
- The frontend `VehicleAccessService`, which hid the vehicles with an invitation that was not accepted, was removed: the backend only returns the vehicles the user can access.
- The mock mode and the automatic fallback to mock data are kept. The mock invitations are decoupled from the mock vehicles, and the mock service stores the invitations created from the modal.

## Alternatives considered

- **Keep the immediate sharing and notify the user afterwards:** it is the simplest, but the recipient still has no say. It was rejected because consent is the point of the change.
- **Record the pending request in the vehicle document, as a user with a status:** it avoids a new collection, but the filter that decides who can access a vehicle matches `users.userId`, so every query that uses it would have to exclude the pending entries or the user would get access too early. It also makes listing the invitations of a recipient require a search across vehicles. It was rejected.
- **Accept the invitation from a link sent by email:** it requires sending emails and managing tokens, which is outside the scope of the epic. It was rejected, and the notification bell is used instead.
- **Invite emails that have no account yet:** it would require matching the invitation when the user registers. It was rejected, and an unknown email keeps answering 404, as the direct sharing did.
- **Use database transactions to accept an invitation:** they would make the two writes atomic, but they need a replica set, which a local standalone MongoDB and the in-memory database of the end-to-end tests do not provide. Conditional updates plus a compensation (put the invitation back to `pending`) were chosen.
- **Add a `cancelled` status instead of deleting the invitation:** it would keep a history, but it changes the status enum and the frontend model for a history that nobody uses. It was rejected.
- **Keep the frontend filter by invitation status:** it was rejected because the backend already returns only the accessible vehicles, so the filter had nothing left to hide.
- **Deliver the invitations in real time (WebSocket or server-sent events):** it is a larger change that is not needed to make sharing require consent. It was rejected for now.

## Consequences

- A user is added to a vehicle only after accepting, and only the recipient can answer an invitation.
- The API contract changes for any client other than the frontend: `POST /vehicles/:id/users` no longer exists. The frontend stopped using it in #665, so it was not affected.
- The backend is covered by unit tests (498 passing in 34 suites, with 100% of statements, branches, functions and lines) and by end-to-end tests (167 passing and 1 todo in 5 suites). The frontend has 1142 passing tests, with Statements 98.76%, Branches 94.58%, Functions 98.02% and Lines 98.89%.
- The invitation keeps a copy of the vehicle name and the owner email from the moment it was created, so renaming the vehicle is not reflected in a pending invitation.
- Accepted and declined invitations are kept until the vehicle is deleted. They are not listed by the API, and they do not prevent inviting the user again, since the unique index only covers pending invitations.
- Looking up the invited email in Firebase tells the owner whether an account exists for it. The direct sharing already behaved like this.
- Accepting is two writes without a transaction. If putting the invitation back to `pending` also fails after adding the user failed, the invitation stays as accepted without giving access, and the owner has to invite the user again. If the owner sends a new invitation at that very moment, the unique index rejects the second write. Both cases are unlikely and were left as they are.
- If deleting the events or the invitations fails after the vehicle was deleted, they are left without a vehicle. Pending invitations in that state can still be listed by their recipient, but accepting them answers 404.
- The notification bell loads the invitations when the user logs in, and the list of pending invitations of a vehicle is loaded when the owner opens the modal. A new invitation is seen after reloading, and the user list of the modal shows a user who accepted only after the vehicle list is loaded again.
- Invitations do not expire.

### Follow-ups

- Deliver the invitations in real time (polling, server-sent events or WebSockets) so the bell and the modal refresh by themselves.
- Add an expiration date to the pending invitations.
- Notify the recipient by email.
- Decide how long accepted and declined invitations are kept, and clean up the old ones.
- Use transactions for accepting an invitation and for the deletion of a vehicle with its events and invitations, if the database is moved to a replica set.

Future changes to how vehicles are shared should be made on the server first, keeping the frontend aligned with them, and covered by unit and end-to-end tests.

---

[↑ Back to top](#adr-0006-invitation-based-vehicle-sharing)
