import {
  as,
  createEvent,
  createVehicle,
  inviteUser,
  shareVehicle,
  type InvitationBody,
  type VehicleBody,
} from './support/api';
import {
  createTestApp,
  UNKNOWN_ID,
  USERS,
  type TestApp,
} from './support/test-app';

interface ErrorBody {
  message: string | string[];
}

const { owner, guest, stranger } = USERS;

describe('Invitations (e2e)', () => {
  let t: TestApp;
  let vehicle: VehicleBody;

  const invite = (uid: string, vehicleId: string, body: object) =>
    as(t, uid).post(`/vehicles/${vehicleId}/invitations`).send(body);
  const listPending = (uid: string) => as(t, uid).get('/invitations');
  const accept = (uid: string, id: string) =>
    as(t, uid).post(`/invitations/${id}/accept`);
  const decline = (uid: string, id: string) =>
    as(t, uid).post(`/invitations/${id}/decline`);

  const pendingIds = async (uid: string): Promise<string[]> => {
    const res = await listPending(uid).expect(200);

    return (res.body as InvitationBody[]).map((invitation) => invitation._id);
  };

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  beforeEach(async () => {
    await t.clearDatabase();
    vehicle = await createVehicle(t, owner.uid, { name: 'Van' });
  });

  describe('POST /vehicles/:id/invitations', () => {
    describe('as the owner', () => {
      it('creates a pending invitation', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(201);
        const body = res.body as InvitationBody;

        expect(body).toMatchObject({
          vehicleId: vehicle._id,
          vehicleName: 'Van',
          ownerId: owner.uid,
          ownerEmail: owner.email,
          invitedUserId: guest.uid,
          invitedEmail: guest.email,
          status: 'pending',
        });
        expect(body._id).toEqual(expect.any(String));
        expect(Number.isNaN(Date.parse(body.invitedAt))).toBe(false);
      });

      it('trims the email', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: `  ${guest.email} `,
        }).expect(201);

        expect((res.body as InvitationBody).invitedEmail).toBe(guest.email);
      });

      it('does not give access to the invited user', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );

        const guestVehicles = await as(t, guest.uid)
          .get('/vehicles')
          .expect(200);
        const ownerVehicle = await as(t, owner.uid)
          .get(`/vehicles/${vehicle._id}`)
          .expect(200);

        expect(guestVehicles.body).toEqual([]);
        expect((ownerVehicle.body as VehicleBody).users).toEqual([]);
      });

      it('allows inviting different users to the same vehicle', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );
        await invite(owner.uid, vehicle._id, { email: stranger.email }).expect(
          201,
        );
      });

      it('rejects a second pending invitation for the same user', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );

        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(409);

        expect((res.body as ErrorBody).message).toBe(
          'This user already has a pending invitation for this vehicle',
        );
      });
    });

    describe('invalid invitees', () => {
      it('returns 404 when no user exists with that email', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: 'nobody@example.com',
        }).expect(404);

        expect((res.body as ErrorBody).message).toBe(
          'User not found with this email',
        );
      });

      it('returns 400 when the owner invites themself', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: owner.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe(
          'You cannot invite yourself',
        );
      });

      it('returns 400 when the user already has access', async () => {
        await shareVehicle(t, vehicle._id, owner.uid, guest.email);

        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe(
          'User already has access to this vehicle',
        );
      });
    });

    describe('without being the owner', () => {
      it('returns 403 to a shared user', async () => {
        await shareVehicle(t, vehicle._id, owner.uid, guest.email);

        const res = await invite(guest.uid, vehicle._id, {
          email: stranger.email,
        }).expect(403);

        expect((res.body as ErrorBody).message).toBe(
          'Only the owner can invite users',
        );
      });

      it('returns 404 to a user without access', async () => {
        const res = await invite(stranger.uid, vehicle._id, {
          email: guest.email,
        }).expect(404);

        expect((res.body as ErrorBody).message).toBe('Vehicle not found');
      });

      it('returns 404 for a vehicle that does not exist', async () => {
        await invite(owner.uid, UNKNOWN_ID, { email: guest.email }).expect(404);
      });
    });

    describe('validation', () => {
      it.each([
        ['an invalid email', { email: 'not-an-email' }],
        ['a missing email', {}],
        ['an unknown property', { email: 'a@b.com', role: 'admin' }],
      ])('returns 400 for %s', async (_label, body) => {
        await invite(owner.uid, vehicle._id, body).expect(400);
      });

      it('returns 400 for an invalid vehicle id', async () => {
        const res = await invite(owner.uid, 'not-an-id', {
          email: guest.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe('The id is not valid');
      });
    });
  });

  describe('GET /invitations', () => {
    it('lists the pending invitations of the invited user', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      const res = await listPending(guest.uid).expect(200);

      expect(res.body).toEqual([invitation]);
    });

    it('lists only the invitations of the current user', async () => {
      const forGuest = await inviteUser(t, vehicle._id, owner.uid, guest.email);
      await inviteUser(t, vehicle._id, owner.uid, stranger.email);

      expect(await pendingIds(guest.uid)).toEqual([forGuest._id]);
    });

    it('returns an empty list when the user has no invitations', async () => {
      await inviteUser(t, vehicle._id, owner.uid, guest.email);

      const res = await listPending(stranger.uid).expect(200);

      expect(res.body).toEqual([]);
    });

    it('does not list the accepted or declined invitations', async () => {
      const other = await createVehicle(t, owner.uid);
      const toAccept = await inviteUser(t, vehicle._id, owner.uid, guest.email);
      const toDecline = await inviteUser(t, other._id, owner.uid, guest.email);

      await accept(guest.uid, toAccept._id).expect(200);
      await decline(guest.uid, toDecline._id).expect(200);

      expect(await pendingIds(guest.uid)).toEqual([]);
    });
  });

  describe('POST /invitations/:id/accept', () => {
    it('returns the accepted invitation', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      const res = await accept(guest.uid, invitation._id).expect(200);

      expect(res.body).toMatchObject({
        _id: invitation._id,
        vehicleId: vehicle._id,
        invitedUserId: guest.uid,
        status: 'accepted',
      });
    });

    it('gives access to the vehicle', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await accept(guest.uid, invitation._id).expect(200);

      const guestVehicles = await as(t, guest.uid).get('/vehicles').expect(200);
      const ownerVehicle = await as(t, owner.uid)
        .get(`/vehicles/${vehicle._id}`)
        .expect(200);

      expect(
        (guestVehicles.body as VehicleBody[]).map((item) => item._id),
      ).toEqual([vehicle._id]);
      expect((ownerVehicle.body as VehicleBody).users).toEqual([
        { userId: guest.uid, email: guest.email },
      ]);
    });

    it('removes the invitation from the pending list', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await accept(guest.uid, invitation._id).expect(200);

      expect(await pendingIds(guest.uid)).toEqual([]);
    });

    it('lets the new user work with the vehicle', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await accept(guest.uid, invitation._id).expect(200);

      await createEvent(t, guest.uid, vehicle._id);
    });

    it('returns 404 to a user who is not the invited one', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      const res = await accept(stranger.uid, invitation._id).expect(404);

      expect((res.body as ErrorBody).message).toBe('Invitation not found');
      expect(await pendingIds(guest.uid)).toEqual([invitation._id]);
      expect((await as(t, stranger.uid).get('/vehicles')).body).toEqual([]);
    });

    it('returns 404 when the invitation was already accepted', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );
      await accept(guest.uid, invitation._id).expect(200);

      const res = await accept(guest.uid, invitation._id).expect(404);

      expect((res.body as ErrorBody).message).toBe('Invitation not found');
    });

    it('returns 404 when the invitation was declined', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );
      await decline(guest.uid, invitation._id).expect(200);

      await accept(guest.uid, invitation._id).expect(404);
      expect((await as(t, guest.uid).get('/vehicles')).body).toEqual([]);
    });

    it('returns 404 for an invitation that does not exist', async () => {
      await accept(guest.uid, UNKNOWN_ID).expect(404);
    });

    it('returns 400 for an invalid id', async () => {
      const res = await accept(guest.uid, 'not-an-id').expect(400);

      expect((res.body as ErrorBody).message).toBe('The id is not valid');
    });

    it('returns 404 and keeps the invitation pending when the vehicle no longer exists', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );
      await as(t, owner.uid).delete(`/vehicles/${vehicle._id}`).expect(200);

      const res = await accept(guest.uid, invitation._id).expect(404);

      expect((res.body as ErrorBody).message).toBe('Vehicle not found');
      expect(await pendingIds(guest.uid)).toEqual([invitation._id]);
    });
  });

  describe('POST /invitations/:id/decline', () => {
    it('returns the declined invitation', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      const res = await decline(guest.uid, invitation._id).expect(200);

      expect(res.body).toMatchObject({
        _id: invitation._id,
        status: 'declined',
      });
    });

    it('does not give access to the vehicle', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await decline(guest.uid, invitation._id).expect(200);

      expect((await as(t, guest.uid).get('/vehicles')).body).toEqual([]);
    });

    it('removes the invitation from the pending list', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await decline(guest.uid, invitation._id).expect(200);

      expect(await pendingIds(guest.uid)).toEqual([]);
    });

    it('returns 404 to a user who is not the invited one', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );

      await decline(stranger.uid, invitation._id).expect(404);

      expect(await pendingIds(guest.uid)).toEqual([invitation._id]);
    });

    it('returns 404 when the invitation was already declined', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );
      await decline(guest.uid, invitation._id).expect(200);

      await decline(guest.uid, invitation._id).expect(404);
    });

    it('returns 404 when the invitation was already accepted', async () => {
      const invitation = await inviteUser(
        t,
        vehicle._id,
        owner.uid,
        guest.email,
      );
      await accept(guest.uid, invitation._id).expect(200);

      await decline(guest.uid, invitation._id).expect(404);
    });

    it('lets the owner invite the user again after a decline', async () => {
      const first = await inviteUser(t, vehicle._id, owner.uid, guest.email);
      await decline(guest.uid, first._id).expect(200);

      const second = await inviteUser(t, vehicle._id, owner.uid, guest.email);

      expect(second._id).not.toBe(first._id);
      expect(await pendingIds(guest.uid)).toEqual([second._id]);
    });

    it('returns 404 for an invitation that does not exist', async () => {
      await decline(guest.uid, UNKNOWN_ID).expect(404);
    });

    it('returns 400 for an invalid id', async () => {
      const res = await decline(guest.uid, 'not-an-id').expect(400);

      expect((res.body as ErrorBody).message).toBe('The id is not valid');
    });
  });
});
